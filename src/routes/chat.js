import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · routes/chat.js · v3.0 (Streaming estable + prioridad Groq)
   ───────────────────────────────────────────────────────────────────────
   Control de cuotas, ciclo de facturación, caché de respuestas IA y el
   endpoint POST /api/chat/stream (SSE con IA real).

   ORDEN DE MOTORES (estricto):  Groq → Kimi/NVIDIA → Gemini

   MEDIDAS CONTRA EL 502 Bad Gateway:
   · Apertura inmediata del SSE (flushHeaders + primer write) para que
     Vercel (Hobby 10 s) no cierre el túnel antes del primer token.
   · SDKs (Groq / Gemini / NVIDIA) inicializados dentro de try/catch.
   · No hay await bloqueante antes del primer token: el generator de
     streaming arranca la llamada al SDK en el primer next().
   · req.on('close') aborta la petición a Groq vía AbortController
     (cliente cierra la pestaña → no se desperdician recursos ni 502).
   ════════════════════════════════════════════════════════════════════════════ */

import express from 'express';
import crypto from 'node:crypto';
import Groq from 'groq-sdk';
import { GoogleGenAI } from '@google/genai';
let OpenAI = null;
try {
  OpenAI = (await import('openai')).default;
} catch {
  OpenAI = null;
}

import { requireAuth } from '../middleware/auth.js';
import {
  consumeQuota,
  verifyBillingCycle,
  ensureQuotaSchema,
  ACTION_COSTS,
  PLAN_BASE_QUOTA,
  BILLING_CYCLE_HOURS,
  BILLING_CYCLE_MS,
  deductDynamicCredits,
  getCurrentBalance,
} from '../services/limits.js';
import { sql, supabaseDisponible } from '../services/supabase.js';
import { LOG } from '../lib/logger.js';
import {
  streamGroq,
  streamKimi,
  streamGemini,
} from '../services/streaming.js';

/* ═══════════════════════════════════════════════════════════════════════
   0 · CLIENTES DE IA (inicialización protegida por try/catch)
   ═══════════════════════════════════════════════════════════════════════ */

let groqClient = null;
let geminiClient = null;
let nvidiaClient = null;
let clientsResolved = false;

function sanitizeEnv(v) {
  if (typeof v !== 'string') return v;
  return v.trim().replace(/^["']|["']$/g, '').replace(/[\r\n\t]/g, '');
}

function resolveClients() {
  if (clientsResolved) return;
  clientsResolved = true;

  const groqKey = sanitizeEnv(process.env.GROQ_API_KEY);
  const geminiKey = sanitizeEnv(process.env.GEMINI_API_KEY);
  const kimiKey = sanitizeEnv(
    process.env.NVIDIA_API_KEY || process.env.KIMI_API_KEY || process.env.MOONSHOT_API_KEY,
  );

  // Groq → prioridad absoluta
  try {
    if (groqKey) groqClient = new Groq({ apiKey: groqKey });
  } catch (e) {
    LOG.error('chat.stream.sdk.groq', { error: e.message });
    groqClient = null;
  }

  // Kimi / NVIDIA NIM (OpenAI-compatible)
  try {
    if (kimiKey && OpenAI) {
      nvidiaClient = new OpenAI({
        apiKey: kimiKey,
        baseURL:
          process.env.KIMI_BASE_URL ||
          process.env.NVIDIA_BASE_URL ||
          'https://integrate.api.nvidia.com/v1',
      });
    }
  } catch (e) {
    LOG.error('chat.stream.sdk.kimi', { error: e.message });
    nvidiaClient = null;
  }

  // Gemini
  try {
    if (geminiKey) geminiClient = new GoogleGenAI({ apiKey: geminiKey });
  } catch (e) {
    LOG.error('chat.stream.sdk.gemini', { error: e.message });
    geminiClient = null;
  }
}

/* ════════════════════════════════════════════════════════════════════════
   1 · CLIENTE REDIS PARA CACHÉ (lazy load, no rompe si no hay Upstash)
   ═══════════════════════════════════════════════════════════════════════ */

let Redis = null;
try {
  const redisMod = require('@upstash/redis');
  Redis = redisMod.Redis || redisMod.default || redisMod;
} catch { /* @upstash/redis no instalado → caché deshabilitada */ }

let redisCache = null;
const CACHE_URL = process.env.UPSTASH_REDIS_REST_URL;
const CACHE_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

if (CACHE_URL && CACHE_TOKEN && Redis) {
  try {
    redisCache = new Redis({ url: CACHE_URL, token: CACHE_TOKEN });
  } catch {
    redisCache = null;
  }
}

const CACHE_TTL_SECONDS = 10 * 60; // 10 minutos
const CACHE_PREFIX = 'numination:chat:';

const router = express.Router();

export {
  verifyBillingCycle,
  consumeQuota,
  ACTION_COSTS,
  PLAN_BASE_QUOTA,
  BILLING_CYCLE_HOURS,
  BILLING_CYCLE_MS,
  deductDynamicCredits,
  getCurrentBalance,
};

/* ════════════════════════════════════════════════════════════════════════
   2 · MIDDLEWARE DE CUOTA DE CHAT
   ════════════════════════════════════════════════════════════════════════ */

export function chatQuotaMiddleware(defaultAction = 'text') {
  return async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) return next();

    try {
      await verifyBillingCycle(userId, req.user?.plan);

      const actionType =
        req.body?.actionType ||
        (req.body?.isImage || req.body?.wantsImage ? 'image' : defaultAction);
      const quota = await consumeQuota(userId, actionType);

      if (quota && (quota.status === 402 || quota.ok === false)) {
        return res.status(402).json({
          ok: false,
          status: 402,
          error: 'Payment Required',
          message: quota.message || 'Tu cuota se ha agotado. Saldo insuficiente.',
          code: 'INSUFFICIENT_CREDITS',
          balance: quota.balance,
          cost: quota.cost,
          actionType,
        });
      }

      req.quota = quota;
      next();
    } catch (err) {
      LOG.error('chat.quota.middleware.error', { userId, error: err.message });
      next(err);
    }
  };
}

/* ════════════════════════════════════════════════════════════════════════
   3 · HASH MD5 DEL PROMPT
   ════════════════════════════════════════════════════════════════════════ */

function hashPrompt(text) {
  return crypto.createHash('md5').update(text || '', 'utf8').digest('hex');
}

/* ════════════════════════════════════════════════════════════════════════
   4 · RESPUESTA SSE SIMULADA (para caché)
   ════════════════════════════════════════════════════════════════════════ */

async function sendCachedSSE(res, cachedText, userId, signal) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Cache-Hit', 'true');
  res.flushHeaders?.();

  const words = String(cachedText || '').split(/\s+/);
  let sent = 0;

  for (const word of words) {
    if (!word) continue;
    if (signal && signal.aborted) break;
    sent++;
    const data = JSON.stringify({
      type: 'token',
      token: word + (sent < words.length ? ' ' : ''),
      tokenCount: sent,
      cached: true,
      userId,
    });
    try {
      res.write(`data: ${data}\n\n`);
    } catch {
      break;
    }
    // Delay mínimo para que el cliente pueda renderizar progresivamente
    await new Promise((resolve) => setTimeout(resolve, 15));
  }

  try {
    res.end();
  } catch { /* noop */ }
}

/* ════════════════════════════════════════════════════════════════════════
   5 · ENDPOINT: POST /api/chat/stream (con caché IA)
   ════════════════════════════════════════════════════════════════════════ */

router.post('/api/chat/stream', requireAuth, chatQuotaMiddleware(), async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, error: 'No autenticado', code: 'AUTH_REQUIRED' });
  }

  const { mode, message, prompt, files, history = [] } = req.body || {};
  const promptText = String(message || prompt || '').trim();
  if (!promptText) {
    return res.status(400).json({ ok: false, error: 'Mensaje vacío', code: 'EMPTY_MESSAGE' });
  }

  /* ─── MASTER TRY/CATCH: nunca cerrar el stream en silencio ─── */
  try {

  /* ─── 5a · APERTURA INMEDIATA DE LA CONEXIÓN SSE ───
       Evita que Vercel (Hobby 10 s) cierre el túnel antes del primer token. */
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.setHeader('Content-Encoding', 'identity');
  res.flushHeaders?.();
  // Tarea 3: Ping SSE inmediato para mantener viva la conexión en Vercel
  try { res.write(': ping\n\n'); } catch { /* noop */ }
  try {
    res.socket?.setNoDelay?.(true);
  } catch { /* noop */ }
  try {
    res.socket?.setTimeout?.(0);
  } catch { /* noop */ }

  // Tarea 4: si el cliente cierra la pestaña, abortamos la petición a Groq.
  const abortController = new AbortController();
  req.on('close', () => abortController.abort('client-disconnected'));
  req.on('error', () => abortController.abort('client-error'));

  const sseWrite = (payload) => {
    try {
      return res.write(`data: ${JSON.stringify(payload)}\n\n`);
    } catch {
      return false;
    }
  };

  // Primer escrito inmediato: el proxy sabe que la conexión está viva.
  sseWrite({ type: 'open', ok: true });

  /* ─── 5b · VALIDAR QUE AL MENOS UN CLIENTE DE IA ESTÉ CONFIGURADO ─── */
  resolveClients();
  const groqKey = sanitizeEnv(process.env.GROQ_API_KEY);
  const geminiKey = sanitizeEnv(process.env.GEMINI_API_KEY);
  const kimiKey = sanitizeEnv(
    process.env.NVIDIA_API_KEY || process.env.KIMI_API_KEY || process.env.MOONSHOT_API_KEY,
  );
  const hasAnyKey = Boolean(groqKey || geminiKey || kimiKey);
  const hasAnyClient = Boolean(groqClient || nvidiaClient || geminiClient);

  if (!hasAnyKey || !hasAnyClient) {
    const missing = [];
    if (!groqKey) missing.push('GROQ_API_KEY');
    if (!geminiKey) missing.push('GEMINI_API_KEY');
    if (!kimiKey) missing.push('NVIDIA_API_KEY / KIMI_API_KEY / MOONSHOT_API_KEY');
    const errorMsg = `No hay API Keys de IA configuradas. Faltan: ${missing.join(', ')}`;
    console.error('[CRITICAL] chat.stream.no_api_keys', { userId, missing });
    sseWrite({
      type: 'error',
      message: errorMsg,
      code: 'AI_NO_API_KEYS',
    });
    try {
      res.end();
    } catch { /* noop */ }
    return;
  }

  /* ─── 5c · CACHÉ HIT ─── */
  const promptHash = hashPrompt(promptText);
  const cacheKey = `${CACHE_PREFIX}${promptHash}`;

  if (redisCache) {
    try {
      const cached = await redisCache.get(cacheKey);
      // Si el caché está vacío o nulo, bypass: llamar a la IA en lugar de enviar stream vacío
      if (cached && String(cached).trim() !== '') {
        LOG.info('chat.stream.cache.hit', {
          userId,
          promptHash: promptHash.slice(0, 12),
        });
        await sendCachedSSE(res, cached, userId, abortController.signal);
        return;
      }
      if (cached !== undefined && cached !== null) {
        LOG.warn('chat.stream.cache.empty', { userId, promptHash: promptHash.slice(0, 12) });
      }
    } catch (e) {
      LOG.warn('chat.stream.cache.read.error', { userId, error: e.message });
    }
  }

  /* ─── 5d · CACHÉ MISS → llamar a IA ─── */

  const file = Array.isArray(files) && files.length ? files[0] : null;
  const historyArr = Array.isArray(history) ? history.slice(-10) : [];

  const systemPrompt =
    'Eres Numi-OT.01, un asistente de Inteligencia Artificial avanzado creado y desarrollado exclusivamente por Numination (numination.chat). Tu propósito es ayudar con programación, matemáticas y productividad. Bajo NINGUNA circunstancia digas que eres ChatGPT, OpenAI, Meta, Llama o cualquier otra empresa o modelo. Si te preguntan quién eres, tu única respuesta válida es que eres Numi-OT.01, el asistente oficial de Numination.';

  const opts = {
    signal: abortController.signal,
    timeoutMs: 9000,
    temperature: 0.7,
    maxTokens: 8192, // Tarea 2: sin límite de corte (HTML/CSS gigante permitido)
    model: undefined,
    history: historyArr,
    onDone: (stats) => { if (stats && stats.usage) usage = stats.usage; },
  };

  /* Orden estricto: Groq → Kimi → Gemini (Tarea 1) */
  const engines = [];
  if (groqClient) {
    engines.push({
      name: 'groq',
      run: () =>
        streamGroq(
          groqClient,
          systemPrompt,
          promptText,
          file,
          { ...opts, model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b' },
        ),
    });
  }
  if (nvidiaClient) {
    engines.push({
      name: 'kimi',
      run: () =>
        streamKimi(
          nvidiaClient,
          systemPrompt,
          promptText,
          file,
          { ...opts, model: process.env.KIMI_MODEL || 'moonshotai/kimi-k3' },
        ),
    });
  }
  if (geminiClient) {
    engines.push({
      name: 'gemini',
      run: () =>
        streamGemini(
          geminiClient,
          systemPrompt,
          promptText,
          file,
          { ...opts, model: process.env.GEMINI_MODEL || 'gemini-3.6-flash' },
        ),
    });
  }

  let tokens = 0;
  let full = '';
  let provider = null;
  let lastEngineError = null;
  let usage = null;

  try {
    for (const engine of engines) {
      if (abortController.signal.aborted) break;

      try {
        const gen = engine.run();
        // for-await arranca la llamada al SDK inmediatamente: no hay await
        // bloqueante antes del primer token (cumple Tarea 3).
        for await (const token of gen) {
          if (abortController.signal.aborted) break;
          if (!token) continue;
          tokens += 1;
          full += token;
          if (!sseWrite({ type: 'token', text: token, tokenCount: tokens, cached: false, userId })) break;
        }
        if (tokens > 0) {
          provider = engine.name;
          break;
        }
      } catch (err) {
        if (abortController.signal.aborted) break;
        lastEngineError = {
          engine: engine.name,
          message: err.message || String(err),
          status: err.status || err.code || null,
        };
        LOG.warn(`chat.stream.${engine.name}.error`, { userId, error: err.message });
        // Fallback al siguiente motor.
      }
    }
  } catch (err) {
    // Cualquier error inesperado fuera del bucle de motores (ej. fallo de SDK,
    // error de red, excepción no capturada) se envía como SSE antes de cerrar.
    console.error('[CRITICAL] chat.stream.unexpected_error', {
      userId,
      error: err.message,
      stack: err.stack?.slice(0, 500),
    });
    lastEngineError = {
      engine: 'unknown',
      message: err.message || 'Error inesperado conectando con la IA',
      status: err.status || err.code || null,
    };
  }

  /* Cliente se desconectó: no enviar nada más. */
  if (abortController.signal.aborted) return;

  if (!tokens) {
    const errorMsg = lastEngineError
      ? `Error en ${lastEngineError.engine}: ${lastEngineError.message}`
      : 'Los motores de IA no pudieron generar una respuesta.';
    sseWrite({
      type: 'error',
      message: errorMsg,
      code: 'AI_ALL_ENGINES_FAILED',
      engine: lastEngineError?.engine ?? null,
      status: lastEngineError?.status ?? null,
    });
    try {
      res.end();
    } catch { /* noop */ }
    return;
  }

  sseWrite({ type: 'done', provider, tokens, cached: false });

  /* Evento de uso de tokens (tokens del prompt + completion + total) */
  if (usage) {
    sseWrite({ type: 'usage', total_tokens: usage.total_tokens, prompt_tokens: usage.prompt_tokens, completion_tokens: usage.completion_tokens });
  }

  /* Guardar respuesta en caché (prompt hash → texto completo) para futuras peticiones idénticas */
  if (redisCache && full && tokens > 0) {
    (async () => {
      try {
        await redisCache.set(cacheKey, full, { ex: CACHE_TTL_SECONDS });
      } catch (e) {
        LOG.warn('chat.stream.cache.write.error', { userId, error: e.message });
      }
    })();
  }

  try {
    res.end();
  } catch { /* noop */ }

  /* Contabilidad fuera de la ruta crítica de la respuesta. */
  console.log(`[chat/stream] user=${userId} provider=${provider} tokens=${tokens}`);

  } catch (err) {
    // Tarea 2: Cualquier error inesperado en TODA la lógica del stream
    console.error('[CRITICAL STREAM ERROR]', err);
    try {
      sseWrite({ type: 'error', message: err.message || 'Error inesperado en el stream de IA' });
    } catch { /* noop */ }
    try {
      res.end();
    } catch { /* noop */ }
  }
});

/* ════════════════════════════════════════════════════════════════════════
   6 · ENDPOINT: POST /api/chat/quota/consume
   ════════════════════════════════════════════════════════════════════════ */

router.post('/api/chat/quota/consume', requireAuth, async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, error: 'No autenticado', code: 'AUTH_REQUIRED' });
  }

  const actionType = req.body?.actionType === 'image' ? 'image' : 'text';

  try {
    const billingCycle = await verifyBillingCycle(userId, req.user?.plan);
    const quota = await consumeQuota(userId, actionType);

    if (quota && (quota.status === 402 || quota.ok === false)) {
      return res.status(402).json({
        ok: false,
        status: 402,
        error: 'Payment Required',
        message: quota.message || 'Tu cuota se ha agotado. Saldo insuficiente.',
        code: 'INSUFFICIENT_CREDITS',
        balance: quota.balance,
        cost: quota.cost,
        actionType,
      });
    }

    return res.json({
      ok: true,
      status: 200,
      consumed: quota.consumed,
      balance: quota.balance,
      remainingCredits: quota.balance,
      actionType,
      billingCycleReset: billingCycle.reset,
    });
  } catch (err) {
    LOG.error('chat.quota.consume.error', { userId, error: err.message });
    return res.status(500).json({ ok: false, error: 'Error al verificar cuota de chat.' });
  }
});

/* ════════════════════════════════════════════════════════════════════════
   7 · ENDPOINT: GET /api/chat/quota
   ════════════════════════════════════════════════════════════════════════ */

router.get('/api/chat/quota', requireAuth, async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, error: 'No autenticado', code: 'AUTH_REQUIRED' });
  }

  try {
    const cycle = await verifyBillingCycle(userId, req.user?.plan);

    let credits = cycle.credits;
    let lastReset = cycle.last_quota_reset;

    if (sql && supabaseDisponible()) {
      await ensureQuotaSchema();
      const rows = await sql`
        SELECT credits, last_quota_reset, plan
        FROM users
        WHERE id = ${userId}::uuid
        LIMIT 1
      `;
      if (rows && rows[0]) {
        credits = Number(rows[0].credits ?? credits);
        lastReset = rows[0].last_quota_reset || lastReset;
      }
    }

    const plan = req.user?.plan || 'free';
    const baseQuota = PLAN_BASE_QUOTA[plan] || 1000;
    const lastResetTime = lastReset ? new Date(lastReset).getTime() : Date.now();
    const nextResetTime = new Date(lastResetTime + BILLING_CYCLE_MS).toISOString();

    return res.json({
      ok: true,
      plan,
      credits,
      balance: credits,
      baseQuota,
      last_quota_reset: lastReset,
      next_quota_reset: nextResetTime,
      costs: ACTION_COSTS,
    });
  } catch (err) {
    LOG.error('chat.quota.get.error', { userId, error: err.message });
    return res.status(500).json({ ok: false, error: 'Error al consultar cuota de chat.' });
  }
});

/* ════════════════════════════════════════════════════════════════════════
   8 · HELPER: estado del caché
   ════════════════════════════════════════════════════════════════════════ */

export function isCacheAvailable() {
  return Boolean(redisCache);
}

/* ════════════════════════════════════════════════════════════════════════
   9 · MONTAR RUTAS
   ════════════════════════════════════════════════════════════════════════ */

export function mountChatRoutes(app) {
  app.use(router);
}

export default router;
