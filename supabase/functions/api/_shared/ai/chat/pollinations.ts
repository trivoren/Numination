import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const POLLINATIONS_URL =
  "https://text.pollinations.ai/openai";

export async function callPollinations(
  request: AiRequest,
): Promise<string> {
  const model =
    Deno.env.get("POLLINATIONS_CHAT_MODEL") ??
    "openai";

  return requestJson(
    "pollinations",
    POLLINATIONS_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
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
          "Pollinations devolvió una respuesta vacía",
          "pollinations",
          "empty",
          200,
          true,
        );
      }

      return text;
    },
  );
}
