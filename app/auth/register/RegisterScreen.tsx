"use client";

import { ArrowRight, Loader2, Mail } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthCard, AuthShell } from "../components/AuthShell";
import { GoogleIcon, GithubIcon } from "../components/OAuthIcons";
import { PasswordField } from "../components/PasswordField";
import {
  EMAIL_RE,
  MIN_PASSWORD_LENGTH,
  oauthRedirectTo,
  signUpEmailRedirectTo,
} from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";

export function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function startOAuth(provider: "google" | "github") {
    if (isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: oauthRedirectTo() },
      });
      if (oauthError) throw oauthError;
    } catch {
      setError("No se pudo iniciar sesión con el proveedor. Intenta de nuevo.");
      setIsLoading(false);
    }
  }

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");

      if (!EMAIL_RE.test(email.trim())) {
        setError("Ingresa un correo electrónico válido.");
        return;
      }

      if (!password) {
        setError("Ingresa una contraseña.");
        return;
      }

      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(
          `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
        );
        return;
      }

      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }

      setIsLoading(true);
      try {
        const correo = email.trim().toLowerCase();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: correo,
          password,
          options: {
            emailRedirectTo: signUpEmailRedirectTo(),
            data: { numination_email_pending: true },
          },
        });

        if (signUpError) {
          // Mensaje genérico: no se indica si el correo ya existe.
          setError(
            "No se pudo crear la cuenta. Comprueba el correo e inténtalo de nuevo.",
          );
          return;
        }

        if (data.session) {
          router.replace("/auth/verify-age");
        } else {
          router.replace(
            `/auth/verify-email?email=${encodeURIComponent(correo)}`,
          );
        }
        router.refresh();
      } catch {
        setError("No se pudo crear la cuenta. Inténtalo de nuevo.");
      } finally {
        setIsLoading(false);
      }
    },
    [email, password, confirmPassword, router],
  );

  return (
    <AuthShell image="Auth.webp">
      <AuthCard>
        <div className="text-center">
          <h1 className="text-[30px] font-bold tracking-[-0.04em] text-[#101116] sm:text-[32px]">
            Crea tu cuenta
          </h1>
          <p className="mt-2.5 text-[15px] font-medium text-[#6b7280] sm:text-[16.5px]">
            Únete a Numination en pocos segundos
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 sm:mt-10" noValidate>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-5 top-1/2 h-[22px] w-[22px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="register-email">
              Correo electrónico
            </label>
            <input
              id="register-email"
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
              className="h-[58px] w-full rounded-[16px] border border-[#e2e4ee] bg-white pl-[58px] pr-5 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:border-[#2a3356] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]"
            />
          </div>

          <div className="mt-4">
            <PasswordField
              label="Contraseña"
              value={password}
              onChange={(value) => {
                setPassword(value);
                if (error) setError("");
              }}
              autoComplete="new-password"
            />
            <p className="mt-2 text-[12.5px] text-[#85899c]">
              Usa al menos {MIN_PASSWORD_LENGTH} caracteres.
            </p>
          </div>

          <div className="mt-4">
            <PasswordField
              label="Confirmar contraseña"
              value={confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                if (error) setError("");
              }}
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex h-[58px] w-full items-center justify-center gap-2 rounded-xl bg-[#1e293b] text-[16px] font-bold text-[#ffffff] shadow-[0_16px_36px_-16px_rgba(30,41,59,0.6)] outline-none transition-all hover:bg-[#0f172a] focus-visible:ring-4 focus-visible:ring-[#1e293b]/25 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-7 sm:h-[68px] sm:text-[17px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Creando cuenta...
              </>
            ) : (
              <>
                Crear cuenta
                <ArrowRight className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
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
        </form>

        <div className="mt-8 flex items-center justify-center gap-4 sm:mt-9">
          <button
            type="button"
            onClick={() => void startOAuth("google")}
            disabled={isLoading}
            aria-label="Continuar con Google"
            title="Continuar con Google"
            className="grid h-[62px] w-[62px] place-items-center rounded-[16px] border border-[#e4e6ef] bg-white shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
          >
            <GoogleIcon className="h-7 w-7 sm:h-[30px] sm:w-[30px]" />
          </button>

          <button
            type="button"
            onClick={() => void startOAuth("github")}
            disabled={isLoading}
            aria-label="Continuar con GitHub"
            title="Continuar con GitHub"
            className="grid h-[62px] w-[62px] place-items-center rounded-[16px] border border-[#e4e6ef] bg-white text-[#0b0d12] shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
          >
            <GithubIcon className="h-[30px] w-[30px] sm:h-8 sm:w-8" />
          </button>
        </div>

        <p className="mt-9 text-center text-[14.5px] font-medium text-[#6f7387] sm:mt-10 sm:text-[15px]">
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/auth/login"
            className="font-bold text-[#17181d] underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-[#302d86]"
          >
            Inicia sesión
          </Link>
        </p>
      </AuthCard>
    </AuthShell>
  );
}