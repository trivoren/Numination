import { AiProviderError, type AiRequest } from "../types.ts";
import { requestJson } from "../retry.ts";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

export async function callGemini(
  request: AiRequest,
): Promise<string> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");

  if (!apiKey) {
    throw new AiProviderError(
      "GEMINI_API_KEY no configurado",
      "gemini",
      "config",
      500,
      false,
    );
  }

  return requestJson(
    "gemini",
    GEMINI_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: request.systemInstruction }],
        },
        contents: request.messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }],
        })),
      }),
    },
    (payload) => {
      const text = String(
        (payload as any).candidates?.[0]?.content?.parts?.[0]?.text ?? "",
      ).trim();

      if (!text) {
        throw new AiProviderError(
          "Gemini devolvió una respuesta vacía",
          "gemini",
          "empty",
          200,
          true,
        );
      }

      return text;
    },
  );
}
