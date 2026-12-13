const DEFAULT_URLS = {
  landing: "http://localhost:3000",
  chat: "http://chat.localhost:3000",
  docs: "http://docs.localhost:3000",
  status: "http://status.localhost:3000",
} as const;

function trimTrailingSlashes(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function resolveUrl(value: string | undefined, fallback: string): string {
  return trimTrailingSlashes(value || fallback);
}

function assertProductionUrls(): void {
  if (typeof window !== "undefined" || process.env.VERCEL_ENV !== "production") {
    return;
  }

  const required = {
    NEXT_PUBLIC_LANDING_URL: process.env.NEXT_PUBLIC_LANDING_URL,
    NEXT_PUBLIC_CHAT_URL: process.env.NEXT_PUBLIC_CHAT_URL,
    NEXT_PUBLIC_DOCS_URL: process.env.NEXT_PUBLIC_DOCS_URL,
    NEXT_PUBLIC_STATUS_URL: process.env.NEXT_PUBLIC_STATUS_URL,
  } as const;

  const missing = Object.entries(required)
    .filter(([, value]) => !value?.trim())
    .map(([name]) => name);

  if (missing.length > 0) {
    throw new Error(
      `Faltan variables de entorno obligatorias en producción: ${missing.join(", ")}`,
    );
  }
}

assertProductionUrls();

const landing = resolveUrl(
  process.env.NEXT_PUBLIC_LANDING_URL,
  DEFAULT_URLS.landing,
);
const chat = resolveUrl(process.env.NEXT_PUBLIC_CHAT_URL, DEFAULT_URLS.chat);
const docs = resolveUrl(process.env.NEXT_PUBLIC_DOCS_URL, DEFAULT_URLS.docs);
const status = resolveUrl(
  process.env.NEXT_PUBLIC_STATUS_URL,
  DEFAULT_URLS.status,
);

export const urls = {
  landing,
  chat,
  docs,
  status,
  chatPlans: `${chat}/plans`,
  chatCoder: `${chat}/coder`,
  chatLogin: `${chat}/auth/login`,
  downloads: `${landing}/downloads`,
} as const;
