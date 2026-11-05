import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const MISTRAL_URL =
  "https://api.mistral.ai/v1/chat/completions";

export async function callCodestral(
  request: AiRequest,
): Promise<string> {
  const apiKey =
    Deno.env.get("MISTRAL_API_KEY");

  if (!apiKey) {
    throw new AiProviderError(
      "MISTRAL_API_KEY no configurado",
      "codestral",
      "config",
      500,
      false,
    );
  }

  const model =
    Deno.env.get("MISTRAL_CODER_MODEL") ??
    "codestral-latest";

  return requestJson(
    "codestral",
    MISTRAL_URL,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
        Authorization:
          `Bearer ${apiKey}`,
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
          "Codestral devolvió una respuesta vacía",
          "codestral",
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
