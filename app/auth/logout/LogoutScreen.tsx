"use client";

import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../shared/lib/supabase";

/**
 * Cierra la sesión y vuelve al inicio de sesión. Equivale a la ruta POST
 * /auth/logout de la versión anterior, adaptada al cliente del navegador.
 */
export function LogoutScreen() {
  const router = useRouter();

  useEffect(() => {
    let activo = true;

    async function cerrar() {
      try {
        await supabase.auth.signOut();
      } catch {
        // Aunque falle el cierre remoto, la sesión local se descarta.
      } finally {
        if (activo) router.replace("/auth/login");
      }
    }

    void cerrar();
    return () => {
      activo = false;
    };
  }, [router]);

  return (
    <main
      aria-busy="true"
      className="flex min-h-screen w-full flex-col items-center justify-center gap-3 overflow-x-hidden bg-[#f8fafc] px-5"
    >
      <h1 className="text-lg font-semibold text-slate-900">
        Cerrando tu sesión
      </h1>
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Un momento…
      </p>
    </main>
  );
}