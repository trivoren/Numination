"use client";

export const dynamic = "force-dynamic";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Lock, Mail, Zap } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";
import { createClient } from "@/app/lib/supabase/client";
import HeroArt from "@/components/auth/HeroArt";
import PremiumSkeleton from "@/components/auth/PremiumSkeleton";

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
  const [isSessionChecking, setIsSessionChecking] = useState(true);

  /* ------------------------------------------------------------ */
  /* Verificar sesión de Supabase al montar                       */
  /* ------------------------------------------------------------ */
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
      {/* Lado izquierdo: formulario de verificación */}
      <section className="w-full md:w-1/2 flex flex-col justify-center items-center p-4 md:p-8 overflow-y-auto">
        <div className="relative w-full max-w-md">
          <div className="rounded-3xl bg-white p-8 md:p-10 shadow-xl border border-[#f4f0fd]">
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

      {/* Lado derecho: panel del robot (solo escritorio) */}
      <section className="hidden md:flex md:w-1/2 relative bg-[#f3e8ff] overflow-hidden items-center justify-center">
        <HeroArt className="max-h-[85vh] w-auto" />
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
          <PremiumSkeleton />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
