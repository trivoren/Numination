/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · tests/usage-billing.test.js · v1.0
   ───────────────────────────────────────────────────────────────────────────
   Pruebas de Usage-Based Billing y Quota Management:
     1 · consumeQuota deduce 15 para texto y 35 para imagen con SELECT ... FOR UPDATE.
     2 · consumeQuota retorna error 402 (Payment Required) si el saldo es insuficiente.
     3 · Ciclo de facturación: resetea a cuota base (1000) si han pasado > 120 horas.
     4 · Recompensa por anuncios: acredita 200 créditos y aplica cooldown de 60 min (429).
   ═══════════════════════════════════════════════════════════════════════════ */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  mockDatabase,
  restoreDatabase,
  TEST_USER_ID,
  OTHER_USER_ID,
} from './setup.js';

import {
  consumeQuota,
  verifyBillingCycle,
  ACTION_COSTS,
  PLAN_BASE_QUOTA,
  BILLING_CYCLE_MS,
} from '../src/services/limits.js';

describe('Usage-Based Billing · consumeQuota', () => {
  let mockSql;

  afterEach(() => {
    restoreDatabase();
  });

  it('deduce 15 unidades para actionType === text usando SELECT ... FOR UPDATE', async () => {
    let currentBalance = 1000;
    let forUpdateSeen = false;
    let updateSeen = false;

    mockSql = mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, plan, last_quota_reset from users': (text) => {
        if (/for\s+update/i.test(text)) {
          forUpdateSeen = true;
        }
        return [{ id: TEST_USER_ID, credits: currentBalance, plan: 'free', last_quota_reset: new Date() }];
      },
      'update users set credits': (text, params) => {
        updateSeen = true;
        currentBalance = params[0];
        return [{ count: 1 }];
      },
      'update public.profiles': () => [{ count: 1 }],
    });

    const result = await consumeQuota(TEST_USER_ID, 'text');

    assert.equal(result.ok, true);
    assert.equal(result.status, 200);
    assert.equal(result.consumed, 15);
    assert.equal(result.balance, 985);
    assert.equal(forUpdateSeen, true, 'Debe usar SELECT ... FOR UPDATE para evitar condiciones de carrera');
    assert.equal(updateSeen, true, 'Debe ejecutar UPDATE en la base de datos');
  });

  it('deduce 35 unidades para actionType === image', async () => {
    let currentBalance = 500;

    mockSql = mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, plan, last_quota_reset from users': () => [
        { id: TEST_USER_ID, credits: currentBalance, plan: 'free', last_quota_reset: new Date() },
      ],
      'update users set credits': (_text, params) => {
        currentBalance = params[0];
        return [{ count: 1 }];
      },
      'update public.profiles': () => [{ count: 1 }],
    });

    const result = await consumeQuota(TEST_USER_ID, 'image');

    assert.equal(result.ok, true);
    assert.equal(result.status, 200);
    assert.equal(result.consumed, 35);
    assert.equal(result.balance, 465);
  });

  it('retorna error 402 (Payment Required) si el saldo es menor al costo', async () => {
    mockSql = mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, plan, last_quota_reset from users': () => [
        { id: TEST_USER_ID, credits: 10, plan: 'free', last_quota_reset: new Date() },
      ],
    });

    const result = await consumeQuota(TEST_USER_ID, 'text'); // Costo es 15, saldo es 10

    assert.equal(result.ok, false);
    assert.equal(result.status, 402);
    assert.equal(result.code, 'PAYMENT_REQUIRED');
    assert.match(result.message, /cuota se ha agotado|saldo insuficiente/i);
    assert.equal(result.balance, 10);
    assert.equal(result.cost, 15);
  });
});

describe('Usage-Based Billing · Ciclo de Facturación (120 horas)', () => {
  afterEach(() => {
    restoreDatabase();
  });

  it('actualiza credits a la cuota base del plan (1000) si han pasado más de 120 horas', async () => {
    // 6 días en el pasado (> 120 horas)
    const sixDaysAgo = new Date(Date.now() - (6 * 24 * 60 * 60 * 1000));
    let updatedCredits = null;
    let resetDateUpdated = false;

    mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, plan, last_quota_reset from users': () => [
        { id: TEST_USER_ID, credits: 5, plan: 'free', last_quota_reset: sixDaysAgo },
      ],
      'update users set credits': (text, params) => {
        if (/last_quota_reset/i.test(text)) {
          updatedCredits = params[0];
          resetDateUpdated = true;
        }
        return [{ count: 1 }];
      },
      'update public.profiles': () => [{ count: 1 }],
    });

    const cycle = await verifyBillingCycle(TEST_USER_ID, 'free');

    assert.equal(cycle.reset, true);
    assert.equal(cycle.credits, 1000);
    assert.equal(resetDateUpdated, true);
  });

  it('no reinicia los créditos si han pasado menos de 120 horas', async () => {
    // 1 día en el pasado (< 120 horas)
    const yesterday = new Date(Date.now() - (24 * 60 * 60 * 1000));

    mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, plan, last_quota_reset from users': () => [
        { id: TEST_USER_ID, credits: 450, plan: 'free', last_quota_reset: yesterday },
      ],
      'update users': () => {
        assert.fail('No debería hacer update si el ciclo de facturación no ha expirado');
      },
    });

    const cycle = await verifyBillingCycle(TEST_USER_ID, 'free');

    assert.equal(cycle.reset, false);
    assert.equal(cycle.credits, 450);
  });
});

describe('Usage-Based Billing · Recompensas por Anuncios (/api/credits/reward-ad)', () => {
  afterEach(() => {
    restoreDatabase();
  });

  it('acredita 200 créditos al usuario si no hay cooldown', async () => {
    const creditsRouter = (await import('../src/routes/credits.js')).default;

    let balance = 800;
    mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, last_ad_reward_at from users': () => [
        { id: TEST_USER_ID, credits: balance, last_ad_reward_at: null },
      ],
      'update users set credits': (_text, params) => {
        balance = params[0];
        return [{ count: 1 }];
      },
      'update public.profiles': () => [{ count: 1 }],
    });

    // Simular req, res
    let resStatus = 200;
    let resData = null;
    const req = {
      user: { id: TEST_USER_ID },
      headers: {},
    };
    const res = {
      status(s) { resStatus = s; return this; },
      json(d) { resData = d; return this; },
      setHeader() {},
    };

    // Llamar al handler POST /api/credits/reward-ad
    const postRoute = creditsRouter.stack.find(
      (layer) => layer.route && layer.route.path === '/api/credits/reward-ad' && layer.route.methods.post
    );

    assert.ok(postRoute, 'Debe existir la ruta POST /api/credits/reward-ad');

    // Ejecutar handler (último middleware de la ruta)
    const handler = postRoute.route.stack[postRoute.route.stack.length - 1].handle;
    await handler(req, res);

    assert.equal(resStatus, 200);
    assert.equal(resData.ok, true);
    assert.equal(resData.reward, 200);
    assert.equal(resData.credits, 1000);
  });

  it('retorna error 429 (Too Many Requests) si se intenta reclamar antes de 60 minutos', async () => {
    const creditsRouter = (await import('../src/routes/credits.js')).default;

    // Hace 20 minutos (menos de 60 minutos)
    const twentyMinsAgo = new Date(Date.now() - (20 * 60 * 1000));

    mockDatabase({
      'alter table public.profiles': () => [],
      'create table if not exists public.users': () => [],
      'select id, credits, last_ad_reward_at from users': () => [
        { id: TEST_USER_ID, credits: 1000, last_ad_reward_at: twentyMinsAgo },
      ],
      'update users': () => {
        assert.fail('No debe actualizar si está en cooldown');
      },
    });

    let resStatus = null;
    let resData = null;
    let retryAfterHeader = null;

    const req = {
      user: { id: TEST_USER_ID },
      headers: {},
    };
    const res = {
      status(s) { resStatus = s; return this; },
      json(d) { resData = d; return this; },
      setHeader(name, val) {
        if (name.toLowerCase() === 'retry-after') retryAfterHeader = val;
      },
    };

    const postRoute = creditsRouter.stack.find(
      (layer) => layer.route && layer.route.path === '/api/credits/reward-ad' && layer.route.methods.post
    );

    const handler = postRoute.route.stack[postRoute.route.stack.length - 1].handle;
    await handler(req, res);

    assert.equal(resStatus, 429);
    assert.equal(resData.ok, false);
    assert.equal(resData.code, 'TOO_MANY_REQUESTS');
    assert.ok(resData.retryAfter > 0);
    assert.ok(retryAfterHeader !== null);
  });
});
