import { callDeepSeek } from "./deepseek.ts";
import { callGemini } from "./gemini.ts";
import { callOpenRouter } from "./openrouter.ts";
import { callPollinations } from "./pollinations.ts";
import {
  AiProviderError,
  type AiRequest,
  type ChatProvider,
  type AiResult,
} from "../types.ts";
import { providerAvailable } from "../provider-state.ts";

// Orden de producción solicitado para Numination Chat.
const PROVIDERS: ChatProvider[] = [
  "pollinations",
  "deepseek",
  "gemini",
  "openrouter",
];

const CALLERS: Record<ChatProvider, (request: AiRequest) => Promise<string>> = {
  deepseek: callDeepSeek,
  gemini: callGemini,
  openrouter: callOpenRouter,
  pollinations: callPollinations,
  // Mistral queda tipado para compatibilidad con configuraciones antiguas,
  // pero no forma parte de la cadena de respaldo solicitada.
  mistral: async () => {
    throw new AiProviderError(
      "Mistral no forma parte de la cadena de Chat configurada",
      "mistral",
      "config",
      503,
      false,
    );
  },
};

export async function runChat(
  _preference: string,
  request: AiRequest,
): Promise<AiResult<ChatProvider>> {
  const failures: string[] = [];

  for (const provider of PROVIDERS) {
    if (!providerAvailable(provider)) {
      failures.push(`${provider}:circuit-open`);
      continue;
    }

    try {
      const text = await CALLERS[provider](request);
      return { text, provider };
    } catch (error) {
      const message =
        error instanceof AiProviderError
          ? error.message
          : error instanceof Error
            ? error.message
            : "error desconocido";

      failures.push(`${provider}:${message}`);
      console.error(`[AI provider failure] ${provider} ${message}`);
    }
  }

  throw new AiProviderError(
    failures.length
      ? `Todos los proveedores fallaron: ${failures.join(" | ")}`
      : "No hay proveedores disponibles",
    "chat-router",
    "network",
    503,
    true,
  );
}
