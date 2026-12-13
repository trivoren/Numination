"use client";

import { Loader2 } from "lucide-react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthApiError, fetchMe } from "../lib/auth";
import { supabase } from "../../shared/lib/supabase";
import { urls } from "../../shared/lib/urls";

/** Espera brevemente a que el cliente detecte la sesión en la URL. */
async function esperarSesion(intentos: number): Promise<boolean> {
  for (let i = 0; i < intentos; i += 1) {
    const { data } = await supabase.auth.getUser();
    if (data.user) return true;
    await new Promise((resolve) => window.setTimeout(resolve, 250));
  }
  return false;
}

function CallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [mensaje, setMensaje] = useState("Comprobando tu acceso…");

  const codigo = params.get("code");
  const errorParam = params.get("error") ?? params.get("error_description");
  const flow = params.get("flow");
  const tipo = params.get("type");

  const redirigir = useCallback(async () => {
    const destino =
      flow === "recovery"
        ? "/auth/reset-password"
        : tipo === "signup" || tipo === "email"
          ? "/auth/verify-age"
          : urls.chat;

    // Si la edad no está verificada, el paso obligatorio es verify-age.
    if (destino === urls.chat) {
      let profile;
      try {
        profile = await fetchMe();
      } catch (cause) {
        if (cause instanceof AuthApiError && cause.status === 403) {
          router.replace("/auth/blocked");
          return;
        }
        throw cause;
      }
      if (profile && profile.user.ageVerified !== true) {
        router.replace("/auth/verify-age");
        return;
      }
    }
    router.replace(destino);
  }, [flow, tipo, router]);

  useEffect(() => {
    let activo = true;

    async function procesar() {
      try {
        if (errorParam) {
          router.replace("/auth/login?error=proveedor_rechazado");
          return;
        }

        if (!codigo) {
          // Puede ser un enlace de confirmación con token en el hash: el
          // cliente lo procesa solo. Se espera un momento a la sesión.
          if (typeof window !== "undefined" && window.location.hash) {
            setMensaje("Verificando tu correo…");
            const haySesion = await esperarSesion(8);
            if (!activo) return;
            if (haySesion) {
              await redirigir();
              return;
            }
          }
          router.replace("/auth/login?error=sin_codigo");
          return;
        }

        const { error } = await supabase.auth.exchangeCodeForSession(codigo);
        if (!activo) return;

        if (error) {
          // El cliente puede haber procesado el código automáticamente.
          const haySesion = await esperarSesion(4);
          if (!activo) return;
          if (haySesion) {
            await redirigir();
            return;
          }
          router.replace("/auth/login?error=oauth_failed");
          return;
        }

        await redirigir();
      } catch {
        if (activo) router.replace("/auth/login?error=oauth_failed");
      }
    }

    void procesar();
    return () => {
      activo = false;
    };
  }, [codigo, errorParam, redirigir, router]);

  return (
    <main
      aria-busy="true"
      className="flex min-h-screen w-full flex-col items-center justify-center gap-4 overflow-x-hidden bg-[#f8fafc] px-5"
    >
      <h1 className="text-lg font-semibold text-slate-900">
        Estamos preparando tu sesión
      </h1>
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        {mensaje}
      </p>
    </main>
  );
}

export function CallbackScreen() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen w-full items-center justify-center bg-[#f8fafc]">
          <Loader2
            className="h-6 w-6 animate-spin text-slate-400"
            aria-hidden="true"
          />
        </main>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}