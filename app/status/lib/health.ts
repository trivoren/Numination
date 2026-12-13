export type StatusState = "operational" | "degraded" | "outage";

export type ServiceStatus = {
  id: string;
  name: string;
  group: string;
  state: StatusState;
  latencyMs: number | null;
  httpCode: number | null;
  detail?: string;
};

export type StatusSnapshot = {
  overall: StatusState;
  checkedAt: Date;
  services: ServiceStatus[];
};

const REQUEST_TIMEOUT_MS = 4500;
const SLOW_MS = 1200;

function supabaseBase(): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return base.replace(/\/+$/, "");
}

function authHeaders(): Record<string, string> {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) return {};
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
  };
}

async function probe(
  url: string,
  opts?: { method?: string; acceptStatuses?: number[] },
): Promise<{ state: StatusState; latencyMs: number | null; httpCode: number | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const started = performance.now();
  const accept = opts?.acceptStatuses ?? [200, 204, 401, 403, 405];

  try {
    const res = await fetch(url, {
      method: opts?.method ?? "GET",
      headers: authHeaders(),
      signal: controller.signal,
      cache: "no-store",
    });
    const latencyMs = Math.round(performance.now() - started);
    const ok = accept.includes(res.status) || res.ok;
    if (!ok) {
      return { state: "outage", latencyMs, httpCode: res.status };
    }
    return {
      state: latencyMs > SLOW_MS ? "degraded" : "operational",
      latencyMs,
      httpCode: res.status,
    };
  } catch {
    return { state: "outage", latencyMs: null, httpCode: null };
  } finally {
    clearTimeout(timeout);
  }
}

function worst(states: StatusState[]): StatusState {
  if (states.includes("outage")) return "outage";
  if (states.includes("degraded")) return "degraded";
  return "operational";
}

export async function fetchAllStatus(): Promise<StatusSnapshot> {
  const checkedAt = new Date();
  const base = supabaseBase();

  if (!base) {
    return {
      overall: "outage",
      checkedAt,
      services: [
        {
          id: "config",
          name: "Configuración",
          group: "Infraestructura",
          state: "outage",
          latencyMs: null,
          httpCode: null,
          detail: "Falta NEXT_PUBLIC_SUPABASE_URL",
        },
      ],
    };
  }

  const api = `${base}/functions/v1/api`;
  const worker = `${base}/functions/v1/numination-worker`;
  const updater = `${base}/functions/v1/numination-updater`;
  const health = `${base}/functions/v1/health`;
  const auth = `${base}/auth/v1/health`;
  const rest = `${base}/rest/v1/`;
  const storage = `${base}/storage/v1/`;

  const checks = await Promise.all([
    probe(health).then((r) => ({
      id: "api-health",
      name: "API principal",
      group: "API",
      ...r,
      detail: "/functions/v1/health",
    })),
    probe(`${api}/status/health`).then((r) => ({
      id: "api-status",
      name: "API status",
      group: "API",
      ...r,
      detail: "/functions/v1/api/status/health",
    })),
    probe(worker, { method: "GET", acceptStatuses: [200, 204, 401, 403, 404, 405] }).then(
      (r) => ({
        id: "worker",
        name: "Worker",
        group: "Edge Functions",
        ...r,
        detail: "numination-worker",
      }),
    ),
    probe(updater, { method: "GET", acceptStatuses: [200, 204, 401, 403, 404, 405] }).then(
      (r) => ({
        id: "updater",
        name: "Actualizaciones",
        group: "Edge Functions",
        ...r,
        detail: "numination-updater",
      }),
    ),
    probe(auth).then((r) => ({
      id: "auth",
      name: "Supabase Auth",
      group: "Infraestructura",
      ...r,
      detail: "/auth/v1/health",
    })),
    probe(rest, { method: "HEAD", acceptStatuses: [200, 204, 401, 403, 404, 405] }).then(
      (r) => ({
        id: "database",
        name: "Base de datos (PostgreSQL)",
        group: "Infraestructura",
        ...r,
        detail: "/rest/v1",
      }),
    ),
    probe(storage, { method: "GET", acceptStatuses: [200, 204, 400, 401, 403, 404, 405] }).then(
      (r) => ({
        id: "storage",
        name: "Supabase Storage",
        group: "Infraestructura",
        ...r,
        detail: "/storage/v1",
      }),
    ),
  ]);

  const apiState = checks.find((c) => c.id === "api-health" || c.id === "api-status");
  const aiBaseState: StatusState =
    apiState?.state === "outage" ? "degraded" : "operational";

  const aiServices: ServiceStatus[] = [
    {
      id: "chat",
      name: "Chat IA",
      group: "IA",
      state: aiBaseState,
      latencyMs: null,
      httpCode: null,
      detail: "Monitoreado vía API (sin consumir créditos)",
    },
    {
      id: "coder",
      name: "Coder IA",
      group: "IA",
      state: aiBaseState,
      latencyMs: null,
      httpCode: null,
      detail: "Monitoreado vía API (sin consumir créditos)",
    },
    {
      id: "images",
      name: "Generación de imágenes",
      group: "IA",
      state: aiBaseState,
      latencyMs: null,
      httpCode: null,
      detail: "Monitoreado vía API (sin consumir créditos)",
    },
    {
      id: "jobs",
      name: "Cola de trabajos",
      group: "IA",
      state: aiBaseState,
      latencyMs: null,
      httpCode: null,
      detail: "Monitoreado vía API (sin consumir créditos)",
    },
  ];

  const services: ServiceStatus[] = [...checks, ...aiServices];
  const overall = worst(services.map((s) => s.state));

  return { overall, checkedAt, services };
}
