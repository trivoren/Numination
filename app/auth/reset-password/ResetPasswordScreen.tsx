"use client";

import { Lock, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthCard, AuthShell } from "../components/AuthShell";
import { PasswordField } from "../components/PasswordField";
import { MIN_PASSWORD_LENGTH } from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";

export function ResetPasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!password) {
      setError("Ingresa una contraseña.");
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      );
      return;
    }

    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        throw new Error(
          "El enlace de recuperación no es válido o ha caducado. Solicita uno nuevo.",
        );
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setSuccess(true);
      await supabase.auth.signOut();
      window.setTimeout(() => router.replace("/auth/login"), 1500);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo actualizar la contraseña.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <AuthCard>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-700">
          <Lock size={23} aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-center text-2xl font-bold text-slate-900">
          Restablecer contraseña
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Elige una contraseña nueva para tu cuenta.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-3" noValidate>
          <PasswordField
            label="Nueva contraseña"
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (error) setError("");
            }}
            autoComplete="new-password"
            invalid={Boolean(error)}
          />
          <PasswordField
            label="Confirmar contraseña"
            value={confirm}
            onChange={(value) => {
              setConfirm(value);
              if (error) setError("");
            }}
            autoComplete="new-password"
            invalid={Boolean(error)}
          />
          <button
            type="submit"
            disabled={loading || success}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#192944] text-sm font-semibold text-white transition-colors hover:bg-[#263b5c] focus-visible:ring-4 focus-visible:ring-[#192944]/25 disabled:opacity-50"
          >
            <Save size={15} aria-hidden="true" />
            {loading ? "Guardando…" : "Guardar contraseña"}
          </button>
        </form>

        {error ? (
          <p role="alert" className="mt-4 text-center text-xs text-red-600">
            {error}
          </p>
        ) : null}
        {success ? (
          <p role="status" className="mt-4 text-center text-xs text-emerald-700">
            Contraseña actualizada. Redirigiendo al acceso…
          </p>
        ) : null}

        <p className="mt-6 text-center text-xs text-slate-400">
          <Link
            href="/auth/login"
            className="font-semibold underline underline-offset-4 transition-colors hover:text-slate-900"
          >
            Volver a iniciar sesión
          </Link>
        </p>
      </AuthCard>
    </AuthShell>
  );
}