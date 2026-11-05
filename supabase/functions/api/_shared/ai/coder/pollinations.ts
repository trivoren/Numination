import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const POLLINATIONS_URL =
  "https://gen.pollinations.ai/v1/chat/completions";

export async function callPollinationsCoder(
  request: AiRequest,
): Promise<string> {
  const apiKey =
    Deno.env.get("POLLINATIONS_API_KEY");

  if (!apiKey) {
    throw new AiProviderError(
      "POLLINATIONS_API_KEY no configurado",
      "pollinations-coder",
      "config",
      500,
      false,
    );
  }

  const model =
    Deno.env.get("POLLINATIONS_CODER_MODEL") ??
    "qwen/qwen3-coder-next";

  return requestJson(
    "pollinations-coder",
    POLLINATIONS_URL,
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
          "Pollinations Coder devolvió una respuesta vacía",
          "pollinations-coder",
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
