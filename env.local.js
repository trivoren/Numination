/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · env.local.js · v1.0 (solo tests)
   ────────────────────────────────────────────────────────────────────────
   Claves de prueba para la suite de pruebas. NO son claves de producción.
   Se leen en src/services/ai-orchestrator.js y src/services/supabase.js
   mediante import dinámico con top-level await.
   ═══════════════════════════════════════════════════════════════════════════ */

export const TEST_KEYS = {
  GROQ_API_KEY: 'test-groq-key-0000000000000000',
  GEMINI_API_KEY: 'test-gemini-key-0000000000000000',
};
