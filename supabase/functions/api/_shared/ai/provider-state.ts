type ProviderState = {
  failures: number;
  openUntil: number;
};

const states = new Map<string, ProviderState>();

const OPEN_AFTER_FAILURES = 2;
const OPEN_MS = 30_000;
const INVALID_CREDENTIAL_MS = 15 * 60_000;

function readState(provider: string): ProviderState {
  return states.get(provider) ?? { failures: 0, openUntil: 0 };
}

export function providerAvailable(provider: string): boolean {
  return readState(provider).openUntil <= Date.now();
}

export function markProviderSuccess(provider: string): void {
  states.delete(provider);
}

export function markProviderFailure(
  provider: string,
  options?: { credentialError?: boolean },
): void {
  const current = readState(provider);

  if (options?.credentialError) {
    states.set(provider, {
      failures: current.failures + 1,
      openUntil: Date.now() + INVALID_CREDENTIAL_MS,
    });
    return;
  }

  const failures = current.failures + 1;
  states.set(provider, {
    failures,
    openUntil:
      failures >= OPEN_AFTER_FAILURES
        ? Date.now() + OPEN_MS
        : 0,
  });
}
