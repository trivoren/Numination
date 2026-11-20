"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  Zap,
} from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";
import { createClient } from "@/app/lib/supabase/client";
import HeroArt from "@/components/auth/HeroArt";
import PremiumSkeleton from "@/components/auth/PremiumSkeleton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function GoogleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="28"
      height="28"
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function GithubIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="30"
      height="30"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.301 3.495.997.108-.776.417-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957.266 1.983.399 3.003.404 1.02-.005 2.047-.138 3.006-.404 2.291-1.552 3.297-1.23 3.297-1.23.673 1.653.243 2.875.118 3.176.775.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.289 8.199-5.264 8.199-10.346 0-6.627-5.373-12-12-12z"
      />
    </svg>
  );
}

export default function AuthRegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSessionChecking, setIsSessionChecking] = useState(true);

  // Verificar sesión de Supabase al montar para mostrar esqueleto mientras tanto
  useEffect(() => {
    const checkSession = async () => {
      try {
        const supabase = createClient();
        await supabase.auth.getSession();
      } catch {
        /* Sesión no disponible, se ignora */
      } finally {
        setIsSessionChecking(false);
      }
    };
    checkSession();
  }, []);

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

      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetchWithTimeout(
          "/api/auth/signup",
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: email.trim(),
              password,
            }),
          },
          12000
        );

        const data = (await res.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;

        if (!res.ok) {
          setError(
            (data.message ||
              data.error ||
              "No pudimos crear tu cuenta. Intenta de nuevo.") as string
          );
          setIsLoading(false);
          return;
        }

        router.push("/chat");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Error de conexión. Intenta de nuevo."
        );
        setIsLoading(false);
      }
    },
    [email, password, confirmPassword, router]
  );

  // Mientras se verifica la sesión, mostrar esqueleto premium en lugar del formulario
  if (isSessionChecking) {
    return (
      <main className="min-h-screen w-full flex bg-[#f8fafc] overflow-hidden">
        <section className="w-full md:w-1/2 flex flex-col justify-center items-center p-4 md:p-8 overflow-y-auto">
          <PremiumSkeleton />
        </section>
        <section className="hidden md:flex md:w-1/2 relative bg-[#f3e8ff] overflow-hidden items-center justify-center">
          <HeroArt className="max-h-[85vh] w-auto" />
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full flex bg-[#f8fafc] overflow-hidden">
      {/* ---------------------------------------------------------------- */}
      {/* Formulario de registro                                           */}
      {/* ---------------------------------------------------------------- */}
      <section className="w-full md:w-1/2 flex flex-col justify-center items-center p-4 md:p-8 overflow-y-auto">
        <div className="relative w-full max-w-md">
          <div className="rounded-3xl bg-white p-8 md:p-10 shadow-xl">
            <div className="text-center">
              <h2 className="text-[30px] font-bold tracking-[-0.04em] text-[#101116] sm:text-[32px]">
                Create your account
              </h2>
              <p className="mt-2.5 text-[15px] font-medium text-[#6b7280] sm:text-[16.5px]">
                Join Numination in a few seconds
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 sm:mt-10" noValidate>
              {/* Correo electrónico */}
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-5 top-1/2 h-[22px] w-[22px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <input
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

              {/* Contraseña */}
              <div className="mt-4 relative">
                <Lock
                  className="pointer-events-none absolute left-5 top-1/2 h-[21px] w-[21px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <input
                  autoFocus
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  aria-label="Contraseña"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  className="h-[58px] w-full rounded-[16px] border border-[#e2e4ee] bg-white pl-[58px] pr-14 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:border-[#2a3356] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8b8fa3] outline-none transition-colors hover:text-[#1f2a4a] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              {/* Confirmar contraseña */}
              <div className="mt-4 relative">
                <Lock
                  className="pointer-events-none absolute left-5 top-1/2 h-[21px] w-[21px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  aria-label="Confirmar contraseña"
                  placeholder="Confirmar contraseña"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (error) setError("");
                  }}
                  className="h-[58px] w-full rounded-[16px] border border-[#e2e4ee] bg-white pl-[58px] pr-14 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:border-[#2a3356] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8b8fa3] outline-none transition-colors hover:text-[#1f2a4a] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-6 flex h-[58px] w-full items-center justify-center gap-2 rounded-xl bg-[#1e293b] text-[16px] font-bold text-[#ffffff] shadow-[0_16px_36px_-16px_rgba(30,41,59,0.6)] outline-none transition-all hover:bg-[#0f172a] focus-visible:ring-4 focus-visible:ring-[#1e293b]/25 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-7 sm:h-[68px] sm:text-[17px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Creando cuenta...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight
                      className="h-5 w-5"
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
            </form>

            <div className="mt-8 flex items-center justify-center gap-4 sm:mt-9">
              <button
                type="button"
                onClick={() => {
                  const supabase = createClient();
                  void supabase.auth.signInWithOAuth({
                    provider: "google",
                    options: {
                      redirectTo: `${window.location.origin}/auth/callback`,
                    },
                  });
                }}
                disabled={isLoading}
                aria-label="Continuar con Google"
                className="grid h-[62px] w-[62px] place-items-center rounded-[16px] border border-[#e4e6ef] bg-white shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
              >
                <GoogleIcon className="h-7 w-7 sm:h-[30px] sm:w-[30px]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const supabase = createClient();
                  void supabase.auth.signInWithOAuth({
                    provider: "github",
                    options: {
                      redirectTo: `${window.location.origin}/auth/callback`,
                    },
                  });
                }}
                disabled={isLoading}
                aria-label="Continuar con GitHub"
                className="grid h-[62px] w-[62px] place-items-center rounded-[16px] border border-[#e4e6ef] bg-white text-[#0b0d12] shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
              >
                <GithubIcon className="h-[30px] w-[30px] sm:h-8 sm:w-8" />
              </button>
            </div>

            <p className="mt-9 text-center text-[14.5px] font-medium text-[#6f7387] sm:mt-10 sm:text-[15px]">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-bold text-[#17181d] underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-[#302d86]"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Panel del Robot (solo escritorio)                                */}
      {/* ---------------------------------------------------------------- */}
      <section className="hidden md:flex md:w-1/2 relative bg-[#f3e8ff] overflow-hidden items-center justify-center">
        <HeroArt className="max-h-[85vh] w-auto" />
      </section>
    </main>
  );
}


