import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

export async function callOpenRouterCoder(
  request: AiRequest,
): Promise<string> {
  const apiKey =
    Deno.env.get("OPENROUTER_API_KEY");

  if (!apiKey) {
    throw new AiProviderError(
      "OPENROUTER_API_KEY no configurado",
      "openrouter-coder",
      "config",
      500,
      false,
    );
  }

  const model =
    Deno.env.get("OPENROUTER_CODER_MODEL") ??
    "qwen/qwen3-coder-30b-a3b-instruct";

  return requestJson(
    "openrouter-coder",
    OPENROUTER_URL,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
        Authorization:
          `Bearer ${apiKey}`,
        "HTTP-Referer":
          Deno.env.get(
            "OPENROUTER_HTTP_REFERER",
          ) ?? "https://numination.ai",
        "X-Title":
          "Numination Coder",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              request.systemInstruction,
          },
          ...request.messages,
        ],
      }),
    },
    (payload) => {
      const text = String(
        (payload as any).choices?.[0]?.message?.content ?? "",
      ).trim();

      if (!text) {
        throw new AiProviderError(
          "OpenRouter Coder devolvió una respuesta vacía",
          "openrouter-coder",
          "empty",
          200,
          true,
        );
      }

      return text;
    },
    {
      timeoutMs: 30_000,
      attempts: 2,
    },
  );
}
