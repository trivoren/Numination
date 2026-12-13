import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
  /**
   * Nombre del archivo en `public/assets/img/` para el panel derecho.
   * Si se omite, la pantalla se muestra centrada sin panel de imagen.
   */
  image?: string;
}

/**
 * Estructura común de las pantallas de auth: tarjeta de formulario a la
 * izquierda y panel de imagen a la derecha (solo escritorio), igual que la
 * versión anterior de Numination.
 */
export function AuthShell({ children, image }: AuthShellProps) {
  if (!image) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#f8fafc] px-5 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#f8fafc] md:flex-row">
      <section className="flex w-full items-center justify-center px-5 py-12 md:w-1/2 md:px-8">
        <div className="w-full max-w-md">{children}</div>
      </section>
      <section
        aria-hidden="true"
        className="relative hidden w-full items-center justify-center overflow-hidden bg-[#eef2f8] md:flex md:w-1/2"
      >
        <img
          src={`/assets/img/${image}`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      </section>
    </main>
  );
}

/** Tarjeta blanca común a todos los formularios. */
export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl sm:p-10">
      {children}
    </div>
  );
}