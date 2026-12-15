"use client";

import { Loader2, Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "../components/AuthShell";
import { GoogleIcon, GithubIcon } from "../components/OAuthIcons";
import {
  EMAIL_RE,
  fetchMe,
  oauthRedirectTo,
  passwordResetRedirectTo,
  reportLoginEvent,
  sanitizeNext,
} from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";
import { urls } from "../../shared/lib/urls";
import styles from "../auth.module.css";

type Step = "options" | "email" | "password";

function mensajeErrorOAuth(codigo: string | null): string {
  switch (codigo) {
    case "sin_codigo":
      return "No se recibió el código de acceso. Intenta de nuevo.";
    case "proveedor_rechazado":
      return "El inicio de sesión fue cancelado o no autorizado.";
    default:
      return "No se pudo completar el inicio de sesión. Intenta de nuevo.";
  }
}

export function LoginScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("options");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codigo = params.get("error");
    if (codigo) {
      setError(mensajeErrorOAuth(codigo));
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const destinoTrasLogin = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    return sanitizeNext(params.get("next"), urls.chat);
  }, []);

  const handleOAuth = useCallback(async (provider: "google" | "github") => {
    setError("");
    setIsLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: oauthRedirectTo() },
      });
      if (oauthError) throw oauthError;
    } catch {
      setIsLoading(false);
      setError("No se pudo iniciar sesión con el proveedor. Intenta de nuevo.");
    }
  }, []);

  async function onEmailContinue(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!EMAIL_RE.test(email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    setStep("password");
  }

  async function onPasswordContinue(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!password) {
      setError("Ingresa tu contraseña.");
      return;
    }
    setIsLoading(true);
    try {
      const { error: signError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signError) throw signError;

      await reportLoginEvent("email");
      const profile = await fetchMe();
      if (profile && profile.user.ageVerified !== true) {
        router.replace("/auth/verify-age");
      } else {
        router.replace(destinoTrasLogin());
      }
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos iniciar sesión. Inténtalo de nuevo.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function requestPasswordReset() {
    setError("");
    setStatus("");
    if (!EMAIL_RE.test(email.trim())) {
      setError("Escribe primero el correo de tu cuenta.");
      return;
    }
    setIsLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: passwordResetRedirectTo() },
      );
      if (resetError) throw resetError;
      setStatus("Enviamos un enlace para restablecer tu contraseña.");
    } catch {
      setError("No se pudo enviar el enlace de recuperación.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthShell>
      <img src="/favicon.ico" alt="" className={styles.logo} width={48} height={48} />

      {step === "options" && (
        <>
          <h1 className={styles.title}>Inicia sesión en Numination</h1>
          <p className={styles.subtitle}>Elige cómo quieres continuar</p>
          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.stack}>
            <button
              type="button"
              className={styles.btnPrimary}
              disabled={isLoading}
              onClick={() => handleOAuth("google")}
            >
              {isLoading ? <Loader2 size={18} className={styles.spin} /> : <GoogleIcon />}
              Continuar con Google
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              disabled={isLoading}
              onClick={() => handleOAuth("github")}
            >
              <GithubIcon />
              Continuar con GitHub
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              disabled={isLoading}
              onClick={() => {
                setError("");
                setStep("email");
              }}
            >
              <Mail size={18} />
              Usar correo electrónico
            </button>
          </div>
        </>
      )}

      {step === "email" && (
        <>
          <h1 className={styles.title}>Inicia sesión</h1>
          <p className={styles.subtitle}>Elige cómo quieres continuar</p>
          {error && <p className={styles.error}>{error}</p>}
          <form onSubmit={onEmailContinue} className={styles.stack} noValidate>
            <label className={styles.field}>
              <Mail size={18} className={styles.fieldIcon} />
              <input
                type="email"
                autoComplete="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </label>
            <button type="submit" className={styles.btnPrimary} disabled={isLoading}>
              Continuar
            </button>
          </form>
          <button
            type="button"
            className={styles.linkMuted}
            style={{ marginTop: 16 }}
            onClick={() => {
              setError("");
              setStep("options");
            }}
          >
            Otras opciones de inicio de sesión
          </button>
        </>
      )}

      {step === "password" && (
        <>
          <h1 className={styles.title}>Te damos la bienvenida</h1>
          <p className={styles.emailHint}>{email}</p>
          {error && <p className={styles.error}>{error}</p>}
          {status && <p className={styles.success}>{status}</p>}
          <form onSubmit={onPasswordContinue} className={styles.stack} noValidate>
            <label className={styles.field}>
              <Lock size={18} className={styles.fieldIcon} />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>
            <button type="submit" className={styles.btnPrimary} disabled={isLoading}>
              {isLoading ? <Loader2 size={18} className={styles.spin} /> : null}
              Continuar
            </button>
          </form>
          <button
            type="button"
            className={styles.backRow}
            onClick={() => {
              setPassword("");
              setError("");
              setStatus("");
              setStep("email");
            }}
          >
            <ArrowLeft size={16} /> Usar otro correo
          </button>
          <div style={{ marginTop: 12 }}>
            <button type="button" className={styles.linkMuted} onClick={requestPasswordReset}>
              ¿Olvidaste tu contraseña?
            </button>
          </div>
        </>
      )}

      <p className={styles.footer}>
        ¿No tienes una cuenta?{" "}
        <Link href="/auth/register" className={styles.link}>
          Regístrate
        </Link>
      </p>
      <p className={styles.legal}>
        Al continuar, aceptas los{" "}
        <Link href="/legal/terms">Términos de uso</Link> y la{" "}
        <Link href="/legal/privacy">Política de privacidad</Link> de Numination.
      </p>
    </AuthShell>
  );
}
