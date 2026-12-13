"use client";

/**
 * Esqueleto de carga de las pantallas de auth. Imita la forma del formulario
 * (icono, título, campos y botón) para evitar saltos de diseño mientras se
 * comprueba la sesión.
 */
export default function PremiumSkeleton() {
  return (
    <div
      className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"
      aria-label="Cargando formulario..."
      aria-busy="true"
    >
      <div className="mx-auto mb-4 h-12 w-12 animate-pulse rounded-full bg-gray-200" />
      <div className="mx-auto mb-2 h-6 w-3/4 animate-pulse rounded bg-gray-200" />
      <div className="mx-auto mb-4 h-6 w-3/4 animate-pulse rounded bg-gray-200" />
      <div className="mb-4 h-12 w-full animate-pulse rounded-xl bg-gray-100" />
      <div className="mb-4 h-12 w-full animate-pulse rounded-xl bg-gray-100" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-gray-200" />
    </div>
  );
}