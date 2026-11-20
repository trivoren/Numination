"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Code2,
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
import HeroArt from "./HeroArt";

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

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "password">("email");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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

      setIsLoading(true);
      try {
        const res = await fetchWithTimeout(
          "/api/auth/login",
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email.trim(), password }),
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
              "No pudimos iniciar sesión. Intenta de nuevo.") as string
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
    [email, password, router, step]
  );

  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* ---------------------------------------------------------------- */}
      {/* Formulario                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative flex w-full flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:bg-[#f7f4fd] lg:px-10 lg:py-12">
        <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
          <div className="absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[linear-gradient(140deg,#9276ff_0%,#6a49f2_52%,#5433e4_100%)] shadow-[0_40px_110px_-20px_rgba(99,70,240,0.5)]" />
          <div className="absolute -right-8 -top-10 h-[24rem] w-[24rem] rounded-full border border-[rgba(255,255,255,0.55)]" />
          <div className="absolute left-[8%] top-[10%] h-72 w-72 rounded-full border border-[rgba(255,255,255,0.8)]" />
          <div
            className="absolute -bottom-28 -left-24 h-80 w-80 rounded-full opacity-60 blur-2xl"
            style={{
              background:
                "radial-gradient(closest-side, #a58dff 0%, rgba(165,141,255,0) 100%)",
            }}
          />
          <div className="absolute bottom-[-10%] left-[-12%] h-72 w-72 rounded-full bg-[rgba(255,255,255,0.6)] blur-2xl" />
        </div>

        <div className="relative w-full max-w-[548px]">
          <div className="rounded-[30px] bg-white p-6 sm:p-9 lg:border lg:border-[#f4f0fd] lg:px-10 lg:pb-12 lg:pt-14 lg:shadow-[0_40px_100px_-32px_rgba(84,64,160,0.32)]">
            <div className="text-center">
              <h2 className="text-[30px] font-extrabold tracking-[-0.04em] text-[#101116] sm:text-[32px]">
                Welcome back
              </h2>
              <p className="mt-2.5 text-[15px] font-medium text-[#7c8094] sm:text-[16.5px]">
                Sign in to continue to Numination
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
                    className="h-[58px] w-full rounded-full border border-[#e2e4ee] bg-white pl-[58px] pr-5 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:border-[#2a3356] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]"
                  />
                </div>
              ) : (
                <div>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-5 top-1/2 h-[21px] w-[21px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <input
                      autoFocus
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      aria-label="Contraseña"
                      placeholder="Contraseña"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (error) setError("");
                      }}
                      className="h-[58px] w-full rounded-full border border-[#e2e4ee] bg-white pl-[58px] pr-14 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:border-[#2a3356] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]"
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

                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setPassword("");
                      setError("");
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg text-[13px] font-semibold text-[#85899c] outline-none transition-colors hover:text-[#1f2a4a] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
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
                    <Loader2 className="h-5 w-5 animate-spin" />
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
                className="grid h-[62px] w-[62px] place-items-center rounded-[18px] border border-[#e4e6ef] bg-white shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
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
                className="grid h-[62px] w-[62px] place-items-center rounded-[18px] border border-[#e4e6ef] bg-white text-[#0b0d12] shadow-[0_2px_5px_rgba(16,24,40,0.04)] outline-none transition-all hover:-translate-y-0.5 hover:border-[#d6d9e6] hover:shadow-[0_10px_22px_-12px_rgba(16,24,40,0.3)] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15 disabled:opacity-60 sm:h-[70px] sm:w-[70px] sm:rounded-[20px]"
              >
                <GithubIcon className="h-[30px] w-[30px] sm:h-8 sm:w-8" />
              </button>
            </div>

            <p className="mt-9 text-center text-[14.5px] font-medium text-[#6f7387] sm:mt-10 sm:text-[15px]">
              Don&apos;t have an account?{" "}
              <Link
                href="/auth/register"
                className="font-extrabold text-[#17181d] underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-[#302d86]"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Héroe: solo escritorio                                            */}
      {/* ---------------------------------------------------------------- */}
      <section
        className="relative hidden overflow-hidden lg:flex lg:h-screen lg:min-h-[700px] lg:w-[55%] lg:flex-col"
        style={{
          background:
            "radial-gradient(120% 110% at 12% 0%, #f7f3ff 0%, #fcfbff 36%, #f1ebff 66%, #e8dfff 100%)",
        }}
      >
        {/* Decoración de fondo */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-32 -top-32 h-[26rem] w-[26rem] rounded-full bg-[#c9b8ff]/35 blur-3xl" />
          <div className="absolute -right-20 top-[3%] h-[24rem] w-[24rem] rounded-full border border-[rgba(255,255,255,0.45)]" />
          <div className="absolute -right-4 top-[12%] h-[16rem] w-[16rem] rounded-full border border-[rgba(255,255,255,0.35)]" />
          <div
            className="absolute -bottom-[40%] -left-[24%] h-[74%] w-[86%] -rotate-[16deg] rounded-[48%] opacity-70 blur-[6px]"
            style={{
              background:
                "radial-gradient(closest-side, #7a5bf7 0%, #8f75ff 58%, rgba(143,117,255,0) 100%)",
            }}
          />
          <div
            className="absolute -bottom-[24%] left-[14%] h-[34%] w-[50%] -rotate-[12deg] rounded-[50%] opacity-60 blur-2xl"
            style={{
              background:
                "radial-gradient(closest-side, #b7a4ff 0%, rgba(183,164,255,0) 100%)",
            }}
          />
          <div className="absolute left-[8%] top-[8%] h-[68%] w-[118%] rotate-[-10deg] rounded-[50%] border-t border-[rgba(255,255,255,0.5)]" />
          <div className="absolute left-[2%] top-[3%] h-[80%] w-[126%] rotate-[8deg] rounded-[50%] border-t border-[rgba(255,255,255,0.3)]" />
        </div>

        {/* Logo */}
        <div className="relative z-30 px-[4.4vw] pt-9 xl:pt-10">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-[#5f3fee]/20"
            aria-label="Ir al inicio de Numination"
          >
            <img
              src="/assets/img/auth/numination-mark.png"
              alt=""
              width={291}
              height={320}
              className="h-10 w-auto xl:h-11"
            />
            <span className="text-[24px] font-extrabold tracking-[-0.035em] text-[#15161d] xl:text-[27px]">
              Numination.
            </span>
          </a>
        </div>

        {/* Titular */}
        <div className="relative z-20 mt-[10vh] max-w-[640px] pl-[6.3vw] pr-8">
          <h1 className="text-[clamp(2.9rem,4.55vw,4.85rem)] font-extrabold leading-[1.01] tracking-[-0.045em] text-[#0c0d12]">
            Welcome to
            <br />
            <span className="text-[#302d86]">Numination.</span>
          </h1>
          <p className="mt-6 max-w-[380px] text-[clamp(1.05rem,1.55vw,1.6rem)] font-medium leading-[1.5] text-[#5b5e78]">
            Your ideas. Your intelligence.
            <br />
            Your possibilities.
          </p>
        </div>

        {/* Robot */}
        <HeroArt className="pointer-events-none absolute bottom-0 right-[-14%] z-10 w-[80%] max-w-[700px] xl:right-[-12%]" />

        {/* Tarjeta glass superior */}
        <div className="absolute right-[2%] top-[20%] z-20 w-[clamp(150px,15vw,215px)] rotate-[7deg] rounded-[26px] border border-[rgba(255,255,255,0.72)] bg-[rgba(255,255,255,0.42)] px-4 py-8 shadow-[0_20px_50px_-24px_rgba(76,55,168,0.45)] backdrop-blur-md xl:px-5 xl:py-9">
          <div className="flex items-center gap-4">
            <Sparkles
              className="h-10 w-10 shrink-0 text-[#8f74f7] drop-shadow-[0_8px_16px_rgba(124,77,255,0.4)]"
              strokeWidth={2.2}
            />
            <span className="flex flex-1 flex-col gap-2">
              <span className="h-[7px] w-full rounded-full bg-[#7a60e8]/25" />
              <span className="h-[7px] w-2/3 rounded-full bg-[#7a60e8]/20" />
            </span>
          </div>
        </div>

        {/* Tarjeta glass intermedia */}
        <div className="absolute left-[22%] top-[56%] z-20 hidden w-[clamp(140px,14vw,198px)] -rotate-[11deg] items-center justify-center rounded-[24px] border border-[rgba(255,255,255,0.72)] bg-[rgba(255,255,255,0.42)] px-6 py-10 shadow-[0_20px_50px_-24px_rgba(76,55,168,0.4)] backdrop-blur-md xl:flex">
          <Code2
            className="h-10 w-10 text-[#8b74f8]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        {/* Tarjeta glass tenue inferior derecha */}
        <div className="absolute right-[-6%] top-[70%] z-0 h-24 w-32 rotate-[14deg] rounded-[22px] border border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.22)] shadow-[0_16px_40px_-26px_rgba(76,55,168,0.35)] backdrop-blur-sm" />

        {/* Insignia inferior */}
        <div className="absolute bottom-[8vh] left-[3.3vw] z-30 flex w-[clamp(280px,21.2vw,322px)] items-center gap-4 rounded-[22px] border border-[rgba(255,255,255,0.12)] bg-[#232b53]/85 px-6 py-5 text-[#ffffff] shadow-[0_24px_60px_-24px_rgba(22,27,60,0.75)] backdrop-blur-xl xl:px-7">
          <Zap className="h-7 w-7 shrink-0 fill-white text-[#ffffff]" strokeWidth={2} />
          <div className="min-w-0">
            <p className="text-[19px] font-bold leading-tight tracking-[-0.01em]">
              AI without limits.
            </p>
            <p className="mt-0.5 text-[15px] font-medium text-[rgba(255,255,255,0.82)]">
              Create. Think. Build.
            </p>
          </div>
        </div>
      </section>

    </main>
  );
}
