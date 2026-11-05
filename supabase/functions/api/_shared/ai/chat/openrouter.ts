import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

export async function callOpenRouter(
  request: AiRequest,
): Promise<string> {
  const apiKey = Deno.env.get("OPENROUTER_API_KEY");

  if (!apiKey) {
    throw new AiProviderError(
      "OPENROUTER_API_KEY no configurado",
      "openrouter",
      "config",
      500,
      false,
    );
  }

  const model =
    Deno.env.get("OPENROUTER_CHAT_MODEL") ??
    "openrouter/free";

  return requestJson(
    "openrouter",
    OPENROUTER_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer":
          Deno.env.get("OPENROUTER_HTTP_REFERER") ??
          "https://numination.ai",
        "X-Title": "Numination AI",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: request.systemInstruction },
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
          "OpenRouter devolvió una respuesta vacía",
          "openrouter",
          "empty",
          200,
          true,
        );
      }

      return text;
    },
  );
}
