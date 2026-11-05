/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · routes/credits.js · v1.0
   ───────────────────────────────────────────────────────────────────────────
   Gestión de Créditos y Recompensas por Anuncios (Usage-Based Billing).

   RUTAS:
     POST /api/credits/reward-ad  → Acredita 200 créditos (cooldown: 60 min)
     GET  /api/credits/balance    → Consulta saldo y estado del cooldown
   ═══════════════════════════════════════════════════════════════════════════ */

import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sql, supabaseDisponible } from '../services/supabase.js';
import { ensureQuotaSchema } from '../services/limits.js';
import { LOG } from '../lib/logger.js';

const router = express.Router();

export const AD_REWARD_CREDITS = 200;
export const AD_COOLDOWN_MINUTES = 60;
export const AD_COOLDOWN_MS = AD_COOLDOWN_MINUTES * 60 * 1000; // 3,600,000 ms = 60 min

/**
 * POST /api/credits/reward-ad
 * Recompensa por visualización de anuncios:
 * - Acredita 200 unidades (créditos) al usuario autenticado.
 * - Cooldown estricto de 60 minutos validado contra last_ad_reward_at en PostgreSQL.
 * - Retorna 429 (Too Many Requests) si se intenta antes de que expire el cooldown.
 */
router.post('/api/credits/reward-ad', requireAuth, async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, error: 'No autenticado', code: 'AUTH_REQUIRED' });
  }

  if (!sql || !supabaseDisponible()) {
    // Entorno de prueba o sin base de datos viva
    return res.json({
      ok: true,
      reward: AD_REWARD_CREDITS,
      credits: 1200,
      balance: 1200,
      last_ad_reward_at: new Date().toISOString(),
      message: '¡Has recibido 200 créditos por ver el anuncio!',
      degraded: true,
    });
  }

  await ensureQuotaSchema();

  try {
    const result = await sql.begin(async (trx) => {
      // 1. SELECT ... FOR UPDATE para evitar carreras concurrentes en la recompensa
      let rows = await trx`
        SELECT id, credits, last_ad_reward_at
        FROM users
        WHERE id = ${userId}::uuid
        FOR UPDATE
      `;

      if (!rows || rows.length === 0) {
        await trx`
          INSERT INTO users (id, credits, last_quota_reset)
          VALUES (${userId}::uuid, 1000, now())
          ON CONFLICT (id) DO NOTHING
        `;
        rows = await trx`
          SELECT id, credits, last_ad_reward_at
          FROM users
          WHERE id = ${userId}::uuid
          FOR UPDATE
        `;
      }

      const user = rows[0] || { credits: 1000, last_ad_reward_at: null };
      const lastAdAt = user.last_ad_reward_at ? new Date(user.last_ad_reward_at).getTime() : 0;
      const now = Date.now();
      const elapsed = now - lastAdAt;

      // 2. Validación de cooldown (60 minutos)
      if (lastAdAt > 0 && elapsed < AD_COOLDOWN_MS) {
        const remainingMs = AD_COOLDOWN_MS - elapsed;
        const retryAfterSec = Math.ceil(remainingMs / 1000);
        const remainingMinutes = Math.ceil(remainingMs / (60 * 1000));

        return {
          cooldownActive: true,
          retryAfterSec,
          remainingMinutes,
          nextAvailableAt: new Date(now + remainingMs).toISOString(),
        };
      }

      // 3. Acreditar 200 unidades (créditos)
      const currentCredits = Number(user.credits ?? 1000);
      const newCredits = currentCredits + AD_REWARD_CREDITS;

      await trx`
        UPDATE users
        SET credits = ${newCredits},
            last_ad_reward_at = now(),
            updated_at = now()
        WHERE id = ${userId}::uuid
      `;

      try {
        await trx`
          UPDATE public.profiles
          SET credits = ${newCredits},
              last_ad_reward_at = now(),
              updated_at = now()
          WHERE id = ${userId}::uuid
        `;
      } catch {}

      return {
        cooldownActive: false,
        newCredits,
        last_ad_reward_at: new Date().toISOString(),
      };
    });

    if (result.cooldownActive) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      return res.status(429).json({
        ok: false,
        error: `Debes esperar ${result.remainingMinutes} minutos antes de ver otro anuncio.`,
        code: 'TOO_MANY_REQUESTS',
        retryAfter: result.retryAfterSec,
        nextAvailableAt: result.nextAvailableAt,
      });
    }

    LOG.info('credits.reward_ad.success', {
      userId,
      creditsGranted: AD_REWARD_CREDITS,
      newBalance: result.newCredits,
    });

    return res.json({
      ok: true,
      reward: AD_REWARD_CREDITS,
      credits: result.newCredits,
      balance: result.newCredits,
      last_ad_reward_at: result.last_ad_reward_at,
      message: '¡Has recibido 200 créditos por ver el anuncio!',
    });
  } catch (err) {
    LOG.error('credits.reward_ad.error', { userId, error: err.message });
    return res.status(500).json({
      ok: false,
      error: 'Error interno al procesar la recompensa por anuncio.',
      code: 'REWARD_PROCESSING_FAILED',
    });
  }
});

/**
 * GET /api/credits/balance
 * Consulta el saldo actual y el estado del cooldown del usuario.
 */
router.get('/api/credits/balance', requireAuth, async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, error: 'No autenticado', code: 'AUTH_REQUIRED' });
  }

  try {
    if (!sql || !supabaseDisponible()) {
      return res.json({
        ok: true,
        credits: 1000,
        balance: 1000,
        canWatchAd: true,
        cooldownRemainingSec: 0,
      });
    }

    await ensureQuotaSchema();

    const rows = await sql`
      SELECT credits, last_ad_reward_at, last_quota_reset
      FROM users
      WHERE id = ${userId}::uuid
      LIMIT 1
    `;

    const user = rows[0] || { credits: 1000, last_ad_reward_at: null, last_quota_reset: null };
    const lastAd = user.last_ad_reward_at ? new Date(user.last_ad_reward_at).getTime() : 0;
    const now = Date.now();
    const elapsed = now - lastAd;
    const inCooldown = lastAd > 0 && elapsed < AD_COOLDOWN_MS;
    const remainingSec = inCooldown ? Math.ceil((AD_COOLDOWN_MS - elapsed) / 1000) : 0;

    return res.json({
      ok: true,
      credits: Number(user.credits ?? 1000),
      balance: Number(user.credits ?? 1000),
      canWatchAd: !inCooldown,
      cooldownRemainingSec: remainingSec,
      last_ad_reward_at: user.last_ad_reward_at,
      last_quota_reset: user.last_quota_reset,
    });
  } catch (err) {
    LOG.error('credits.balance.error', { userId, error: err.message });
    return res.status(500).json({ ok: false, error: 'Error al consultar saldo de créditos.' });
  }
});

export function mountCreditsRoutes(app) {
  app.use(router);
}

export default router;
