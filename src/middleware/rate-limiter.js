import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · middleware/rate-limiter.js · v2.0 (Distributed)
   ───────────────────────────────────────────────────────────────────────
   Rate limiter distribuido para Vercel (multi-instancia, serverless).

   ESTRATEGIA:
   1. Upstash Redis + @upstash/ratelimit (producción) → Sliding Window global.
   2. Fallback a Map en memoria (desarrollo / sin Upstash) → no explote en local.

   LÍMITES:
   · IP anónima:    60 peticiones por minuto (Sliding Window)
   · Usuario autenticado: 100 peticiones por minuto (Sliding Window)

   USO EN index.js (global, después de attachUser):

     import { rateLimiter } from './middleware/rate-limiter.js';
     app.use(rateLimiter);   // aplica a TODAS las rutas

   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── 1 · DEPENDENCIAS (lazy load para no romper si no están instaladas) ─── */

let RateLimit = null;
let Redis = null;

try {
  const rlMod = require('@upstash/ratelimit');
  RateLimit = rlMod.Ratelimit || rlMod.default || rlMod;
} catch { /* Upstash no instalado → se usará fallback en memoria */ }

try {
  const redisMod = require('@upstash/redis');
  Redis = redisMod.Redis || redisMod.default || redisMod;
} catch { /* Upstash no instalado → se usará fallback en memoria */ }

/* ─── 2 · CLIENTE UPSTASH (Redis REST) ───────────────────────────────────── */

function buildUpstash() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || !Redis) return null;
  try {
    return new Redis({ url, token });
  } catch {
    return null;
  }
}

const upstash = buildUpstash();
const hasUpstash = Boolean(upstash && RateLimit);

/* ─── 3 · RATELIMIT INSTANCE (Sliding Window) ───────────────────────────── */

let ratelimit = null;

if (hasUpstash) {
  try {
    ratelimit = new RateLimit({
      redis: upstash,
      limiter: RateLimit.slidingWindow(100, '60 s'), // 100 req / 60s por defecto (usuario autenticado)
      ephemeralCache: true, // reduce llamadas a Redis en caliente
      prefix: 'numination:rl',
    });
  } catch {
    ratelimit = null;
  }
}

/* ─── 4 · FALLBACK EN MEMORIA (desarrollo / sin Upstash) ─────────────────── */

/**
 * Ventana deslizante simple en memoria.
 * Clave: ip o userId. Valor: array de timestamps (ms).
 * Se limpian entradas viejas automáticamente.
 */
const MEMORY_WINDOW = new Map(); // key => { timestamps: number[], limit: number }

function nowMs() { return Date.now(); }

function getMemoryLimit(isAuthenticated) {
  return isAuthenticated ? 100 : 60;
}

function memoryCheck(key, isAuthenticated) {
  const limit = getMemoryLimit(isAuthenticated);
  const now = nowMs();
  const entry = MEMORY_WINDOW.get(key) || { timestamps: [], limit };
  const windowStart = now - 60_000; // últimos 60s

  // Mantener solo timestamps dentro de la ventana
  entry.timestamps = entry.timestamps.filter((t) => t > windowStart);

  const remaining = Math.max(0, limit - entry.timestamps.length);
  const allowed = entry.timestamps.length < limit;

  if (allowed) {
    entry.timestamps.push(now);
    MEMORY_WINDOW.set(key, entry);
  }

  const retryAfter = allowed ? 0 : Math.max(1, 60_000 - (now - (entry.timestamps[0] || now)));

  return {
    allowed,
    limit,
    remaining,
    reset: now + (allowed ? 0 : retryAfter),
    retryAfter: Math.ceil(retryAfter / 1000),
  };
}

/* Limpieza periódica del mapa en memoria (evita fuga de memoria) */
setInterval(() => {
  const cutoff = nowMs() - 60_000;
  for (const [key, entry] of MEMORY_WINDOW.entries()) {
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
    if (entry.timestamps.length === 0) MEMORY_WINDOW.delete(key);
  }
}, 60_000).unref?.();

/* ─── 5 · MIDDLEWARE EXPRESS ─────────────────────────────────────────────── */

/**
 * Middleware de rate limiting global.
 *
 * · Si hay Upstash → Sliding Window distribuido en Redis.
 * · Si no hay Upstash → fallback a Map en memoria (solo sirve para una instancia).
 *
 * Headers de respuesta:
 *   X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, Retry-After
 */
export async function rateLimiter(req, res, next) {
  try {
    // Identificador: userId si autenticado, si no IP
    const userId = req.user?.id;
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
      || req.ip
      || req.socket?.remoteAddress
      || 'unknown';
    const key = userId ? `user:${userId}` : `ip:${ip}`;
    const isAuthenticated = Boolean(userId);

    if (hasUpstash && ratelimit) {
      // ─── Upstash (Sliding Window distribuido) ───
      // Ajustamos el límite dinámicamente: 100 si autenticado, 60 si anónimo
      ratelimit.limiter = RateLimit.slidingWindow(
        isAuthenticated ? 100 : 60,
        '60 s'
      );

      const result = await ratelimit.limit(key);

      res.setHeader('X-RateLimit-Limit', String(isAuthenticated ? 100 : 60));
      res.setHeader('X-RateLimit-Remaining', String(result.remaining));
      res.setHeader('X-RateLimit-Reset', String(result.reset));

      if (!result.success) {
        res.setHeader('Retry-After', String(Math.ceil((result.reset - Date.now()) / 1000) || 1));
        return res.status(429).json({
          ok: false,
          error: 'Demasiadas peticiones. Intenta de nuevo en unos segundos.',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: Math.ceil((result.reset - Date.now()) / 1000) || 1,
        });
      }

      req.rateLimit = {
        allowed: true,
        limit: isAuthenticated ? 100 : 60,
        remaining: result.remaining,
        reset: result.reset,
        distributed: true,
      };
      return next();
    }

    // ─── Fallback memoria (una sola instancia) ───
    const r = memoryCheck(key, isAuthenticated);

    res.setHeader('X-RateLimit-Limit', String(r.limit));
    res.setHeader('X-RateLimit-Remaining', String(r.remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(r.reset / 1000)));

    if (!r.allowed) {
      res.setHeader('Retry-After', String(r.retryAfter));
      return res.status(429).json({
        ok: false,
        error: 'Demasiadas peticiones. Intenta de nuevo en unos segundos.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: r.retryAfter,
        distributed: false,
      });
    }

    req.rateLimit = {
      allowed: true,
      limit: r.limit,
      remaining: r.remaining,
      reset: r.reset,
      distributed: false,
    };
    next();
  } catch (err) {
    // Nunca dejamos caer el request por un error del rate limiter
    console.warn('[rate-limiter] error interno:', err.message);
    next();
  }
}

/* ─── 6 · HELPERS ───────────────────────────────────────────────────────── */

/**
 * Indica si el rate limiter está funcionando en modo distribuido (Upstash)
 * o en modo degradado (memoria local).
 */
export function isRateLimitDistributed() {
  return hasUpstash;
}

/**
 * Diagnóstico rápido del rate limiter.
 */
export async function pingRateLimiter() {
  if (hasUpstash && upstash) {
    try {
      const t0 = Date.now();
      await upstash.ping?.();
      return { ok: true, distributed: true, latencyMs: Date.now() - t0 };
    } catch {
      return { ok: false, distributed: true, error: 'redis_ping_failed' };
    }
  }
  return { ok: true, distributed: false, mode: 'memory_fallback' };
}

/* ─── 7 · CONSTANTES Y API PARA TESTS ─────────────────────────────────────── */

/**
 * Valores por defecto del rate limiter (60 peticiones por minuto, ventana de 60s).
 */
const DEFAULTS = Object.freeze({
  limit: 60,
  windowMs: 60_000,
});

/**
 * Ventana deslizante en memoria con límite y ventana personalizables.
 * Reutiliza MEMORY_WINDOW del fallback en memoria.
 */
function memoryCheckWithLimit(key, limit, windowMs) {
  const now = nowMs();
  const entry = MEMORY_WINDOW.get(key) || { timestamps: [], limit };
  const windowStart = now - windowMs;

  entry.timestamps = entry.timestamps.filter((t) => t > windowStart);

  const allowed = entry.timestamps.length < limit;
  if (allowed) {
    entry.timestamps.push(now);
    MEMORY_WINDOW.set(key, entry);
  }

  const remaining = Math.max(0, limit - entry.timestamps.length);
  const retryAfter = allowed ? 0 : Math.max(1, windowMs - (now - (entry.timestamps[0] || now)));

  return {
    allowed,
    limit,
    remaining,
    reset: now + (allowed ? 0 : retryAfter),
    retryAfter: Math.ceil(retryAfter / 1000),
  };
}

/**
 * Crea un middleware de rate limiter con límites personalizados.
 * Cuando useLibrary es false, usa siempre el fallback en memoria (no Upstash).
 *
 * @param {object} options
 * @param {boolean} [options.useLibrary=false]
 * @param {number} [options.limit=60]
 * @param {number} [options.windowMs=60000]
 * @returns {Function} middleware Express (req, res, next)
 */
function createRateLimiter({
  useLibrary = false,
  limit = DEFAULTS.limit,
  windowMs = DEFAULTS.windowMs,
} = {}) {
  return async function rateLimitMiddleware(req, res, next) {
    try {
      const userId = req.user?.id;
      const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
        || req.ip
        || req.socket?.remoteAddress
        || 'unknown';
      const key = userId ? `user:${userId}` : `ip:${ip}`;
      const isAuthenticated = Boolean(userId);

      // Rutas exentas: nunca se limitan (health, status)
      const path = req.path || req.url || '';
      if (path === '/api/health' || path === '/status/health') {
        req.rateLimit = { allowed: true, limit, remaining: limit, reset: 0, distributed: false };
        return next();
      }

      const effectiveLimit = isAuthenticated ? Math.max(limit, 100) : limit;
      const r = memoryCheckWithLimit(key, effectiveLimit, windowMs);

      res.setHeader('X-RateLimit-Limit', String(r.limit));
      res.setHeader('X-RateLimit-Remaining', String(r.remaining));
      res.setHeader('X-RateLimit-Reset', String(Math.ceil(r.reset / 1000)));

      if (!r.allowed) {
        res.setHeader('Retry-After', String(r.retryAfter));
        return res.status(429).json({
          ok: false,
          error: 'Demasiadas peticiones. Intenta de nuevo en unos segundos.',
          code: 'rate_limited',
          limit: r.limit,
          windowMs,
          retryAfter: r.retryAfter,
          distributed: false,
        });
      }

      req.rateLimit = {
        allowed: true,
        limit: r.limit,
        remaining: r.remaining,
        reset: r.reset,
        distributed: false,
      };
      next();
    } catch (err) {
      console.warn('[rate-limiter] error interno:', err.message);
      next();
    }
  };
}

/**
 * Limpia el almacén en memoria del rate limiter (entre pruebas).
 */
function resetRateLimiter() {
  MEMORY_WINDOW.clear();
}

/**
 * Devuelve estadísticas de diagnóstico del rate limiter.
 */
function getRateLimiterStats() {
  return {
    engine: hasUpstash ? 'upstash' : 'memory',
    distributed: hasUpstash,
    defaults: DEFAULTS,
    memoryKeys: MEMORY_WINDOW.size,
  };
}

export { hasUpstash, DEFAULTS, createRateLimiter, resetRateLimiter, getRateLimiterStats };
