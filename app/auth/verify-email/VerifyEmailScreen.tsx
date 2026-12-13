"use client";

import {
  CheckCircle2,
  ExternalLink,
  Mail,
  RefreshCw,
} from "lucide-react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthCard, AuthShell } from "../components/AuthShell";
import PremiumSkeleton from "../components/PremiumSkeleton";
import { EMAIL_RE, fetchMe } from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";
import { urls } from "../../shared/lib/urls";

function VerifyEmailContent() {
  const router = useRouter();
  const params = useSearchParams();
  const emailParam = params.get("email") ?? "";
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const checkVerification = useCallback(async () => {
    setChecking(true);
    setError("");
    setStatus("");
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user?.email_confirmed_at) {
        setError(
          "El correo todavía no aparece como confirmado. Abre el enlace más reciente que recibiste.",
        );
        return;
      }
      const profile = await fetchMe();
      setStatus("Correo verificado correctamente.");
      router.replace(
        profile?.user.ageVerified ? urls.chat : "/auth/verify-age",
      );
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo comprobar la verificación.",
      );
    } finally {
      setChecking(false);
    }
  }, [router]);

  useEffect(() => {
    let alive = true;
    const initialCheck = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (alive && data.user?.email_confirmed_at) void checkVerification();
      } finally {
        if (alive) setLoading(false);
      }
    };
    void initialCheck();
    return () => {
      alive = false;
    };
  }, [checkVerification]);

  async function resend() {
    setResending(true);
    setError("");
    setStatus("");
    try {
      const { data } = await supabase.auth.getUser();
      const destination = emailParam || data.user?.email || "";
      if (!destination) {
        throw new Error("Inicia el registro otra vez para indicar el correo.");
      }
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: destination,
      });
      if (resendError) throw resendError;
      setStatus(
        "Enviamos otro correo de verificación. Revisa también la carpeta de spam.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo reenviar el correo.",
      );
    } finally {
      setResending(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <PremiumSkeleton />
      </main>
    );
  }

  const correoValido = EMAIL_RE.test(emailParam);

  return (
    <AuthShell image="Corr.webp">
      <AuthCard>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
          <Mail size={25} aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-center text-2xl font-bold tracking-tight text-slate-900">
          Confirma tu correo
        </h1>
        <p className="mt-2 text-center text-sm leading-6 text-slate-500">
          Enviamos un enlace de verificación a esta dirección:
        </p>
        <p className="mt-4 truncate rounded-xl bg-slate-50 px-4 py-3 text-center text-sm font-semibold text-slate-700">
          {correoValido ? emailParam : "tu correo registrado"}
        </p>
        <p className="mt-5 text-center text-sm leading-6 text-slate-500">
          Abre el mensaje de Numination y pulsa el enlace. Después vuelve a esta
          página para continuar.
        </p>

        <a
          href="https://mail.google.com"
          target="_blank"
          rel="noreferrer"
          className="mt-7 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#192944] text-sm font-semibold text-white transition-colors hover:bg-[#263b5c]"
        >
          Abrir correo
          <ExternalLink size={15} aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={() => void checkVerification()}
          disabled={checking}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-slate-300 disabled:opacity-50"
        >
          {checking ? (
            <RefreshCw size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={15} aria-hidden="true" />
          )}
          Ya confirmé mi correo
        </button>
        <button
          type="button"
          onClick={() => void resend()}
          disabled={resending || !correoValido}
          className="mt-4 flex min-h-11 w-full items-center justify-center text-center text-xs font-semibold text-slate-600 underline underline-offset-4 transition-colors hover:text-slate-900 disabled:opacity-40"
        >
          {resending ? "Reenviando…" : "Reenviar correo de verificación"}
        </button>

        {status ? (
          <p role="status" className="mt-4 text-center text-xs text-emerald-700">
            {status}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-4 text-center text-xs text-red-600">
            {error}
          </p>
        ) : null}

        <p className="mt-6 text-center text-xs text-slate-400">
          <Link
            href="/auth/login"
            className="font-semibold text-slate-600 underline underline-offset-4 transition-colors hover:text-slate-900"
          >
            Usar otra cuenta
          </Link>
        </p>
      </AuthCard>
    </AuthShell>
  );
}

export function VerifyEmailScreen() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
          <PremiumSkeleton />
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}