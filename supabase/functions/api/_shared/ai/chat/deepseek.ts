import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";

export async function callDeepSeek(request: AiRequest): Promise<string> {
  const apiKey = Deno.env.get("DEEPSEEK_API_KEY");

  if (!apiKey) {
    throw new AiProviderError(
      "DEEPSEEK_API_KEY no configurado",
      "deepseek",
      "config",
      500,
      false,
    );
  }

  const model = Deno.env.get("DEEPSEEK_CHAT_MODEL") ?? "deepseek-flash";

  return requestJson(
    "deepseek",
    DEEPSEEK_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        stream: false,
        thinking: { type: "disabled" },
        messages: [
          { role: "system", content: request.systemInstruction },
          ...request.messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        ],
      }),
    },
    (payload) => {
      const text = String(
        (payload as any).choices?.[0]?.message?.content ?? "",
      ).trim();

      if (!text) {
        throw new AiProviderError(
          "DeepSeek devolvió una respuesta vacía",
          "deepseek",
          "empty",
          200,
          true,
        );
      }

      return text;
    },
  );
}
