"use client";

import { Loader2, Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "../components/AuthShell";
import { EMAIL_RE, MIN_PASSWORD_LENGTH } from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";
import styles from "../auth.module.css";

export function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setError("");
      const correo = email.trim().toLowerCase();
      if (!EMAIL_RE.test(correo)) {
        setError("Ingresa un correo electrónico válido.");
        return;
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
        return;
      }
      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }

      setIsLoading(true);
      try {
        const { data, error: signError } = await supabase.auth.signUp({
          email: correo,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signError) throw signError;

        if (data.session) {
          router.replace("/auth/verify-age");
        } else {
          router.replace(
            `/auth/verify-email?email=${encodeURIComponent(correo)}`,
          );
        }
        router.refresh();
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo crear la cuenta. Inténtalo de nuevo.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [email, password, confirmPassword, router],
  );

  return (
    <AuthShell>
      <div style={{ textAlign: "left", marginBottom: 8 }}>
        <Link href="/auth/login" className={styles.backRow} style={{ marginTop: 0 }}>
          <ArrowLeft size={18} />
        </Link>
      </div>

      <img src="/favicon.ico" alt="" className={styles.logo} width={48} height={48} />
      <h1 className={styles.title}>Crea tu cuenta</h1>
      <p className={styles.subtitle}>Únete a Numination en unos segundos</p>

      {error && <p className={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} className={styles.stack} noValidate>
        <label className={styles.field}>
          <Mail size={18} className={styles.fieldIcon} />
          <input
            type="email"
            autoComplete="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className={styles.field}>
          <Lock size={18} className={styles.fieldIcon} />
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className={styles.eyeBtn}
            onClick={() => setShowPassword((v) => !v)}
            aria-label="Mostrar contraseña"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>
        <label className={styles.field}>
          <Lock size={18} className={styles.fieldIcon} />
          <input
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirmar contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <button
            type="button"
            className={styles.eyeBtn}
            onClick={() => setShowConfirm((v) => !v)}
            aria-label="Mostrar confirmación"
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>
        <button type="submit" className={styles.btnPrimary} disabled={isLoading}>
          {isLoading ? <Loader2 size={18} className={styles.spin} /> : null}
          Crear cuenta
        </button>
      </form>

      <p className={styles.footer}>
        ¿Ya tienes una cuenta?{" "}
        <Link href="/auth/login" className={styles.link}>
          Inicia sesión
        </Link>
      </p>
      <p className={styles.legal}>
        Al crear una cuenta, aceptas los{" "}
        <Link href="/legal/terms">Términos de uso</Link> y la{" "}
        <Link href="/legal/privacy">Política de privacidad</Link> de Numination.
      </p>
    </AuthShell>
  );
}
