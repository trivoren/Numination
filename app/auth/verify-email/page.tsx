"use client";

export const dynamic = "force-dynamic";

import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Lock, Mail, Zap } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";
import { createClient } from "@/app/lib/supabase/client";

/**
 * Contenido de la pantalla. Se aísla dentro de <Suspense> porque
 * useSearchParams() en Client Components requiere un límite de suspense
 * ancestro a partir de Next.js 15.
 */
function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");
  const email = emailParam ? decodeURIComponent(emailParam) : "tu correo registrado";

  const [checking, setChecking] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendLoading, setResendLoading] = useState(false);

  /* ------------------------------------------------------------ */
  /* Verificar si el correo ya fue confirmado                     */
  /* ------------------------------------------------------------ */
  const handleCheckVerification = useCallback(async () => {
    setChecking(true);
    setVerifyMessage("");
    let verified = false;

    try {
      const res = await fetchWithTimeout(
        "/api/auth/check-verification",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        },
        8000
      );
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      verified = res.ok && data.verified === true;
    } catch {
      /* Fallback: comprobar si la sesión de Supabase ya está activa */
      try {
        const supabase = createClient();
        const { data: sessionData } = await supabase.auth.getSession();
        verified = !!sessionData.session;
      } catch {
        verified = false;
      }
    }

    setChecking(false);
    if (verified) {
      void router.push("/chat");
      void router.refresh();
    } else {
      setVerifyMessage(
        "Aún no se ha verificado tu correo. Busca el mensaje en tu bandeja de entrada y pulsa el enlace de confirmación."
      );
    }
  }, [router]);

  /* ------------------------------------------------------------ */
  /* Reenviar correo de verificación                              */
  /* ------------------------------------------------------------ */
  const handleResendVerification = useCallback(async () => {
    setResendMessage("");
    setResendLoading(true);
    try {
      const res = await fetchWithTimeout(
        "/api/auth/resend-verification",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        },
        8000
      );
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.ok) {
        setResendMessage("Correo de verificación reenviado. Revisa tu bandeja de entrada.");
      } else {
        setResendMessage(
          (data.message || data.error || "No se pudo reenviar el correo. Intenta de nuevo.") as string
        );
      }
    } catch {
      setResendMessage("No se pudo reenviar el correo. Intenta de nuevo más tarde.");
    } finally {
      setResendLoading(false);
    }
  }, []);

  const handleOpenGmail = () => {
    window.open("https://mail.google.com", "_blank");
  };

  return (
    <main className="flex min-h-screen w-full flex-col bg-white lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Lado izquierdo: formulario de verificación */}
      <section
        className="relative flex w-full flex-1 items-center justify-center overflow-hidden px-4 py-8 lg:bg-[#f8f7fa] lg:px-12 lg:py-0"
      >
        <div className="relative w-full max-w-[548px]">
          <div className="rounded-3xl bg-white p-8 lg:p-10 shadow-xl border border-[#f4f0fd]">
            <div className="text-center">
              {/* Icono superior: sobre en círculo lila */}
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-[#f3e8ff] mb-6">
                <Mail className="h-6 w-6 text-[#7c5cff]" strokeWidth={1.6} aria-hidden="true" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                Check your email.
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Confirma tu email para continuar.
              </p>
            </div>

            {/* Caja de correo */}
            <div className="mt-8 flex items-center gap-3 rounded-2xl bg-gray-100 p-4">
              <Mail className="h-5 w-5 shrink-0 text-[#7c5cff]" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500">Correo enviado a</p>
                <p
                  className="text-sm font-medium text-gray-900 truncate"
                  title={"Correo enviado a " + email}
                >
                  {email}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm text-gray-500 text-center leading-relaxed">
              Busca el mensaje de confirmación de Numination y pulsa el enlace que aparece dentro.
            </p>

            {/* Botón: Abrir Gmail */}
            <button
              type="button"
              onClick={handleOpenGmail}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1e293b] px-4 py-3 text-sm font-medium text-[#ffffff] shadow-[0_16px_36px_-16px_rgba(30,41,59,0.6)] transition-all hover:bg-[#0f172a] focus-visible:ring-4 focus-visible:ring-[#1e293b]/25"
              aria-label="Abrir Gmail en una nueva pestaña"
            >
              <Mail className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              Abrir Gmail
            </button>

            {/* Botón: Ya confirmé mi correo */}
            <button
              type="button"
              disabled={checking}
              onClick={handleCheckVerification}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-[#374151] transition-all hover:bg-gray-50 focus-visible:ring-4 focus-visible:ring-[#374151]/20 disabled:opacity-70 disabled:cursor-not-allowed"
              aria-label="Ya confirmé mi correo"
            >
              {checking ? (
                <div className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              ) : (
                <>
                  <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Ya confirmé mi correo
                </>
              )}
            </button>

            {verifyMessage ? (
              <p role="alert" className="mt-3 text-center text-xs font-semibold text-red-600">
                {verifyMessage}
              </p>
            ) : null}

            {/* Enlaces inferiores */}
            <div className="mt-6 flex flex-col items-center gap-2 text-center">
              <p className="text-sm text-gray-500">
                No recibí el correo.{" "}
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resendLoading}
                  className="font-semibold text-[#1e293b] underline decoration-[1.5px] underline-offset-[3px] hover:opacity-80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Reenviar correo de verificación"
                >
                  Reenviar
                </button>
              </p>
              <p className="text-sm text-gray-500">
                <Link
                  href="/auth/login"
                  className="font-semibold text-[#1e293b] underline decoration-[1.5px] underline-offset-[3px] hover:opacity-80 transition-colors"
                >
                  Usar otra cuenta
                </Link>
              </p>
            </div>

            {resendMessage ? (
              <p className="mt-2 text-center text-xs font-medium text-green-600">
                {resendMessage}
              </p>
            ) : null}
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
        {/* Decoración de fondo (misma que login) */}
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
            Un paso más para empezar.
          </h1>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed">
            Revisa tu bandeja de entrada y activa tu cuenta en segundos.
          </p>

          {/* Tarjetas flotantes (simulación) */}
          <div className="mt-10 flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[rgba(255,255,255,0.6)] bg-[rgba(255,255,255,0.75)] px-6 py-4 shadow-xl backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3e8ff] shrink-0">
                <CheckCircle2 className="h-5 w-5 text-[#7c5cff]" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">Verificación enviada</p>
                <p className="text-xs text-gray-500">Email enviado con éxito</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[rgba(255,255,255,0.6)] bg-[rgba(255,255,255,0.75)] px-6 py-4 shadow-xl backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3e8ff] shrink-0">
                <Lock className="h-5 w-5 text-[#7c5cff]" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">Acceso seguro</p>
                <p className="text-xs text-gray-500">Tu cuenta protegida</p>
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

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8f7fa]">
          <p className="text-gray-500">Cargando…</p>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
