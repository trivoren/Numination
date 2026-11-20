-- ════════════════════════════════════════════════════════════════════════════════
-- NUMINATION · migrations/2026_11_20_add_age_verified_to_profiles.sql
-- ───────────────────────────────────────────────────────────────────────────────
-- Añade la columna age_verified a la tabla public.profiles.
-- Usada por la pantalla de verificación de edad (/auth/verify-age) para marcar
-- que el usuario confirmó tener 14 años o más.
-- ════════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS age_verified boolean NOT NULL DEFAULT false;

-- Índice para consultas frecuentes de verificación de edad.
CREATE INDEX IF NOT EXISTS profiles_age_verified_idx
  ON public.profiles (age_verified);
