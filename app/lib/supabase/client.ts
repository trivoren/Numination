import { createBrowserClient } from "@supabase/ssr";

const getSupabaseUrl = () => {
  if (typeof window !== "undefined") {
    // En el cliente, usamos el proxy local para ocultar el dominio de Supabase
    return `${window.location.origin}/supabase-auth`;
  }
  // En el servidor, usamos la URL pública de la app
  return `${process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL}/supabase-auth`;
};

export function createClient() {
  return createBrowserClient(
    getSupabaseUrl(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
