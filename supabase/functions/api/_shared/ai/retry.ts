import {
  AiProviderError,
  type AiFailureKind,
} from "./types.ts";
import {
  markProviderFailure,
  markProviderSuccess,
  providerAvailable,
} from "./provider-state.ts";

const DEFAULT_TIMEOUT_MS = 25_000;
const DEFAULT_ATTEMPTS = 2;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyNetworkError(
  provider: string,
  error: unknown,
): AiProviderError {
  if (error instanceof AiProviderError) return error;

  const message =
    error instanceof Error
      ? error.message
      : "Error de red desconocido";

  const normalized = message.toLowerCase();

  const kind: AiFailureKind =
    normalized.includes("abort") ||
    normalized.includes("timeout") ||
    normalized.includes("timed out")
      ? "timeout"
      : "network";

  return new AiProviderError(
    message,
    provider,
    kind,
    undefined,
    true,
  );
}

function retryableStatus(status: number): boolean {
  return (
    status === 408 ||
    status === 425 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
}

export async function requestJson<T>(
  provider: string,
  url: string,
  init: RequestInit,
  parse: (payload: unknown) => T,
  options?: {
    timeoutMs?: number;
    attempts?: number;
  },
): Promise<T> {
  if (!providerAvailable(provider)) {
    throw new AiProviderError(
      "Proveedor temporalmente deshabilitado",
      provider,
      "network",
      503,
      true,
    );
  }

  const timeoutMs =
    options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const attempts =
    Math.max(
      1,
      options?.attempts ?? DEFAULT_ATTEMPTS,
    );

  let lastError: AiProviderError | null = null;

  for (
    let attempt = 1;
    attempt <= attempts;
    attempt += 1
  ) {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      timeoutMs,
    );

    try {
      const response = await fetch(url, {
        ...init,
        // Cada proveedor tiene su propio timeout.
        // No propagamos req.signal desde el cliente.
        signal: controller.signal,
      });

      const raw = await response.text();

      if (!response.ok) {
        const credentialError =
          response.status === 401 ||
          response.status === 403;

        const providerError =
          new AiProviderError(
            `${provider} HTTP ${response.status}`,
            provider,
            "http",
            response.status,
            !credentialError &&
              retryableStatus(response.status),
          );

        lastError = providerError;
        markProviderFailure(
          provider,
          { credentialError },
        );

        if (
          !providerError.retryable ||
          attempt >= attempts
        ) {
          throw providerError;
        }

        await sleep(
          250 * 2 ** (attempt - 1),
        );
        continue;
      }

      let payload: unknown;

      try {
        payload = raw
          ? JSON.parse(raw)
          : null;
      } catch {
        const providerError =
          new AiProviderError(
            `${provider} devolvió JSON inválido`,
            provider,
            "invalid_json",
            response.status,
            true,
          );

        lastError = providerError;
        markProviderFailure(provider);

        if (attempt >= attempts) {
          throw providerError;
        }

        await sleep(
          250 * 2 ** (attempt - 1),
        );
        continue;
      }

      try {
        const parsed = parse(payload);
        markProviderSuccess(provider);
        return parsed;
      } catch (error) {
        const providerError =
          error instanceof AiProviderError
            ? error
            : new AiProviderError(
                error instanceof Error
                  ? error.message
                  : "Respuesta vacía o inválida",
                provider,
                "empty",
                response.status,
                true,
              );

        lastError = providerError;
        markProviderFailure(provider);

        if (
          !providerError.retryable ||
          attempt >= attempts
        ) {
          throw providerError;
        }

        await sleep(
          250 * 2 ** (attempt - 1),
        );
      }
    } catch (error) {
      const providerError = controller.signal.aborted
        ? new AiProviderError(
            `${provider} timeout tras ${timeoutMs} ms`,
            provider,
            "timeout",
            504,
            true,
          )
        : classifyNetworkError(provider, error);

      lastError = providerError;

      if (
        providerError.kind === "timeout"
      ) {
        markProviderFailure(provider);
      }

      if (
        error instanceof AiProviderError &&
        !error.retryable
      ) {
        throw error;
      }

      if (attempt >= attempts) {
        throw providerError;
      }

      await sleep(
        250 * 2 ** (attempt - 1),
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  throw (
    lastError ??
    new AiProviderError(
      `${provider} no respondió`,
      provider,
      "network",
      503,
      true,
    )
  );
}
