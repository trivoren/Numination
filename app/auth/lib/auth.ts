import { supabase } from "../../shared/lib/supabase";

/** Expresión regular de correo usada por todas las pantallas de auth. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Longitud mínima de contraseña aceptada por el cliente. */
export const MIN_PASSWORD_LENGTH = 8;

/** Edad mínima exigida por Numination. */
export const MINIMUM_AGE = 14;

export class AuthApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
  }
}

/** Respuesta de GET /auth/me (Edge Function `api`). */
export interface AuthMeUser {
  id: string;
  email: string;
  ageVerified?: boolean;
  requiresAgeGate?: boolean;
}

export interface AuthMeResponse {
  user: AuthMeUser;
}

function apiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !base.trim()) {
    throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL para llamar a la API.");
  }
  return `${base.trim().replace(/\/+$/, "")}/functions/v1/api`;
}

/** Token de la sesión actual, o null si no hay sesión válida. */
async function sessionToken(): Promise<string | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const { data: sessionData } = await supabase.auth.getSession();
  return sessionData.session?.access_token ?? null;
}

/**
 * Llamada autenticada a la Edge Function `api`, equivalente al `apiJson` de la
 * versión anterior. Envia el token del usuario y la llave pública.
 */
export async function apiJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await sessionToken();
  if (!token) {
    throw new AuthApiError("Tu sesión ha caducado. Inicia sesión de nuevo.", 401);
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (publishableKey) headers.set("apikey", publishableKey);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(
    `${apiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`,
    { ...init, headers, credentials: "omit", cache: "no-store" },
  );

  const payload = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  if (!response.ok) {
    throw new AuthApiError(
      String(payload.error ?? payload.message ?? "La solicitud falló."),
      response.status,
    );
  }
  return payload as T;
}

/** Usuario de la sesión actual de Supabase, o null si no hay sesión. */
export async function getSessionUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

/** Perfil del usuario autenticado según el backend. */
export async function fetchMe(): Promise<AuthMeResponse | null> {
  try {
    return await apiJson<AuthMeResponse>("/auth/me");
  } catch (cause) {
    if (cause instanceof AuthApiError && cause.status === 401) return null;
    throw cause;
  }
}

/** Registra en el backend el evento de inicio de sesión (aviso de seguridad). */
export async function reportLoginEvent(provider: string): Promise<void> {
  try {
    await apiJson("/auth/login-event", {
      method: "POST",
      body: JSON.stringify({ provider }),
    });
  } catch {
    // El aviso de seguridad no debe impedir el inicio de sesión.
  }
}

/** Declara la edad en el backend. Devuelve false si el backend no confirma. */
export async function declareAge(
  confirmed14Plus: boolean,
): Promise<boolean> {
  const body = confirmed14Plus
    ? { confirmed14Plus: true }
    : { confirmedUnder14: true };
  const result = await apiJson<{ verified?: boolean }>("/auth/age", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return result.verified === true;
}

/**
 * Redirección segura: solo rutas internas relativas. Si el valor no es válido
 * se usa el destino por defecto (la raíz del chat).
 */
export function sanitizeNext(value: string | null, fallback: string): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

/** Destino del callback OAuth: mismo origen en el que se inició el flujo. */
export function oauthRedirectTo(): string {
  return `${window.location.origin}/auth/callback`;
}

/** Destino del callback para el flujo de recuperación de contraseña. */
export function passwordResetRedirectTo(): string {
  return `${window.location.origin}/auth/callback?flow=recovery`;
}

/** Destino al que vuelve el enlace de confirmación de correo. */
export function signUpEmailRedirectTo(): string {
  return `${window.location.origin}/auth/callback`;
}