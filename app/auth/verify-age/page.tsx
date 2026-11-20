"use client";

export const dynamic = "force-dynamic";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, ShieldCheck, Zap } from "lucide-react";
import { createClient } from "@/app/lib/supabase/client";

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

  // Solo en cliente: createBrowserClient requiere las variables de entorno
  // del navegador y no debe inicializarse durante el prerenderizado del servidor.
  const supabase = typeof window !== "undefined" ? createClient() : null;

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

  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Lado izquierdo: formulario de verificación de edad */}
      <section
        className="relative flex w-full flex-1 items-center justify-center overflow-hidden px-4 py-8 lg:bg-[#f8f7fa] lg:px-12 lg:py-0"
      >
        <div className="relative w-full max-w-[548px]">
          <div className="rounded-3xl bg-white p-8 lg:p-10 shadow-xl border border-[#f4f0fd]">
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

      {/* Lado derecho: panel héroe (solo escritorio) */}
      <section
        className="relative hidden overflow-hidden lg:flex lg:h-screen lg:min-h-[700px] lg:w-[55%] lg:flex-col"
        style={{
          background:
            "radial-gradient(120% 110% at 12% 0%, #f7f3ff 0%, #fcfbff 36%, #f1ebff 66%, #e8dfff 100%)",
        }}
      >
        {/* Decoración de fondo (misma que login/verify-email) */}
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

        {/* Contenido héroe */}
        <div className="relative z-20 mt-10 max-w-[640px] pl-[6.3vw] pr-8 flex flex-col">
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">
            Una comunidad segura.
          </h1>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed">
            Verificamos tu edad para ofrecerte una experiencia adecuada y protegida.
          </p>

          {/* Tarjetas flotantes */}
          <div className="mt-10 flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[rgba(255,255,255,0.6)] bg-[rgba(255,255,255,0.75)] px-6 py-4 shadow-xl backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3e8ff] shrink-0">
                <ShieldCheck className="h-5 w-5 text-[#7c5cff]" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">Verificación de seguridad</p>
                <p className="text-xs text-gray-500">Espacio protegido</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[rgba(255,255,255,0.6)] bg-[rgba(255,255,255,0.75)] px-6 py-4 shadow-xl backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3e8ff] shrink-0">
                <Lock className="h-5 w-5 text-[#7c5cff]" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">Acceso seguro</p>
                <p className="text-xs text-gray-500">Cuenta verificada</p>
              </div>
            </div>
          </div>
        </div>

        {/* Badge inferior */}
        <div className="mt-auto mx-auto w-full max-w-[340px] px-6 pb-12 lg:absolute lg:bottom-[8vh] lg:left-[3.3vw] lg:mx-0 lg:pb-0">
          <div className="flex items-center gap-3 rounded-[22px] border border-[rgba(255,255,255,0.12)] bg-[#232b53]/85 px-6 py-4 text-[#ffffff] shadow-[0_24px_60px_-24px_rgba(22,27,60,0.75)] backdrop-blur-xl">
            <Zap className="h-6 w-6 shrink-0 text-[#ffffff]" strokeWidth={2} />
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight tracking-[-0.01em]">
                Tu espacio de aprendizaje con IA.
              </p>
              <p className="mt-0.5 text-xs text-[rgba(255,255,255,0.85)] font-medium">
                Rápido. Seguro. Personalizado.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
