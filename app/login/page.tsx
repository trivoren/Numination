"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

function GoogleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function GithubIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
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

  const handleEmailLogin = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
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
    <div className="flex w-full max-w-md items-center justify-center p-4">
      <div className="w-full">
        <div className="flex flex-col items-center gap-2 text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-gray-100">
            Bienvenido de vuelta
          </h1>
          <p className="text-sm text-gray-400">
            Inicia sesión para continuar
          </p>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
              aria-hidden="true"
            />
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex h-11 w-full rounded-md border border-[#2a2f38] bg-[#161920] px-3 pl-10 pb-2 pt-2 text-sm font-medium text-gray-100 placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Correo electrónico"
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
              aria-hidden="true"
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex h-11 w-full rounded-md border border-[#2a2f38] bg-[#161920] px-3 pl-10 pb-2 pt-2 text-sm font-medium text-gray-100 placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Contraseña"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 text-gray-500" />
              ) : (
                <Eye className="w-4 h-4 text-gray-500" />
              )}
            </button>
          </div>

          {error && (
            <div
              className="rounded-md border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-400"
              role="alert"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-3 text-sm font-semibold text-gray-100 shadow-sm hover:bg-blue-700 disabled:opacity-70 disabled:pointer-events-none"
          >
            {isLoading ? (
              <>
                Entrando <ArrowRight className="ml-2 w-4 h-4 animate-spin" />
              </>
            ) : (
              <>
                Entrar <ArrowRight className="ml-2 w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative mt-8">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#2a2f38]" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-[#0f1115] px-2 text-gray-400">
              O continuar con
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-2">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-[#2a2f38] bg-transparent px-3 py-2 text-sm font-medium text-gray-200 hover:bg-[#1f2430] disabled:opacity-70 disabled:pointer-events-none"
          >
            <GoogleIcon className="w-4 h-4" /> Google
          </button>
          <button
            type="button"
            onClick={handleGithubLogin}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-[#2a2f38] bg-transparent px-3 py-2 text-sm font-medium text-gray-200 hover:bg-[#1f2430] disabled:opacity-70 disabled:pointer-events-none"
          >
            <GithubIcon className="w-4 h-4" /> GitHub
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          ¿No tienes cuenta?{" "}
          <a
            href="/auth/register"
            className="font-medium text-blue-400 hover:text-blue-300"
          >
            Regístrate
          </a>
        </p>
      </div>
    </div>
  );
}
