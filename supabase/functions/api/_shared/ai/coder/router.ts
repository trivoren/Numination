import { callCodestral } from "./codestral.ts";
import { callPollinationsCoder } from "./pollinations.ts";
import { callOpenRouterCoder } from "./openrouter.ts";
import {
  AiProviderError,
  type AiRequest,
  type AiResult,
  type CoderProvider,
} from "../types.ts";
import { providerAvailable } from "../provider-state.ts";

const PROVIDERS: CoderProvider[] = [
  "codestral",
  "pollinations-coder",
  "openrouter-coder",
];

const CALLERS: Record<
  CoderProvider,
  (request: AiRequest) => Promise<string>
> = {
  codestral: callCodestral,
  "pollinations-coder":
    callPollinationsCoder,
  "openrouter-coder":
    callOpenRouterCoder,
};

export async function runCoder(
  request: AiRequest,
  excludedProviders: readonly CoderProvider[] = [],
): Promise<AiResult<CoderProvider>> {
  const failures: string[] = [];

  for (
    const provider of PROVIDERS
  ) {
    if (excludedProviders.includes(provider)) {
      failures.push(`${provider}:excluded-after-invalid-output`);
      continue;
    }

    if (!providerAvailable(provider)) {
      failures.push(
        `${provider}:circuit-open`,
      );
      continue;
    }

    try {
      const text =
        await CALLERS[provider](request);

      return {
        text,
        provider,
      };
    } catch (error) {
      const message =
        error instanceof AiProviderError
          ? error.message
          : error instanceof Error
            ? error.message
            : "error desconocido";

      failures.push(
        `${provider}:${message}`,
      );

      console.error(
        `[CODER provider failure] ${provider} ${message}`,
      );
    }
  }

  throw new AiProviderError(
    failures.length
      ? `Todos los modelos Coder fallaron: ${failures.join(" | ")}`
      : "No hay modelos Coder disponibles",
    "coder-router",
    "network",
    503,
    true,
  );
}
