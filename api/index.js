/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · api/index.js · Vercel Serverless Entry Point
   ───────────────────────────────────────────────────────────────────────
   Re-exporta la app de Express desde src/index.js para que Vercel
   la sirva como función serverless con maxDuration configurado.
   ═══════════════════════════════════════════════════════════════════════════ */

export { default } from '../src/index.js';
