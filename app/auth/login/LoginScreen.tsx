"use client";

import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Mail,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthCard, AuthShell } from "../components/AuthShell";
import { GoogleIcon, GithubIcon } from "../components/OAuthIcons";
import { PasswordField } from "../components/PasswordField";
import {
  EMAIL_RE,
  MIN_PASSWORD_LENGTH,
  fetchMe,
  oauthRedirectTo,
  passwordResetRedirectTo,
  reportLoginEvent,
  sanitizeNext,
} from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";
import { urls } from "../../shared/lib/urls";

/** Mensajes de error del flujo OAuth, en español y sin detalles técnicos. */
function mensajeErrorOAuth(codigo: string | null): string {
  switch (codigo) {
    case "sin_codigo":
      return "No se recibió el código de acceso. Intenta de nuevo.";
    case "proveedor_rechazado":
      return "El inicio de sesión fue cancelado o no autorizado. Intenta de nuevo.";
    case "oauth_failed":
    default:
      return "No se pudo completar el inicio de sesión. Intenta de nuevo.";
  }
}

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "password">("email");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // Mostrar el error que llega en la URL (?error=...) y limpiarla para que
  // recargar no lo vuelva a mostrar.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codigo = params.get("error");
    if (codigo) {
      setError(mensajeErrorOAuth(codigo));
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const destinoTrasLogin = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    return sanitizeNext(params.get("next"), urls.chat);
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");

      if (step === "email") {
        if (!EMAIL_RE.test(email.trim())) {
          setError("Ingresa un correo electrónico válido.");
          return;
        }
        setStep("password");
        return;
      }

      if (!password) {
        setError("Ingresa tu contraseña.");
        return;
      }

      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(
          `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
        );
        return;
      }

      setIsLoading(true);
      try {
        const correo = email.trim().toLowerCase();
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({
            email: correo,
            password,
          });

        if (signInError || !data.session) {
          if (signInError?.code === "email_not_confirmed") {
            router.replace(
              `/auth/verify-email?email=${encodeURIComponent(correo)}`,
            );
            return;
          }
          setError(
            "Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.",
          );
          return;
        }

        const profile = await fetchMe();
        if (!profile) {
          // Sin perfil no se puede continuar el flujo.
          setError("No pudimos iniciar sesión. Inténtalo de nuevo.");
          return;
        }

        await reportLoginEvent("email");

        if (profile.user.ageVerified !== true) {
          router.replace("/auth/verify-age");
        } else {
          router.replace(destinoTrasLogin());
        }
        router.refresh();
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "No pudimos iniciar sesión. Inténtalo de nuevo.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [email, password, router, step, destinoTrasLogin],
  );

  async function requestPasswordReset() {
    setError("");
    setStatus("");
    const destino = email.trim().toLowerCase();
    if (!EMAIL_RE.test(destino)) {
      setError("Escribe primero el correo de tu cuenta.");
      return;
    }
    setIsLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        destino,
        { redirectTo: passwordResetRedirectTo() },
      );
      if (resetError) throw resetError;
      setStatus(
        "Enviamos un enlace para restablecer tu contraseña. Revisa tu correo.",
      );
    } catch {
      setError(
        "No se pudo enviar el enlace de recuperación. Comprueba el correo e inténtalo otra vez.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const handleOAuth = useCallback(
    async (provider: "google" | "github") => {
      setError("");
      setIsLoading(true);
      try {
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            // El callback debe estar en el mismo dominio en el que se inició
            // el login: la cookie PKCE es host-only.
            redirectTo: oauthRedirectTo(),
          },
        });
        if (oauthError) throw oauthError;
      } catch {
        setIsLoading(false);
        setError("No se pudo iniciar sesión con el proveedor. Intenta de nuevo.");
      }
    },
    [],
  );

  return (
    <AuthShell image="Login.webp">
      <AuthCard>
        <div className="text-center">
          <h1 className="text-[30px] font-extrabold tracking-[-0.04em] text-[#101116] sm:text-[32px]">
            Bienvenido de nuevo
          </h1>
          <p className="mt-2.5 text-[15px] font-medium text-[#7c8094] sm:text-[16.5px]">
            Inicia sesión para continuar en Numination
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 sm:mt-10" noValidate>
          {step === "email" ? (
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-5 top-1/2 h-[22px] w-[22px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <label className="sr-only" htmlFor="login-email">
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                aria-label="Correo electrónico"
                placeholder="Correo electrónico"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError("");
                }}
                className="h-[58px] w-full rounded-full border border-[#e2e4ee] bg-white pl-[58px] pr-5 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:border-[#2a3356] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]"
              />
            </div>
          ) : (
            <div>
              <PasswordField
                label="Contraseña"
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  if (error) setError("");
                }}
                autoComplete="current-password"
                shape="full"
                invalid={Boolean(error)}
              />

              <button
                type="button"
                onClick={() => void requestPasswordReset()}
                disabled={isLoading}
                className="mt-3 ml-4 inline-flex min-h-11 items-center rounded-lg text-[13px] font-semibold text-[#85899c] outline-none transition-colors hover:text-[#1f2a4a] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-50"
              >
                Olvidé mi contraseña
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setPassword("");
                  setError("");
                }}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-[13px] font-semibold text-[#85899c] outline-none transition-colors hover:text-[#1f2a4a] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Usar otro correo
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex h-[58px] w-full items-center justify-center gap-2.5 rounded-full bg-[#1e2a4b] text-[16.5px] font-bold text-[#ffffff] shadow-[0_16px_36px_-16px_rgba(30,42,75,0.7)] outline-none transition-all hover:bg-[#16203a] focus-visible:ring-4 focus-visible:ring-[#1e2a4b]/25 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-7 sm:h-[68px] sm:text-[17.5px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Ingresando...
              </>
            ) : (
              <>
                Continuar
                <ArrowRight
                  className="h-[19px] w-[19px]"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </>
            )}
          </button>

          {error ? (
            <p
              role="alert"
              className="mt-3 text-center text-[13.5px] font-semibold text-red-600"
            >
              {error}
            </p>
          ) : null}
          {status ? (
            <p
              role="status"
              className="mt-3 text-center text-[13px] font-medium text-emerald-700"
            >
              {status}
            </p>
          ) : null}
        </form>

        <div className="mt-8 flex items-center justify-center gap-4 sm:mt-9">
          <button
            type="button"
            onClick={() => void handleOAuth("google")}
            disabled={isLoading}
            aria-label="Continuar con Google"
            title="Continuar con Google"
            className="grid h-[62px] w-[62px] place-items-center rounded-[18px] border border-[#e4e6ef] bg-white shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
          >
            <GoogleIcon className="h-7 w-7 sm:h-[30px] sm:w-[30px]" />
          </button>

          <button
            type="button"
            onClick={() => void handleOAuth("github")}
            disabled={isLoading}
            aria-label="Continuar con GitHub"
            title="Continuar con GitHub"
            className="grid h-[62px] w-[62px] place-items-center rounded-[18px] border border-[#e4e6ef] bg-white text-[#0b0d12] shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
          >
            <GithubIcon className="h-[30px] w-[30px] sm:h-8 sm:w-8" />
          </button>
        </div>

        <p className="mt-9 text-center text-[14.5px] font-medium text-[#6f7387] sm:mt-10 sm:text-[15px]">
          ¿No tienes cuenta?{" "}
          <Link
            href="/auth/register"
            className="font-extrabold text-[#17181d] underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-[#302d86]"
          >
            Regístrate
          </Link>
        </p>
      </AuthCard>
    </AuthShell>
  );
}