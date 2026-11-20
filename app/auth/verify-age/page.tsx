"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, ShieldCheck, Zap } from "lucide-react";
import { createClient } from "@/app/lib/supabase/client";
import HeroArt from "@/components/auth/HeroArt";
import PremiumSkeleton from "@/components/auth/PremiumSkeleton";

/**
 * Pantalla de verificación de edad (/auth/verify-age).
 * Desktop-First: split-screen 50/50; móvil 100% formulario.
 * Diseño pixel-perfect basado en la imagen adjunta.
 */
export default function VerifyAgePage() {
  const router = useRouter();
  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSessionChecking, setIsSessionChecking] = useState(true);

  // Solo en cliente: createBrowserClient requiere las variables de entorno
  // del navegador y no debe inicializarse durante el prerenderizado del servidor.
  const supabase = typeof window !== "undefined" ? createClient() : null;

  /* ------------------------------------------------------------ */
  /* Verificar sesión de Supabase al montar                       */
  /* ------------------------------------------------------------ */
  useEffect(() => {
    const checkSession = async () => {
      try {
        if (supabase) {
          await supabase.auth.getSession();
        }
      } catch {
        /* Sesión no disponible, se ignora */
      } finally {
        setIsSessionChecking(false);
      }
    };
    checkSession();
  }, [supabase]);

  const handleToggle = () => setIsChecked(!isChecked);

  const handleContinue = useCallback(async () => {
    if (!isChecked) return;
    setError("");
    setIsLoading(true);

    try {
      if (!supabase) return;
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError || !sessionData.session) {
        setError("Sesión no encontrada. Inicia sesión de nuevo.");
        setIsLoading(false);
        return;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ age_verified: true })
        .eq("id", sessionData.session.user.id);

      if (updateError) throw updateError;

      void router.push("/chat");
      void router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo verificar la edad. Intenta de nuevo."
      );
    } finally {
      setIsLoading(false);
    }
  }, [isChecked, router, supabase]);

  const handleUnderage = async () => {
    setError("");
    try {
      if (!supabase) return;
      await supabase.auth.signOut();
    } catch {
      {/* ignorar error de signOut */}
    }
    void router.push("/auth/blocked");
    void router.refresh();
  };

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
      {/* Lado izquierdo: formulario de verificación de edad */}
      <section className="w-full md:w-1/2 flex flex-col justify-center items-center p-4 md:p-8 overflow-y-auto">
        <div className="relative w-full max-w-md">
          <div className="rounded-3xl bg-white p-8 md:p-10 shadow-xl border border-[#f4f0fd]">
            <div className="text-center">
              {/* Icono superior: escudo con check en círculo lila */}
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-[#f3e8ff] mb-6">
                <ShieldCheck className="h-6 w-6 text-[#7c5cff]" strokeWidth={1.8} aria-hidden="true" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                Confirm you're 14 or older.
              </h2>
              <p className="mt-2 text-sm text-gray-500 text-center leading-relaxed">
                Si eres menor de 14 años no puedes entrar y tu cuenta será baneada.
              </p>
            </div>

            {/* Checkbox de confirmación */}
            <div className="mt-10 flex items-center gap-3 rounded-xl border border-gray-300 bg-white p-3 cursor-pointer" onClick={handleToggle} role="checkbox" aria-checked={isChecked} tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleToggle(); } }}>
              <input
                type="checkbox"
                checked={isChecked}
                onChange={handleToggle}
                className="h-4 w-4 shrink-0 rounded border border-gray-300 text-[#1e293b] focus:ring-2 focus:ring-[#1e293b] bg-white cursor-pointer"
                readOnly
                aria-hidden="true"
              />
              <span className="text-sm text-gray-700">
                Confirmo que tengo 14 años o más
              </span>
            </div>

            {error ? (
              <p role="alert" className="mt-3 text-center text-xs font-semibold text-red-600">
                {error}
              </p>
            ) : null}

            {/* Botón Continuar */}
            <button
              type="button"
              disabled={!isChecked || isLoading}
              onClick={handleContinue}
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1e293b] px-4 py-3 text-sm font-medium text-[#ffffff] shadow-[0_16px_36px_-16px_rgba(30,41,59,0.6)] transition-all hover:bg-[#0f172a] focus-visible:ring-4 focus-visible:ring-[#1e293b]/25 ${!isChecked || isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              aria-label="Continuar"
            >
              {isLoading ? (
                <div className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              ) : (
                <>
                  Continuar
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                </>
              )}
            </button>

            {/* Enlace inferior */}
            <p className="mt-5 text-center">
              <button
                type="button"
                onClick={handleUnderage}
                className="text-sm text-gray-500 underline decoration-[1.5px] underline-offset-[3px] hover:opacity-80 transition-colors"
                aria-label="Tengo menos de 14 años"
              >
                Tengo menos de 14 años
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Lado derecho: panel del robot (solo escritorio) */}
      <section className="hidden md:flex md:w-1/2 relative bg-[#f3e8ff] overflow-hidden items-center justify-center">
        <HeroArt className="max-h-[85vh] w-auto" />
      </section>
    </main>
  );
}
