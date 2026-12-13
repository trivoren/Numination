"use client";

import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthCard, AuthShell } from "../components/AuthShell";
import PremiumSkeleton from "../components/PremiumSkeleton";
import { declareAge, fetchMe, getSessionUser } from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";
import { urls } from "../../shared/lib/urls";

export function VerifyAgeScreen() {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const checkState = useCallback(async () => {
    try {
      const user = await getSessionUser();
      if (!user) {
        router.replace("/auth/login");
        return;
      }
      const profile = await fetchMe();
      if (profile?.user.ageVerified) {
        router.replace(urls.chat);
        router.refresh();
      }
    } catch (cause) {
      if (cause instanceof Error && /caducado|sesión/i.test(cause.message)) {
        router.replace("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void checkState();
  }, [checkState]);

  async function confirmAge() {
    if (!confirmed || saving) return;
    setSaving(true);
    setError("");
    try {
      const verified = await declareAge(true);
      if (verified !== true) {
        throw new Error("El servidor no confirmó la verificación.");
      }

      // Se mantiene también la marca en los metadatos del usuario, igual que
      // en la versión anterior, para la navegación del cliente.
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await supabase.auth.updateUser({
          data: {
            ...(data.user.user_metadata ?? {}),
            age_14_plus: true,
            banned_underage: false,
            numination_email_pending: false,
          },
        });
      }

      router.replace(urls.chat);
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo verificar la edad.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function under14() {
    setSaving(true);
    setError("");
    try {
      // El backend registra la declaración y bloquea la cuenta.
      await declareAge(false);
    } catch {
      // El backend devuelve error de forma intencionada al bloquear.
    } finally {
      await supabase.auth.signOut();
      router.replace("/auth/blocked");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <PremiumSkeleton />
      </main>
    );
  }

  return (
    <AuthShell image="Age.webp">
      <AuthCard>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
          <ShieldCheck size={26} aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-center text-2xl font-bold tracking-tight text-slate-900">
          Confirma tu edad
        </h1>
        <p className="mt-3 text-center text-sm leading-6 text-slate-500">
          Para continuar usando Numination, debes confirmar que tienes al menos
          14 años.
        </p>

        <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#192944]"
          />
          <span className="text-sm leading-6 text-slate-700">
            Confirmo que tengo 14 años o más y que la información proporcionada
            es correcta.
          </span>
        </label>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => void confirmAge()}
          disabled={!confirmed || saving}
          className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#192944] text-sm font-semibold text-white transition-colors hover:bg-[#263b5c] focus-visible:ring-4 focus-visible:ring-[#192944]/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? "Verificando…" : "Continuar"}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => void under14()}
          disabled={saving}
          className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 text-xs text-slate-400 underline underline-offset-4 transition-colors hover:text-slate-700 focus-visible:ring-4 focus-visible:ring-slate-300 disabled:opacity-50"
        >
          <LockKeyhole size={13} aria-hidden="true" />
          Tengo menos de 14 años
        </button>
      </AuthCard>
    </AuthShell>
  );
}