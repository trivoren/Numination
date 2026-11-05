import { AiProviderError, type AiRequest, type ChatProvider } from "../types.ts";
import { markProviderFailure, markProviderSuccess, providerAvailable } from "../provider-state.ts";

type StreamProvider = Exclude<ChatProvider, "mistral">;
type ProviderConfig = { url: string; headers: Record<string, string>; body: unknown };

function providerConfig(provider: StreamProvider, request: AiRequest): ProviderConfig {
  const messages = request.messages.map((message) => ({ role: message.role, content: message.content }));
  if (provider === "deepseek") {
    const key = Deno.env.get("DEEPSEEK_API_KEY");
    if (!key) throw new AiProviderError("DEEPSEEK_API_KEY no configurado", provider, "config", 500, false);
    return {
      url: "https://api.deepseek.com/chat/completions",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: {
        model: Deno.env.get("DEEPSEEK_CHAT_MODEL") ?? "deepseek-flash",
        stream: true, thinking: { type: "disabled" },
        messages: [{ role: "system", content: request.systemInstruction }, ...messages],
      },
    };
  }
  if (provider === "gemini") {
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) throw new AiProviderError("GEMINI_API_KEY no configurado", provider, "config", 500, false);
    const model = Deno.env.get("GEMINI_CHAT_MODEL") ?? "gemini-3.8-flash";
    return {
      url: "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(model.replace(/^models\//, "")) + ":streamGenerateContent?alt=sse",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: {
        systemInstruction: { parts: [{ text: request.systemInstruction }] },
        contents: request.messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }],
        })),
      },
    };
  }
  if (provider === "openrouter") {
    const key = Deno.env.get("OPENROUTER_API_KEY");
    if (!key) throw new AiProviderError("OPENROUTER_API_KEY no configurado", provider, "config", 500, false);
    return {
      url: "https://openrouter.ai/api/v1/chat/completions",
      headers: {
        "Content-Type": "application/json", Authorization: "Bearer " + key,
        "HTTP-Referer": Deno.env.get("OPENROUTER_HTTP_REFERER") ?? "https://numination.ai",
        "X-Title": "Numination AI",
      },
      body: {
        model: Deno.env.get("OPENROUTER_CHAT_MODEL") ?? "openrouter/free",
        messages: [{ role: "system", content: request.systemInstruction }, ...messages],
        stream: true,
      },
    };
  }
  return {
    url: "https://text.pollinations.ai/openai",
    headers: { "Content-Type": "application/json" },
    body: {
      model: Deno.env.get("POLLINATIONS_CHAT_MODEL") ?? "openai",
      messages: [{ role: "system", content: request.systemInstruction }, ...messages],
      stream: true,
    },
  };
}

class SseTokenReader {
  private buffer = "";
  private ended = false;
  private readonly decoder = new TextDecoder();
  constructor(private readonly reader: ReadableStreamDefaultReader<Uint8Array>, private readonly provider: StreamProvider) {}

  private async nextEventData(): Promise<string | null> {
    while (true) {
      const splitAt = this.buffer.indexOf("\n\n");
      if (splitAt >= 0) {
        const frame = this.buffer.slice(0, splitAt);
        this.buffer = this.buffer.slice(splitAt + 2);
        const data = frame.split("\n").filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).replace(/^ /, "")).join("\n");
        if (data) return data;
        continue;
      }
      if (this.ended) {
        if (!this.buffer.trim()) return null;
        const frame = this.buffer;
        this.buffer = "";
        const data = frame.split("\n").filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).replace(/^ /, "")).join("\n");
        return data || null;
      }
      const { done, value } = await this.reader.read();
      if (done) {
        this.buffer += this.decoder.decode();
        this.ended = true;
        continue;
      }
      this.buffer += this.decoder.decode(value, { stream: true });
      this.buffer = this.buffer.replace(/\r\n/g, "\n");
    }
  }

  async nextDelta(): Promise<string | null> {
    while (true) {
      const data = await this.nextEventData();
      if (data === null) return null;
      if (data === "[DONE]") { this.ended = true; return null; }
      let payload: any;
      try { payload = JSON.parse(data); } catch { continue; }
      if (payload?.error) throw new AiProviderError("Error en el flujo del proveedor", this.provider, "network", 502, true);
      let text = "";
      if (this.provider === "gemini") {
        const parts = payload?.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) text = parts.map((part: any) => String(part?.text ?? "")).join("");
      } else {
        const delta = payload?.choices?.[0]?.delta?.content;
        if (typeof delta === "string") text = delta;
        else if (Array.isArray(delta)) text = delta.map((part: any) => typeof part === "string" ? part : String(part?.text ?? "")).join("");
      }
      if (text.length > 0) return text;
    }
  }
}

function retryableStatus(status: number): boolean {
  return [408, 425, 429, 500, 502, 503, 504].includes(status);
}
const PROVIDERS: StreamProvider[] = ["pollinations", "deepseek", "gemini", "openrouter"];

export type ChatStreamHandle = {
  provider: StreamProvider; firstDelta: string;
  nextDelta: () => Promise<string | null>;
  dispose: () => Promise<void>;
  markSuccess: () => void; markFailure: () => void;
};

export async function openChatProviderStream(request: AiRequest, externalSignal: AbortSignal): Promise<ChatStreamHandle> {
  const failures: string[] = [];
  for (const provider of PROVIDERS) {
    if (externalSignal.aborted) throw new AiProviderError("Solicitud cancelada", "chat-stream", "network", 499, false);
    if (!providerAvailable(provider)) { failures.push(provider + ":circuit-open"); continue; }

    let config: ProviderConfig;
    try { config = providerConfig(provider, request); }
    catch (err) {
      failures.push(provider + ":config");
      console.warn("[AI stream] proveedor no configurado:", provider, err instanceof Error ? err.message : "configuración inválida");
      continue;
    }

    let lastError: AiProviderError | null = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      const controller = new AbortController();
      const onExternalAbort = () => controller.abort(externalSignal.reason);
      if (externalSignal.aborted) controller.abort(externalSignal.reason);
      else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
      const initialTimeout = setTimeout(() => controller.abort(), 10_000);
      let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
      let disposed = false;
      const dispose = async () => {
        if (disposed) return;
        disposed = true;
        clearTimeout(initialTimeout);
        externalSignal.removeEventListener("abort", onExternalAbort);
        try { await reader?.cancel(); } catch { /* Already closed or errored. */ }
      };

      try {
        const response = await fetch(config.url, {
          method: "POST", headers: config.headers, body: JSON.stringify(config.body), signal: controller.signal,
        });
        if (!response.ok) {
          try { await response.body?.cancel(); } catch { /* Ignore cancellation error. */ }
          const credentialError = response.status === 401 || response.status === 403;
          const providerError = new AiProviderError(
            provider + " HTTP " + response.status, provider, "http", response.status,
            !credentialError && retryableStatus(response.status),
          );
          lastError = providerError;
          markProviderFailure(provider, { credentialError });
          await dispose();
          if (!providerError.retryable || attempt >= 2) break;
          await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
          continue;
        }
        if (!response.body) throw new AiProviderError(provider + " sin cuerpo de streaming", provider, "empty", response.status, true);
        reader = response.body.getReader();
        const parser = new SseTokenReader(reader, provider);
        const firstDelta = await parser.nextDelta();
        if (!firstDelta) throw new AiProviderError(provider + " terminó sin texto", provider, "empty", response.status, true);
        clearTimeout(initialTimeout);
        const nextDelta = async (): Promise<string | null> => {
          const idleTimeout = setTimeout(() => controller.abort(), 45_000);
          try { return await parser.nextDelta(); }
          finally { clearTimeout(idleTimeout); }
        };
        return {
          provider, firstDelta, nextDelta, dispose,
          markSuccess: () => markProviderSuccess(provider),
          markFailure: () => markProviderFailure(provider),
        };
      } catch (err) {
        await dispose();
        if (externalSignal.aborted) throw new AiProviderError("Solicitud cancelada", "chat-stream", "network", 499, false);
        const providerError = err instanceof AiProviderError ? err : controller.signal.aborted
          ? new AiProviderError(provider + " timeout", provider, "timeout", 504, true)
          : new AiProviderError(provider + " error de red", provider, "network", undefined, true);
        lastError = providerError;
        if (providerError.kind !== "config") markProviderFailure(provider);
        if (!providerError.retryable || attempt >= 2) break;
        await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
      }
    }
    failures.push(provider + ":" + (lastError?.kind ?? "error"));
    console.warn("[AI stream] proveedor sin streaming disponible:", provider, lastError?.status ?? lastError?.kind ?? "unknown");
  }
  throw new AiProviderError(
    failures.length ? "Todos los proveedores de streaming fallaron: " + failures.join(" | ") : "No hay proveedores de streaming disponibles",
    "chat-stream", "network", 503, true,
  );
}