"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Mail, Eye, EyeOff, ArrowRight, ArrowLeft } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

function GoogleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#4285F4"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.53-2.53c-.62.88-1.47 1.44-2.44 1.44-2.28 0-4.28-1.51-5.21-3.63h-3.38v2.84H3.07c1.39 2.34 3.77 3.86 6.5 3.86 4.54 0 7.29-2.92 7.29-6.73 0-.71-.06-1.41-.17-2.08H12z"
      />
      <path
        fill="#FBBC05"
        d="M12 5.38c1.61 0 3.09.59 4.23 1.56l3.15-3.15C17.37 2.23 14.84 1 12 1 7.22 1 3.54 4.3 2.21 7.5h2.75c.35-1.17 1.16-2.1 2.27-2.69 1.18-.61 2.65-.96 4.27-.96.96 0 1.87.18 2.72.52V5.38z"
      />
      <path
        fill="#34A853"
        d="M12 22.32c-1.79 0-3.42-.43-4.8-1.19l-2.85 2.86C4.59 22.88 8.23 24 12 24c5.45 0 8.81-3.48 9.47-8.13H22c-.48 2.73-2.41 5.08-5.21 5.08-1.39 0-2.63-.39-3.65-1.04l-2.13 2.12c-1.16.77-2.52 1.18-3.96 1.18zM7.05 5.88c-.21.01-.4.03-.59.03-1.39 0-2.63.39-3.65 1.04l2.13 2.12c1.16-.77 2.52-1.18 3.96-1.18 1.39 0 2.63.39 3.65 1.04l-.45-.45c-.77-.38-1.6-.59-2.46-.59-.89 0-1.71.29-2.39.78z"
      />
    </svg>
  );
}

function GithubIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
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

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"email" | "password">("email");

  const handleNext = useCallback(() => {
    if (!email) return;
    setError("");
    setStep("password");
  }, [email]);

  const handleEmailLogin = useCallback(async () => {
    setError("");
    setIsLoading(true);
    try {
        const res = await fetchWithTimeout("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        if (!res.ok) {
          setError(
            (data.error || data.message || "Error al iniciar sesión") as string
          );
          setIsLoading(false);
          return;
        }
        router.push("/chat");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error de conexión. Intenta de nuevo."
        );
        setIsLoading(false);
      }
    },
    [email, password, router]
  );

  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  const handleGithubLogin = () => {
    window.location.href = "/api/auth/github";
  };

  return (
    <div className="flex min-h-screen w-full bg-[#f5f3ff]">
      {/* Columna izquierda: marca + robot */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-start justify-center px-12 py-12 relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-purple-100 rounded-full blur-[120px] opacity-80" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] bg-indigo-100 rounded-full blur-[120px] opacity-60" />
        </div>

        <div className="relative z-10 flex flex-col items-start max-w-[520px]">
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200/60">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L15.09 8.26L22 9.27L15 13.14L18.18 20.13L12 17.77L5.82 20.13L9 13.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
            </div>
            <span className="text-3xl font-black text-gray-900 tracking-tight">Numination.</span>
          </div>

          <h1 className="text-5xl lg:text-6xl font-black text-gray-900 mb-6 leading-none">
            Welcome to<br />
            <span className="text-indigo-900">Numination.</span>
          </h1>
          <p className="text-gray-600 mb-12 text-lg leading-relaxed max-w-xs">
            Your ideas. Your intelligence.<br />
            Your possibilities.
          </p>

          {/* Robot avatar illustration */}
          <div className="relative w-full max-w-xs mb-10" aria-hidden="true">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25" />
            <div className="relative w-full h-[320px] rounded-3xl bg-white border border-gray-200 shadow-2xl overflow-hidden flex items-center justify-center">
              {/* Robot head */}
              <div className="w-48 h-36 bg-slate-900 rounded-2xl relative flex items-center justify-center mb-6 shadow-inner border-4 border-slate-800">
                <div className="w-16 h-16 bg-indigo-600 rounded-full absolute -top-4 left-1/2 -translate-x-1/2 border-4 border-white z-10" />
                <div className="flex items-center gap-4">
                  <div className="w-14 h-8 bg-indigo-900 rounded-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-90" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-1 bg-black/60 rounded-full" />
                    </div>
                  </div>
                  <div className="w-14 h-8 bg-indigo-900 rounded-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-90" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-1 bg-black/60 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
              {/* Body */}
              <div className="w-40 h-48 bg-slate-900 rounded-3xl relative flex items-center justify-center border-4 border-slate-800 shadow-inner">
                <div className="w-20 h-20 bg-indigo-600 rounded-full relative flex items-center justify-center z-10 border-4 border-white">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2L15.09 8.26L22 9.27L15 13.14L18.18 20.13L12 17.77L5.82 20.13L9 13.14L2 9.27L8.91 8.26L12 2Z" />
                  </svg>
                </div>
                <div className="absolute bottom-0 left-0 w-full h-8 bg-indigo-600" />
              </div>
              {/* Arms */}
              <div className="absolute left-[-12%] top-24 w-20 h-10 bg-indigo-900 rounded-full rotate-12" />
              <div className="absolute right-[-12%] top-24 w-20 h-10 bg-indigo-900 rounded-full -rotate-12" />
            </div>
          </div>

          <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-white/90 backdrop-blur-md border border-white/60 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse" />
            <div>
              <div className="text-sm font-bold text-gray-900">AI without limits.</div>
              <div className="text-xs text-gray-500">Create. Think. Build.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Columna derecha: panel de login */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-10">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="text-gray-500 mt-2">Sign in to continue to Numination</p>
          </div>

          {step === "email" ? (
            <>
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-gray-900 placeholder:text-gray-400"
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <button
                onClick={handleNext}
                disabled={isLoading || !email}
                className="w-full py-4 rounded-2xl bg-indigo-900 text-white font-bold text-lg flex items-center justify-center gap-2 hover:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200/50"
              >
                {isLoading ? "Cargando..." : "Continuar <span className='text-indigo-300'>→</span>"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep("email")}
                className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Volver
              </button>
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-gray-900 pr-14"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
              <button
                onClick={handleEmailLogin}
                disabled={isLoading || !password}
                className="w-full py-4 rounded-2xl bg-indigo-900 text-white font-bold text-lg flex items-center justify-center gap-2 hover:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200/50"
              >
                {isLoading ? "Ingresando..." : "Continuar <span className='text-indigo-300'>→</span>"}
              </button>
            </>
          )}

          {error && (
            <div className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-700 text-sm font-medium flex items-center gap-2">
              <Mail className="w-4 h-4" /> {error}
            </div>
          )}

          <div className="mt-10 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-gray-400">O continuar con</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <GoogleIcon className="w-5 h-5" /> Google
            </button>
            <button
              type="button"
              onClick={handleGithubLogin}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <GithubIcon className="w-5 h-5" /> GitHub
            </button>
          </div>

          <p className="mt-10 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <a
              href="/auth/register"
              className="font-bold text-indigo-600 hover:text-indigo-500 underline"
            >
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
