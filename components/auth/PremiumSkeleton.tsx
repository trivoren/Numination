"use client";

/**
 * PremiumSkeleton
 * -----------------
 * Esqueleto de carga de nivel de producción para las pantallas de auth.
 * Imita la forma exacta del formulario (logo, título, inputs, botón)
 * para evitar Layout Shifts mientras se verifica la sesión de Supabase.
 *
 * Diseño:
 * - Círculo simulado para el logo/icono superior
 * - Dos bloques de texto simulados
 * - Tres bloques que simulan inputs
 * - Un bloque que simula el botón principal
 *
 * Todas las piezas usan `animate-pulse` de Tailwind.
 */
export default function PremiumSkeleton() {
  return (
    <div
      className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center"
      aria-label="Cargando formulario..."
      aria-busy="true"
    >
      {/* Círculo simulado para el logo/icono superior */}
      <div className="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-4 animate-pulse" />

      {/* Dos bloques de texto simulados */}
      <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto mb-2 animate-pulse" />
      <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto mb-2 animate-pulse" />

      {/* Tres bloques que simulan los inputs */}
      <div className="h-12 bg-gray-100 rounded-xl w-full mb-4 animate-pulse" />
      <div className="h-12 bg-gray-100 rounded-xl w-full mb-4 animate-pulse" />
      <div className="h-12 bg-gray-100 rounded-xl w-full mb-4 animate-pulse" />

      {/* Bloque que simula el botón principal */}
      <div className="h-12 bg-gray-200 rounded-xl w-full animate-pulse" />
    </div>
  );
}
