/**
 * Fetch con AbortController y timeout de 5 segundos por defecto.
 * Evita el bug de "Cargando..." infinito cuando el backend no responde.
 * Compartido por todos los componentes cliente de la migración a TSX.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(input, { ...init, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    if ((err as DOMException).name === "AbortError") {
      throw new Error("Tiempo de espera agotado. Intenta de nuevo.");
    }
    throw err;
  }
}
