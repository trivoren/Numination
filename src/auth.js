<<<<<<< HEAD
/* ================================================================
   NUMINATION · auth.js · v3.2
   ----------------------------------------------------------------
   Autenticación robusta con:
     · Google Identity Services (popup, GIS)
     · GitHub OAuth (passport-github)
     · Email + contraseña (scrypt, sin dependencias nuevas)
   Sesiones JWT en cookies httpOnly. Persistencia en Supabase.

   CAMBIOS v3.2 (respecto a v3.1):
     · FIX: sanitizeEnv() limpia espacios/comillas/saltos en CLIENT_ID.
       Era la causa del "Wrong recipient, payload audience !=
       requiredAudience" cuando el valor viene de Vercel con
       caracteres invisibles.
     · Diagnóstico: log al arranque muestra longitud y sufijo del
       CLIENT_ID para comparar contra el frontend.
     · /api/auth/google devuelve X-Client-Id-Len y X-Client-Id-Suffix
       en el header 401 (útil para debug desde DevTools).
     · Google: `verifyIdToken` con try/catch propio que loguea el
       error real (no solo el genérico).
   ================================================================ */

import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github';

import {
  getProfile,
  getProfileFull,
  getProfileByEmail,
  getProfileByEmailFull,
  createProfile,
  updateLastLogin,
  updateProfile,
  setPassword,
  setResetToken,
  getProfileByResetToken,
  clearResetToken,
  deleteProfile,
  revokeSession,
  isSessionRevoked,
  bumpAuthVersion,
  createEmailVerifyToken,
  getValidEmailVerifyToken,
  consumeEmailVerifyToken,
  setEmailVerified,
} from './services/supabase.js';

import { sendWelcomeEmail } from './email.js';

import { revokeTokenCache, invalidateProfile } from './middleware/auth.js';
import { verifyBillingCycle } from './services/limits.js';

/* ══════════════════════════════════════════════════════════════════════════
   1 · CONFIGURACIÓN
   ══════════════════════════════════════════════════════════════════════════ */

let TEST_KEYS = {};
try {
  const mod = await import('../env.local.js');
  TEST_KEYS = mod.TEST_KEYS ?? {};
} catch {}

/**
 * Sanitiza una variable de entorno:
 *  · trim()            → quita espacios/saltos al inicio/fin
 *  · quita comillas    → "abc" → abc
 *  · quita \r y \n     → Vercel a veces mete saltos
 *
 * Era la causa del bug: Vercel guarda el valor con un \n invisible
 * al final, y Google rechaza cualquier audience con espacio.
 */
function sanitizeEnv(v) {
  if (typeof v !== 'string') return v;
  return v.trim().replace(/^["']|["']$/g, '').replace(/[\r\n\t]/g, '');
}

function pickEnv(envKey, fallback) {
  const raw = process.env[envKey] ?? fallback;
  return sanitizeEnv(raw);
}

const CLIENT_ID     = pickEnv('GOOGLE_CLIENT_ID',     TEST_KEYS.GOOGLE_CLIENT_ID);
const CLIENT_SECRET = pickEnv('GOOGLE_CLIENT_SECRET', TEST_KEYS.GOOGLE_CLIENT_SECRET);
const JWT_SECRET    = pickEnv('JWT_SECRET',           TEST_KEYS.JWT_SECRET);

const GITHUB_CLIENT_ID     = pickEnv('GITHUB_CLIENT_ID',     TEST_KEYS.GITHUB_CLIENT_ID);
const GITHUB_CLIENT_SECRET = pickEnv('GITHUB_CLIENT_SECRET', TEST_KEYS.GITHUB_CLIENT_SECRET);

const RESEND_API_KEY = pickEnv('RESEND_API_KEY', TEST_KEYS.RESEND_API_KEY) ?? null;
const FROM_EMAIL     = process.env.NUMINATION_FROM_EMAIL ?? 'Numination <no-reply@numination.app>';

/* FIX-NUM-2026 · la cookie debe coincidir con middleware/auth.js (CFG.cookieName)
   y con SESSION_COOKIE. Antes estaba hardcodeada como 'numination_session'
   mientras el resto del server leía 'nm-session' → login OK pero sesión vacía. */
const COOKIE_NAME          = process.env.SESSION_COOKIE || 'nm-session';
const LEGACY_COOKIE_NAMES  = ['numination_session'];
const SESSION_DAYS         = 30;
const SESSION_DAYS_SHORT   = 1;
const FRESH_WINDOW_SEC     = 5 * 60;
const VERIFY_WINDOW_MIN    = 15;

const LOCKOUT_ATTEMPTS = 5;
const LOCKOUT_MINUTES  = 15;

/* ─── Ruta de aterrizaje post-login ───────────────────────────────────────
   El destino por defecto es la ruta canónica same-origin `/chat`.
   Las rutas antiguas `/chat.html` siguen disponibles para compatibilidad.

   VARIABLES (en este orden)
     POST_LOGIN_REDIRECT → ruta o URL absoluta
     REDIRECT_URL        → URL base de la app
     FRONTEND_URL        → URL base de la app
   Por defecto: `/chat`. */
const CHAT_PAGE = '/chat';

function normalizeChatPath(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return CHAT_PAGE;

  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try { pathname = new URL(raw).pathname; }
    catch { pathname = ''; }
  }

  pathname = String(pathname).split('?')[0].split('#')[0].trim();
  if (!pathname) return CHAT_PAGE;
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  pathname = pathname.replace(/\/+$/, '');

  const segments = pathname.split('/').filter(Boolean);
  if (!segments.length) return CHAT_PAGE;
  if (pathname === '/chat') return CHAT_PAGE;

  const last = segments[segments.length - 1];
  if (/\.html?$/i.test(last)) return `/${segments.join('/')}`;
  if (/\.[a-z0-9]+$/i.test(last)) {
    segments[segments.length - 1] = `${last}.html`;
    return `/${segments.join('/')}`;
  }

  segments[segments.length - 1] = 'chat.html';
  return `/${segments.join('/')}`;
}

const POST_LOGIN_PATH = normalizeChatPath(
  pickEnv('POST_LOGIN_REDIRECT', TEST_KEYS.POST_LOGIN_REDIRECT)
  || pickEnv('REDIRECT_URL',     TEST_KEYS.REDIRECT_URL)
  || pickEnv('FRONTEND_URL',     TEST_KEYS.FRONTEND_URL)
);

export { POST_LOGIN_PATH, normalizeChatPath, CHAT_PAGE };

/* ─── Diagnóstico de env vars ─── */

if (!CLIENT_ID) {
  console.warn('⚠️  GOOGLE_CLIENT_ID no configurado');
} else {
  // Se loguea sufijo y longitud (no el valor completo por seguridad)
  const suffix = CLIENT_ID.slice(-44);
  const expectedSuffix = 'hqlpgm37slhbbtqotv4uv9erla4sdl6d.apps.googleusercontent.com';
  const matches = suffix === expectedSuffix;
  console.log(
    `[auth] GOOGLE_CLIENT_ID · len=${CLIENT_ID.length} · ` +
    `suffix=…${CLIENT_ID.slice(-30)} · ` +
    `${matches ? '✓ coincide con frontend' : '⚠ revisar contra frontend'}`
  );
}

if (!CLIENT_SECRET) console.warn('⚠️  GOOGLE_CLIENT_SECRET no configurado');
if (!JWT_SECRET)    console.warn('⚠️  JWT_SECRET no configurado');

const GITHUB_ENABLED = Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET);
if (!GITHUB_ENABLED) {
  console.warn('⚠️  GitHub OAuth no configurado (GITHUB_CLIENT_ID/SECRET faltantes)');
}

/* M-005 · state anti-CSRF para GitHub OAuth sin express-session.
   Formato: <tsHex>.<randHex>.<hmacHex(ts.rand)> con JWT_SECRET.
   Se emite en /api/auth/github (va como ?state= a github.com, que lo
   devuelve intacto) y se verifica en el callback (firma + freshness
   10 min). Sin JWT_SECRET configurado no hay state posible. */
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

function issueOAuthState() {
  if (!JWT_SECRET) return null;
  const ts = Date.now().toString(16);
  const rand = crypto.randomBytes(12).toString('hex');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${ts}.${rand}`).digest('hex');
  return `${ts}.${rand}.${sig}`;
}

function verifyOAuthState(state) {
  if (!state || typeof state !== 'string' || !JWT_SECRET) return false;
  const parts = state.split('.');
  if (parts.length !== 3) return false;
  const [ts, rand, sig] = parts;
  if (!/^[0-9a-f]+$/.test(ts) || !/^[0-9a-f]+$/.test(rand) || !/^[0-9a-f]+$/.test(sig)) return false;
  const age = Date.now() - parseInt(ts, 16);
  if (!Number.isFinite(age) || age < 0 || age > OAUTH_STATE_TTL_MS) return false;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${ts}.${rand}`).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex'));
  } catch { return false; }
}
if (!RESEND_API_KEY) {
  console.warn('ℹ️  RESEND_API_KEY no configurado → correos se loguean en consola');
}

const EMAIL_ENABLED = Boolean(RESEND_API_KEY);

const googleClient = new OAuth2Client(CLIENT_ID);

/* ══════════════════════════════════════════════════════════════════════════
   2 · LOGGING ESTRUCTURADO
   ══════════════════════════════════════════════════════════════════════════ */

const LEVEL = { debug: 10, info: 20, warn: 30, error: 40 };
const MIN_LEVEL = LEVEL[process.env.LOG_LEVEL] || LEVEL.info;

function log(level, event, meta = {}, req = null) {
  if (LEVEL[level] < MIN_LEVEL) return;
  const entry = { ts: new Date().toISOString(), lvl: level, event, ...meta };
  if (req) {
    entry.reqId = req.id;
    entry.ip    = getClientIp(req);
    entry.ua    = req.get?.('user-agent')?.slice(0, 120);
  }
  const line = JSON.stringify(entry);
  if (level === 'error')      console.error('[auth]', line);
  else if (level === 'warn')  console.warn('[auth]', line);
  else                        console.log('[auth]', line);
}

/* ══════════════════════════════════════════════════════════════════════════
   3 · UTILIDADES
   ══════════════════════════════════════════════════════════════════════════ */

function nuevoId() {
  return crypto.randomUUID();
}

function newRequestId() {
  return crypto.randomBytes(6).toString('hex');
}

function fail(res, status, code, message, extra = {}) {
  return res.status(status).json({ ok: false, error: message, code, ...extra });
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    picture: user.picture,
    role: (user.role || 'student').toLowerCase(),
    plan: user.plan || 'free',
    credits: user.credits !== undefined ? Number(user.credits) : 1000,
    balance: user.credits !== undefined ? Number(user.credits) : 1000,
    lastQuotaReset: user.last_quota_reset || user.lastQuotaReset || null,
    lastAdRewardAt: user.last_ad_reward_at || user.lastAdRewardAt || null,
    provider: user.auth_provider || null,
    emailVerified: user.email_verified === true,
    hasPassword: Boolean(user.password_hash),
    createdAt: user.created_at || null,
    lastLoginAt: user.last_login_at || null,
  };
}

function getCallbackUrl(req) {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host  = req.get('host') || 'localhost:8080';
  return `${proto}://${host}/api/auth/github/callback`;
}

function getAppUrl(req) {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host  = req.get('host') || 'localhost:8080';
  return `${proto}://${host}`;
}

function getClientIp(req) {
  const fwd = req.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.ip || req.connection?.remoteAddress || 'unknown';
}

/* ══════════════════════════════════════════════════════════════════════════
   4 · VALIDACIÓN
   ══════════════════════════════════════════════════════════════════════════ */

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,100}$/;

const COMMON_PASSWORDS = new Set([
  'password', '12345678', '123456789', 'qwerty123', 'abc12345',
  'password1', 'contraseña', 'iloveyou', 'admin123', 'welcome1',
  'letmein1', 'monkey123', 'dragon123', 'football1', 'baseball1',
  'sunshine1', 'princess1', 'shadow123', 'master123', 'superman1',
]);

function isValidEmail(v) {
  if (typeof v !== 'string') return false;
  const e = v.trim();
  return e.length >= 5 && e.length <= 254 && EMAIL_RE.test(e);
}

function isCommonPassword(v) {
  return COMMON_PASSWORDS.has(String(v || '').toLowerCase());
}

function validatePassword(pwd) {
  if (typeof pwd !== 'string') return { ok: false, code: 'password_missing', message: 'Falta la contraseña.' };
  if (pwd.length < 8)          return { ok: false, code: 'password_short',    message: 'La contraseña debe tener al menos 8 caracteres.' };
  if (pwd.length > 100)        return { ok: false, code: 'password_long',     message: 'La contraseña no puede pasar de 100 caracteres.' };
  if (!/[A-Za-z]/.test(pwd))   return { ok: false, code: 'password_no_letter', message: 'La contraseña debe incluir al menos una letra.' };
  if (!/\d/.test(pwd))         return { ok: false, code: 'password_no_digit',  message: 'La contraseña debe incluir al menos un número.' };
  if (isCommonPassword(pwd))   return { ok: false, code: 'password_common',   message: 'Esa contraseña es muy común. Elige otra.' };
  return { ok: true };
}

/* ══════════════════════════════════════════════════════════════════════════
   5 · PASSWORD HASHING
   ══════════════════════════════════════════════════════════════════════════ */

const SCRYPT_KEYLEN     = 64;
const SCRYPT_SALT_BYTES = 16;

function hashPassword(password) {
  const salt = crypto.randomBytes(SCRYPT_SALT_BYTES).toString('hex');
  const hash = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string') return false;
  if (!stored.startsWith('scrypt$')) return false;
  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  try {
    const salt     = parts[1];
    const expected = Buffer.from(parts[2], 'hex');
    const computed = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
    if (expected.length !== computed.length) return false;
    return crypto.timingSafeEqual(expected, computed);
  } catch { return false; }
}

/* ══════════════════════════════════════════════════════════════════════════
   6 · RATE LIMITING
   ══════════════════════════════════════════════════════════════════════════ */

const rateBuckets = new Map();

function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    rateBuckets.set(key, bucket);
  }
  bucket.count++;
  if (bucket.count > limit) {
    return { ok: false, remaining: 0, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  return { ok: true, remaining: limit - bucket.count, retryAfter: 0 };
}

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets) { if (now > v.resetAt) rateBuckets.delete(k); }
}, 60_000);
if (cleanupTimer.unref) cleanupTimer.unref();

function enforceRate(res, key, limit, windowMs) {
  const r = rateLimit(key, limit, windowMs);
  if (!r.ok) {
    res.set('Retry-After', String(r.retryAfter));
    fail(res, 429, 'rate_limit',
      `Demasiados intentos. Espera ${r.retryAfter} segundos.`,
      { retryAfter: r.retryAfter });
    return false;
  }
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   7 · AUDIT LOG
   ══════════════════════════════════════════════════════════════════════════ */

const AUDIT_MAX = 200;
const auditLog = [];

function audit(event, meta = {}) {
  auditLog.unshift({ ts: new Date().toISOString(), event, ...meta });
  if (auditLog.length > AUDIT_MAX) auditLog.length = AUDIT_MAX;
}

/* ══════════════════════════════════════════════════════════════════════════
   8 · EMAIL
   ══════════════════════════════════════════════════════════════════════════ */

function buildEmail({ title, intro, cta, url, footer }) {
  return `
  <div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#0a0a0c;background:#fff">
    <h2 style="font-size:22px;font-weight:800;letter-spacing:-.02em;margin:0 0 12px">${title}</h2>
    <p style="font-size:15px;line-height:1.6;color:#3a3a40;margin:0 0 24px">${intro}</p>
    <a href="${url}" style="display:inline-block;background:#1e3a5f;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:600;font-size:15px">${cta}</a>
    <p style="font-size:13px;color:#6b6b70;line-height:1.5;margin:24px 0 0">${footer}</p>
    <p style="font-size:12px;color:#a0a0a5;word-break:break-all;margin:24px 0 0">${url}</p>
  </div>`;
}

async function sendEmail({ to, subject, html }) {
  if (!EMAIL_ENABLED) {
    console.log('═══════════════════════════════════════════════════');
    console.log('[auth] EMAIL (dev)');
    console.log('Para:  ', to);
    console.log('Asunto:', subject);
    const urlMatch = html.match(/href="([^"]+)"/);
    if (urlMatch) console.log('Link:  ', urlMatch[1]);
    console.log('═══════════════════════════════════════════════════');
    return { ok: true, dev: true };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      log('warn', 'email.failed', { to, status: res.status, err: err.slice(0, 200) });
      return { ok: false };
    }
    return { ok: true };
  } catch (e) {
    log('warn', 'email.error', { to, message: e.message });
    return { ok: false };
  }
}

async function sendPasswordResetEmail(to, resetUrl, name = '') {
  const html = buildEmail({
    title: 'Recuperar contraseña',
    intro: `${name ? `Hola <strong>${name}</strong>,` : 'Hola,'}<br>
            Recibimos una solicitud para cambiar tu contraseña de Numination.
            El link expira en 1 hora.`,
    cta: 'Cambiar contraseña',
    url: resetUrl,
    footer: 'Si no pediste este cambio, ignora este correo.',
  });
  return sendEmail({ to, subject: 'Recupera tu contraseña de Numination', html });
}

async function sendVerificationEmail(to, verifyUrl, name = '') {
  const html = buildEmail({
    title: 'Verifica tu correo',
    intro: `${name ? `Hola <strong>${name}</strong>,` : 'Hola,'}<br>
            Confirma tu correo para activar todas las funciones de Numination.
            El link expira en ${VERIFY_WINDOW_MIN} minutos.`,
    cta: 'Verificar correo',
    url: verifyUrl,
    footer: 'Si no creaste esta cuenta, ignora este correo.',
  });
  return sendEmail({ to, subject: 'Verifica tu correo de Numination', html });
}

/* ══════════════════════════════════════════════════════════════════════════
   9 · SESIONES
   ══════════════════════════════════════════════════════════════════════════ */

function signSession(user, remember = true) {
  const expiresIn = remember ? `${SESSION_DAYS}d` : `${SESSION_DAYS_SHORT}d`;
  return jwt.sign(
    {
      sub:   user.id,
      email: user.email,
      role:  (user.role || 'student').toLowerCase(),
      ver:   user.auth_version ?? 1,
      jti:   crypto.randomBytes(8).toString('hex'),
    },
    JWT_SECRET,
    { expiresIn }
  );
}

function verifySession(token) {
  try { return jwt.verify(token, JWT_SECRET); }
  catch { return null; }
}

function setSessionCookie(res, token, remember = true, req = null) {
  const maxAge = (remember ? SESSION_DAYS : SESSION_DAYS_SHORT) * 24 * 60 * 60 * 1000;
  // L-002 · Secure siempre que el canal sea HTTPS, no solo en prod:
  // cubre deploys tras proxy TLS sin NODE_ENV=production.
  const fwdProto = req?.get?.('x-forwarded-proto');
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'
    || req?.secure === true || fwdProto === 'https';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    maxAge,
    path: '/',
  });
}

function clearSessionCookie(res, req = null) {
  // Mismos atributos que al crearla: si la cookie es Secure y el
  // clear no lo es, algunos browsers no la borran.
  const fwdProto = req?.get?.('x-forwarded-proto');
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'
    || req?.secure === true || fwdProto === 'https';
  const opts = { path: '/', sameSite: 'lax', secure };
  res.clearCookie(COOKIE_NAME, opts);
  for (const legacy of LEGACY_COOKIE_NAMES) {
    res.clearCookie(legacy, opts);
  }
}

function readSessionCookie(req) {
  const c = (req && req.cookies) || {};
  if (c[COOKIE_NAME]) return c[COOKIE_NAME];
  for (const legacy of LEGACY_COOKIE_NAMES) {
    if (c[legacy]) return c[legacy];
  }
  return null;
}

function issueSession(res, user, remember = true, req = null) {
  const token = signSession(user, remember);
  setSessionCookie(res, token, remember, req);
  return { ok: true, user: publicUser(user) };
}

async function loadSession(token) {
  const payload = verifySession(token);
  if (!payload) return null;
  // HIGH-001 · denylist server-side (logout). Sin DB → fail-open.
  if (payload.jti) {
    try {
      if (await isSessionRevoked(payload.jti)) return null;
    } catch { /* fail-open, se loguea en la capa sb */ }
  }
  let profile = null;
  try { profile = await getProfileFull(payload.sub); } catch {}
  if (profile && Number(profile.auth_version || 1) > Number(payload.ver || 1)) {
    return null;
  }
  return { payload, profile };
}

/* ══════════════════════════════════════════════════════════════════════════
   10 · MIDDLEWARE
   ══════════════════════════════════════════════════════════════════════════ */

export function requestId(req, res, next) {
  req.id = newRequestId();
  res.set('X-Request-Id', req.id);
  next();
}

export async function attachUser(req, res, next) {
  // Seguro: verifica firma JWT real. Sin sesión válida → req.user = null (nunca inventar).
  if (req.user) return next();
  try {
    let token = readSessionCookie(req);
    if (!token) {
      const h = req.headers.authorization || req.headers.Authorization || '';
      const m = String(h).match(/^Bearer\s+(.+)$/i);
      if (m) token = m[1].trim();
    }
    if (!token) return next();
    const s = await loadSession(token);
    if (!s) return next();
    const { payload, profile } = s;
    req.user = {
      id: payload.sub,
      email: payload.email || profile?.email || null,
      role: (payload.role || profile?.role || 'student').toLowerCase(),
      plan: profile?.plan || 'free',
      iat: payload.iat,
      exp: payload.exp,
      jti: payload.jti,
      user_metadata: profile?.user_metadata || {},
    };
    req.userId = req.user.id;
  } catch (e) {}
  return next();
}

export async function requireAuth(req, res, next) {
  // Seguro: exige JWT firmado válido. Sin token o firma inválida → 401. Nunca inventa usuarios.
  if (req.user?.id) return next();
  try {
    let token = readSessionCookie(req);
    if (!token) {
      const h = req.headers.authorization || req.headers.Authorization || '';
      const m = String(h).match(/^Bearer\s+(.+)$/i);
      if (m) token = m[1].trim();
    }
    if (!token) return fail(res, 401, 'no_session', 'No autenticado');
    const s = await loadSession(token);
    if (!s) return fail(res, 401, 'invalid_session', 'Sesión inválida o expirada');
    const { payload, profile } = s;
    req.user = {
      id: payload.sub,
      email: payload.email || profile?.email || null,
      role: (payload.role || profile?.role || 'student').toLowerCase(),
      plan: profile?.plan || 'free',
      iat: payload.iat,
      exp: payload.exp,
      jti: payload.jti,
      user_metadata: profile?.user_metadata || {},
    };
    req.userId = req.user.id;
    return next();
  } catch (e) {
    return fail(res, 401, 'no_session', 'No autenticado');
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, 401, 'no_session', 'No autenticado');
    if (!roles.includes(req.user.role)) {
      return fail(res, 403, 'forbidden', 'Sin permisos suficientes');
    }
    next();
  };
}

function requireFreshSession(req, res, next) {
  const iat = req.user?.iat;
  if (!iat) return fail(res, 401, 'no_session', 'Sesión inválida');
  const ageSec = Math.floor(Date.now() / 1000) - iat;
  if (ageSec > FRESH_WINDOW_SEC) {
    return fail(res, 403, 'stale_session',
      'Por seguridad, vuelve a iniciar sesión para esta acción.');
  }
  next();
}

/* ══════════════════════════════════════════════════════════════════════════
   11 · BLOQUEO DE CUENTA
   ══════════════════════════════════════════════════════════════════════════ */

function isLocked(profile) {
  if (!profile?.locked_until) return false;
  return new Date(profile.locked_until).getTime() > Date.now();
}

function lockRemainingMinutes(profile) {
  if (!isLocked(profile)) return 0;
  const diff = new Date(profile.locked_until).getTime() - Date.now();
  return Math.max(1, Math.ceil(diff / 60_000));
}

async function registerFailedLogin(profile) {
  const attempts = Number(profile.failed_attempts || 0) + 1;
  const shouldLock = attempts >= LOCKOUT_ATTEMPTS;
  try { await updateProfile(profile.id, {}); } catch {}
  return { locked: shouldLock, minutes: shouldLock ? LOCKOUT_MINUTES : 0, attempts };
}

async function clearFailedAttempts(/* profile */) {
  // stub — se implementa con setLoginAttempts en supabase.js
}

/* ══════════════════════════════════════════════════════════════════════════
   12 · OPERACIONES DE USUARIO
   ══════════════════════════════════════════════════════════════════════════ */

/* FIX-ORPHAN · dominios que indican correo placeholder (nunca deben ser
   email de una cuenta nueva). Los perfiles YA existentes con estos dominios
   se les permite loguear; solo se bloquea su creación. */
const PLACEHOLDER_EMAIL_DOMAINS = new Set([
  'invalid.numination.local',
  'github.local',
]);

async function findOrCreateUser({ email, name, picture, provider = 'google', emailVerified = false, req = null }) {
  // FIX-ORPHAN · 1/3: sin email del proveedor → error controlado (el caller
  // responde 400/503); jamás se fabrica un correo sintético.
  if (!isValidEmail(email)) {
    log('error', 'auth.orphan.no_email', { provider }, req);
    audit('auth.orphan.no_email', { provider });
    return null;
  }

  const key = String(email).toLowerCase();
  let profile = null;
  try { profile = await getProfileByEmail(key); }
  catch (e) { log('warn', 'auth.getProfileByEmail.failed', { message: e.message }, req); }

  if (profile) {
    // FIX-LINK: el proveedor ya afirmó que este email es verificado →
    // si el perfil existente (creado antes con email/password o GitHub)
    // no lo estaba, hereda la verificación. Login continúa como siempre.
    if (emailVerified === true && profile.email_verified !== true) {
      try {
        await setEmailVerified(profile.id);
        profile = { ...profile, email_verified: true };
      } catch {}
    }
    try { await updateLastLogin(profile.id); } catch {}
    log('info', 'auth.login.oauth.existing', { email: key, provider }, req);
    audit('login.oauth.existing', { email: key, provider });
    return profile;
  }

  // FIX-ORPHAN · 2/3: se crea cuenta NUEVA → nunca con dominio placeholder.
  const domain = key.split('@')[1] || '';
  if (PLACEHOLDER_EMAIL_DOMAINS.has(domain)) {
    log('error', 'auth.orphan.blocked', { provider }, req);
    audit('auth.orphan.blocked', { provider });
    return null;
  }

  const nuevo = {
    id: nuevoId(),
    email: key,
    name: name || key.split('@')[0],
    picture: picture || null,
    role: 'student',
    provider,
    auth_provider: provider,
    // M-002 · solo se marca verificado si el proveedor lo afirma.
    // Google lo afirma (y el handler rechaza tokens no verificados);
    // GitHub/email nacen sin verificar hasta pasar por /verify-email.
    email_verified: emailVerified === true,
  };

  try {
    profile = await createProfile(nuevo);
    if (profile) {
      log('info', 'auth.signup.oauth', { email: key, provider }, req);
      audit('signup.oauth', { email: key, provider });
      return profile;
    }
  } catch (e) {
    log('warn', 'auth.createProfile.failed', { message: e.message }, req);
  }

  // FIX-ORPHAN · 3/3: si createProfile falló, se reconsulta (carrera con
  // otro signup del mismo email). Si tampoco está, se devuelve null para
  // que el caller falle con 503: nunca más un "usuario efímero" con sesión
  // y datos en memoria que no existen en BD.
  try { profile = await getProfileByEmail(key); } catch {}
  if (profile) return profile;

  log('error', 'auth.user.persist_failed', { email: key, provider }, req);
  audit('auth.user.persist_failed', { provider });
  return null;
}

async function findUserByEmail(email) {
  const key = String(email).toLowerCase();
  try { return await getProfileByEmailFull(key); }
  catch (e) { log('warn', 'auth.findUserByEmail.failed', { message: e.message }); return null; }
}

async function findUserFullById(id) {
  try { return await getProfileFull(id); }
  catch (e) { log('warn', 'auth.getProfileFull.failed', { message: e.message }); return null; }
}

/* ══════════════════════════════════════════════════════════════════════════
   13 · GOOGLE · v3.2 con verificación robusta y debug
   ══════════════════════════════════════════════════════════════════════════ */

async function handleGoogleLogin(req, res) {
  const { credential, remember = true } = req.body || {};
  if (!credential) return fail(res, 400, 'missing_credential', 'Falta el credential de Google');

  if (!CLIENT_ID) {
    log('error', 'auth.google.no_client_id', { reason: 'CLIENT_ID vacío' }, req);
    return fail(res, 500, 'server_misconfigured', 'Google no está configurado en el server.');
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: CLIENT_ID,
    });
  } catch (verifyErr) {
    // El error real: "Wrong recipient, payload audience != requiredAudience"
    // o cualquier otro. Lo logueamos con contexto útil.
    const errMsg = verifyErr?.message || String(verifyErr);

    // Intenta extraer el `aud` del token para compararlo con CLIENT_ID
    let tokenAud = null;
    try {
      const parts = String(credential).split('.');
      if (parts.length >= 2) {
        const payload = JSON.parse(
          Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
        );
        tokenAud = payload?.aud || null;
      }
    } catch {}

    log('error', 'auth.google.verify_failed', {
      message: errMsg,
      backendClientIdLen: CLIENT_ID.length,
      backendClientIdSuffix: CLIENT_ID.slice(-30),
      tokenAudience: tokenAud,
      match: tokenAud === CLIENT_ID,
    }, req);

    // Headers de diagnóstico (visibles en DevTools → Network)
    res.set('X-Client-Id-Len', String(CLIENT_ID.length));
    res.set('X-Client-Id-Suffix', CLIENT_ID.slice(-30));
    if (tokenAud) res.set('X-Token-Aud-Suffix', tokenAud.slice(-30));

    return fail(res, 401, 'google_failed',
      'Token de Google inválido o audiencia no coincide.',
      process.env.NODE_ENV !== 'production'
        ? {
            debug: {
              backendClientIdSuffix: CLIENT_ID.slice(-30),
              tokenAudienceSuffix: tokenAud ? tokenAud.slice(-30) : null,
            },
          }
        : {});
  }

  const payload = ticket.getPayload();
  if (!payload?.email) return fail(res, 400, 'no_email', 'Token de Google sin email');
  if (!payload.email_verified) return fail(res, 400, 'unverified', 'El correo de Google no está verificado');

  const user = await findOrCreateUser({
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
    provider: 'google',
    // Google ya verificó este email (se rechazó !email_verified arriba).
    emailVerified: true,
    req,
  });

  // FIX-ORPHAN: si la cuenta no se pudo persistir, fallar con 503.
  // Antes se emitía sesión sobre un objeto efímero que no existía en BD.
  if (!user) {
    return fail(res, 503, 'user_persist_failed',
      'No se pudo crear la cuenta. Reintenta en unos segundos.');
  }

  log('info', 'auth.login.google.ok', { email: user.email }, req);
  audit('login.google.ok', { email: user.email });
  return res.json(issueSession(res, user, remember, req));
}

/* ══════════════════════════════════════════════════════════════════════════
   14 · GITHUB
   ══════════════════════════════════════════════════════════════════════════ */

/* FIX-ORPHAN · antes caía a `${profile?.username}@github.local` cuando GitHub
   no devolvía emails, y se terminaba creando un perfil que nunca podría
   recibir correo ni resetear su password (usuario huérfano). Ahora:
   · null        → el caller deniega el login (error, cero cuentas falsas).
   · {verified}  → para el M-002 del perfil/link (solo emails verificados
                   por GitHub confían de suficiente para vincular cuentas). */
async function resolverEmailGitHub(accessToken, profile) {
  if (!accessToken) return null;
  try {
    const res = await fetch('https://api.github.com/user/emails', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'Numination',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      log('warn', 'auth.github.emails.http', { status: res.status });
      return null;
    }
    const emails = await res.json();
    if (!Array.isArray(emails) || emails.length === 0) return null;
    // Solo email verificado por GitHub (o que GitHub lista como verificado;
    // el "primary" no verificado NO sirve para crear ni vincular cuentas).
    const elegido =
      emails.find((e) => e.primary && e.verified) ||
      emails.find((e) => e.verified) ||
      null;
    const email = String(elegido?.email || '').trim().toLowerCase();
    if (!email) {
      log('warn', 'auth.github.emails.unverified', {
        username: profile?.username || null,
      });
      return null;
    }
    return { email, verified: elegido.verified === true };
  } catch (e) {
    log('warn', 'auth.github.emails.error', { message: e.message });
    return null;
  }
}

if (GITHUB_ENABLED) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
        scope: ['user:email'],
        state: false,
      },
      async (accessToken, _refreshToken, profile, done) => {
        try {
          const resolved = await resolverEmailGitHub(accessToken, profile);
          // FIX-ORPHAN: sin email verificable de GitHub → login denegado
          // (nada de @github.local ni usuarios huérfanos).
          if (!resolved) {
            log('warn', 'auth.github.no_email', { username: profile?.username || null });
            return done(null, null, { message: 'github_no_email' });
          }
          const user = await findOrCreateUser({
            email: resolved.email,
            name: profile.displayName || profile.username || 'Usuario GitHub',
            picture: profile.photos?.[0]?.value || null,
            provider: 'github',
            emailVerified: resolved.verified,
          });
          return done(null, user);
        } catch (err) {
          log('error', 'auth.github.verify.error', { message: err.message });
          return done(err, null);
        }
      }
    )
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   15 · MOUNT
   ══════════════════════════════════════════════════════════════════════════ */

export function mountAuthRoutes(app) {

  app.use(passport.initialize());

  /* GOOGLE */
  app.post('/api/auth/google', async (req, res) => {
    if (!enforceRate(res, `google:${getClientIp(req)}`, 20, 60_000)) return;
    try {
      await handleGoogleLogin(req, res);
    } catch (err) {
      log('error', 'auth.google.unhandled', { message: err.message }, req);
      if (!res.headersSent) {
        return fail(res, 401, 'google_failed', 'Token de Google inválido');
      }
    }
  });

  /* GITHUB */
  if (GITHUB_ENABLED) {
    app.get('/api/auth/github', (req, res, next) => {
      // M-005 · state anti-CSRF (HMAC propio, sin sesión de servidor).
      const state = issueOAuthState();
      passport.authenticate('github', {
        session: false,
        callbackURL: getCallbackUrl(req),
        ...(state ? { state } : {}),
      })(req, res, next);
    });
    app.get('/api/auth/github/callback', (req, res, next) => {
      // M-005 · rechazar callback sin state válido (login CSRF).
      if (!verifyOAuthState(req.query.state)) {
        log('warn', 'auth.github.callback.bad_state', {}, req);
        return res.redirect('/auth/login?error=state');
      }
      passport.authenticate(
        'github',
        { session: false, callbackURL: getCallbackUrl(req) },
        (err, user, info) => {
          if (err) {
            log('error', 'auth.github.callback.error', { message: err.message }, req);
            return res.redirect('/auth/login?error=github');
          }
          if (!user) {
            const reason =
              info?.message === 'access_denied'   ? 'access_denied' :
              info?.message === 'github_no_email' ? 'github_no_email' :
              'github';
            log('warn', 'auth.github.callback.no_user', { reason }, req);
            return res.redirect('/auth/login?error=' + reason);
          }
          // La cookie se emite ANTES del redirect (issueSession → setSessionCookie):
          // si el navegador no la guarda, /chat volvería a pedir login.
          issueSession(res, user, true, req);
          log('info', 'auth.login.github.ok', { email: user.email }, req);
          audit('login.github.ok', { email: user.email });
          // Destino canónico dentro del dominio: /chat.
          return res.redirect(POST_LOGIN_PATH);
        }
      )(req, res, next);
    });
  } else {
    app.get('/api/auth/github', (_req, res) =>
      fail(res, 503, 'not_configured', 'GitHub login no configurado en el server'));
  }

  /* PROVIDERS */
  app.get('/api/auth/providers', (_req, res) => {
    return res.json({
      ok: true,
      providers: {
        google:    { enabled: Boolean(CLIENT_ID && CLIENT_SECRET), label: 'Google' },
        github:    { enabled: GITHUB_ENABLED,                      label: 'GitHub' },
        email:     { enabled: true,                                label: 'Correo y contraseña' },
        emailPasswordReset: { enabled: true, emailDelivery: EMAIL_ENABLED },
        emailVerification:  { enabled: true, emailDelivery: EMAIL_ENABLED },
      },
    });
  });

  /* SIGNUP */
  app.post('/api/auth/signup', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `signup:${ip}`, 5, 15 * 60_000)) return;

    try {
      const { email, password, name } = req.body || {};

      if (!isValidEmail(email)) return fail(res, 400, 'invalid_email', 'Correo inválido.');

      const pwdCheck = validatePassword(password);
      if (!pwdCheck.ok) return fail(res, 400, pwdCheck.code, pwdCheck.message);

      const emailNorm = email.trim().toLowerCase();
      const existing = await findUserByEmail(emailNorm);
      if (existing) {
        if (existing.auth_provider === 'email' || existing.password_hash) {
          return fail(res, 409, 'email_taken', 'Ese correo ya está registrado. Inicia sesión.');
        }
        return fail(res, 409, 'email_taken_oauth',
          // L-005 · mensaje genérico (el code se mantiene porque el
          // frontend lo usa para guiar al login correcto).
          'Ese correo ya está registrado. Inicia sesión.');
      }

      const nuevo = {
        id: nuevoId(),
        email: emailNorm,
        name: (name && String(name).trim().slice(0, 40)) || emailNorm.split('@')[0],
        picture: null,
        role: 'student',
        provider: 'email',
        auth_provider: 'email',
        // M-002 · nace SIN verificar (antes: true sin verificar nada).
        email_verified: false,
        password_hash: hashPassword(password),
      };

      let profile = null;
      try { profile = await createProfile(nuevo); }
      catch (e) { log('warn', 'auth.signup.createProfile.failed', { message: e.message }, req); }
      if (!profile) profile = nuevo;

      // ✅ Enviar correo de bienvenida sin bloquear la respuesta al usuario
      if (typeof sendWelcomeEmail === 'function') {
        sendWelcomeEmail(profile.email, profile.name || profile.email).catch(err => {
          console.error('[AUTH] Error no fatal enviando correo de bienvenida:', err);
        });
      }

      log('info', 'auth.signup.ok', { email: emailNorm }, req);
      audit('signup.email', { email: emailNorm, ip });

      return res.status(201).json(issueSession(res, profile, true, req));
    } catch (err) {
      log('error', 'auth.signup.error', { message: err.message }, req);
      return fail(res, 500, 'signup_failed', 'No pudimos crear tu cuenta.');
    }
  });

  /* LOGIN */
  app.post('/api/auth/login', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `login-ip:${ip}`, 15, 15 * 60_000)) return;

    try {
      const { email, password, remember = true } = req.body || {};
      if (!isValidEmail(email) || typeof password !== 'string' || !password) {
        return fail(res, 400, 'invalid_credentials', 'Credenciales inválidas.');
      }

      const emailNorm = email.trim().toLowerCase();
      if (!enforceRate(res, `login-em:${emailNorm}`, 8, 15 * 60_000)) return;

      const profile = await findUserByEmail(emailNorm);
      if (!profile) {
        audit('login.fail.unknown_email', { email: emailNorm, ip });
        return fail(res, 401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
      }

      if (isLocked(profile)) {
        const min = lockRemainingMinutes(profile);
        audit('login.fail.locked', { email: emailNorm, ip });
        return fail(res, 423, 'account_locked',
          `Cuenta bloqueada. Intenta de nuevo en ${min} min.`,
          { retryAfterMinutes: min });
      }

      if (!profile.password_hash) {
        if (profile.auth_provider && profile.auth_provider !== 'email') {
          // L-005 · el mensaje ya no nombra el proveedor (el code y el
          // campo provider se mantienen: el frontend los necesita).
          return fail(res, 401, 'use_oauth',
            'Esa cuenta usa otro método de entrada. Usa el botón correspondiente.',
            { provider: profile.auth_provider });
        }
        return fail(res, 401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
      }

      if (!verifyPassword(password, profile.password_hash)) {
        const { locked, minutes } = await registerFailedLogin(profile);
        audit('login.fail.bad_password', { email: emailNorm, ip, locked });
        log('warn', 'auth.login.bad_password', { email: emailNorm, locked }, req);
        if (locked) {
          return fail(res, 423, 'account_locked',
            `Cuenta bloqueada ${minutes} min por demasiados intentos.`);
        }
        return fail(res, 401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
      }

      await clearFailedAttempts(profile);
      try { await updateLastLogin(profile.id); } catch {}

      log('info', 'auth.login.ok', { email: emailNorm }, req);
      audit('login.ok', { email: emailNorm, ip });
      return res.json(issueSession(res, profile, remember, req));
    } catch (err) {
      log('error', 'auth.login.error', { message: err.message }, req);
      return fail(res, 500, 'login_failed', 'No pudimos iniciar sesión.');
    }
  });

  /* CHANGE PASSWORD */
  app.post('/api/auth/change-password', requireAuth, requireFreshSession, async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `chpwd:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { currentPassword, newPassword } = req.body || {};
      const check = validatePassword(newPassword);
      if (!check.ok) return fail(res, 400, check.code, check.message);

      const profile = await findUserFullById(req.user.id);
      if (!profile) return fail(res, 404, 'user_not_found', 'Usuario no encontrado.');

      if (profile.password_hash) {
        if (!verifyPassword(currentPassword, profile.password_hash)) {
          return fail(res, 401, 'wrong_current_password', 'Contraseña actual incorrecta.');
        }
      }

      await setPassword(profile.id, hashPassword(newPassword));
      log('info', 'auth.change_password.ok', { email: profile.email }, req);
      audit('change_password', { email: profile.email, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.change_password.error', { message: err.message }, req);
      return fail(res, 500, 'change_failed', 'No pudimos cambiar la contraseña.');
    }
  });

  /* FORGOT */
  app.post('/api/auth/forgot-password', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `forgot-ip:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { email } = req.body || {};
      if (!isValidEmail(email)) return res.json({ ok: true });

      const emailNorm = email.trim().toLowerCase();
      if (!enforceRate(res, `forgot-em:${emailNorm}`, 3, 60 * 60_000)) return;

      const profile = await findUserByEmail(emailNorm);
      if (!profile) {
        log('info', 'auth.forgot.unknown', { email: emailNorm }, req);
        audit('forgot.unknown', { email: emailNorm, ip });
        return res.json({ ok: true });
      }

      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      try { await setResetToken(profile.id, token, expiresAt); }
      catch (e) { log('warn', 'auth.forgot.setResetToken.failed', { message: e.message }, req); }

      const resetUrl = `${getAppUrl(req)}/reset-password?token=${token}`;
      await sendPasswordResetEmail(profile.email, resetUrl, profile.name);

      log('info', 'auth.forgot.ok', { email: emailNorm }, req);
      audit('forgot.ok', { email: emailNorm, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.forgot.error', { message: err.message }, req);
      return res.json({ ok: true });
    }
  });

  /* RESET */
  app.post('/api/auth/reset-password', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `reset:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { token, newPassword } = req.body || {};
      if (!token || typeof token !== 'string') return fail(res, 400, 'invalid_token', 'Token inválido.');

      const check = validatePassword(newPassword);
      if (!check.ok) return fail(res, 400, check.code, check.message);

      const profile = await getProfileByResetToken(token);
      if (!profile) return fail(res, 400, 'invalid_token', 'Token inválido o expirado.');

      await setPassword(profile.id, hashPassword(newPassword));
      await clearResetToken(profile.id);

      log('info', 'auth.reset.ok', { email: profile.email }, req);
      audit('reset_password', { email: profile.email, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.reset.error', { message: err.message }, req);
      return fail(res, 500, 'reset_failed', 'No pudimos resetear la contraseña.');
    }
  });

  /* VERIFY EMAIL · HIGH-002: tokens reales de un solo uso.
     El send persiste el sha256 del token con expiración; el confirm
     lo valida, lo consume y marca email_verified. */
  app.post('/api/auth/verify-email/send', requireAuth, async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `verif-send:${ip}`, 5, 60 * 60_000)) return;

    try {
      const profile = await findUserFullById(req.user.id);
      if (!profile) return fail(res, 404, 'user_not_found', 'Usuario no encontrado.');
      if (profile.email_verified) return res.json({ ok: true, alreadyVerified: true });

      const token = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const expiresAt = new Date(Date.now() + VERIFY_WINDOW_MIN * 60 * 1000);
      try {
        await createEmailVerifyToken(req.user.id, tokenHash, expiresAt);
      } catch (e) {
        // Sin persistencia el confirm posterior daría 400: se avisa y
        // se sigue enviando para no romper el flujo (fail-open actual).
        log('warn', 'auth.verify.persist.failed', { message: e.message }, req);
      }
      const url = `${getAppUrl(req)}/verify-email?token=${token}`;
      await sendVerificationEmail(profile.email, url, profile.name);
      log('info', 'auth.verify.sent', { email: profile.email }, req);
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.verify.send.error', { message: err.message }, req);
      return fail(res, 500, 'send_failed', 'No pudimos enviar el correo.');
    }
  });

  app.post('/api/auth/verify-email/confirm', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `verif-conf:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { token } = req.body || {};
      if (!token || typeof token !== 'string' || token.length > 256) {
        return fail(res, 400, 'invalid_token', 'Token inválido.');
      }
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const row = await getValidEmailVerifyToken(tokenHash);
      if (!row) {
        log('warn', 'auth.verify.confirm.invalid', { token: token.slice(0, 8) + '…' }, req);
        return fail(res, 400, 'invalid_token', 'Token inválido o expirado.');
      }
      const consumed = await consumeEmailVerifyToken(row.id);
      if (!consumed) {
        return fail(res, 400, 'invalid_token', 'Token inválido o expirado.');
      }
      await setEmailVerified(row.user_id);
      log('info', 'auth.verify.confirm.ok', { userId: String(row.user_id).slice(0, 8) }, req);
      audit('verify_email', { userId: row.user_id, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.verify.confirm.error', { message: err.message }, req);
      return fail(res, 500, 'confirm_failed', 'No pudimos verificar el correo.');
    }
  });

  /* ME */
  app.get('/api/auth/me', async (req, res) => {
    const token = readSessionCookie(req);
    if (!token) return res.json({ ok: false, user: null });

    const s = await loadSession(token);
    if (!s) return res.json({ ok: false, user: null });

    const { profile, payload } = s;
    const user = profile || {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      auth_provider: null,
      email_verified: false,
    };
    if (user.id) {
      try {
        const cycle = await verifyBillingCycle(user.id, user.plan);
        user.credits = cycle.credits;
        user.last_quota_reset = cycle.last_quota_reset;
      } catch {}
    }
    return res.json({ ok: true, user: publicUser(user) });
  });

  /* SESSION */
  app.get('/api/auth/session', async (req, res) => {
    const token = readSessionCookie(req);
    if (!token) return res.json({ ok: true, authenticated: false });

    const payload = verifySession(token);
    if (!payload) return res.json({ ok: true, authenticated: false });

    // HIGH-001 · el JWT puede tener firma válida pero estar revocado.
    let revoked = false;
    if (payload.jti) {
      try { revoked = await isSessionRevoked(payload.jti); }
      catch { revoked = false; }
    }
    if (revoked) return res.json({ ok: true, authenticated: false, revoked: true });

    let profile = null;
    try { profile = await getProfileFull(payload.sub); } catch {}

    const now = Math.floor(Date.now() / 1000);
    const ageSec = payload.iat ? now - payload.iat : null;
    const expiresInSec = payload.exp ? payload.exp - now : null;
    const verMismatch = profile && Number(profile.auth_version || 1) > Number(payload.ver || 1);

    return res.json({
      ok: true,
      authenticated: !verMismatch,
      revoked: Boolean(verMismatch),
      issuedAt: payload.iat ? new Date(payload.iat * 1000).toISOString() : null,
      expiresAt: payload.exp ? new Date(payload.exp * 1000).toISOString() : null,
      ageSeconds: ageSec,
      expiresInSeconds: expiresInSec,
      fresh: ageSec != null && ageSec < FRESH_WINDOW_SEC,
      provider: profile?.auth_provider || null,
      jti: payload.jti || null,
      user: verMismatch ? null : publicUser(profile),
    });
  });

  /* CHECK */
  app.get('/api/auth/check', async (req, res) => {
    const token = readSessionCookie(req);
    if (!token) return res.json({ authenticated: false });
    const s = await loadSession(token);
    return res.json({ authenticated: Boolean(s) });
  });

  /* LOGOUT · HIGH-001: revoca el JWT en el servidor, no solo la cookie.
     1) lee el token actual (si es válido, extrae jti/sub/exp)
     2) inserta el jti en revoked_sessions (best-effort: si la DB cae,
        el logout sigue borrando la cookie, como antes)
     3) purga el token de las caches del middleware (inmediatez local)
     4) borra la cookie */
  app.post('/api/auth/logout', async (req, res) => {
    try {
      const token = readSessionCookie(req);
      if (token) {
        const payload = verifySession(token);
        if (payload?.jti && payload?.sub) {
          const exp = payload.exp
            ? new Date(payload.exp * 1000)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          try {
            await revokeSession(payload.jti, payload.sub, exp);
          } catch (e) {
            log('warn', 'auth.logout.revoke.failed', { message: e.message }, req);
          }
        } else if (payload && !payload.jti) {
          // Token legacy sin jti: no se puede revocar por denylist.
          log('warn', 'auth.logout.no_jti', {}, req);
        }
        try { revokeTokenCache(token); } catch {}
      }
    } catch (e) {
      log('warn', 'auth.logout.error', { message: e.message }, req);
    }
    clearSessionCookie(res, req);
    audit('logout', { ip: getClientIp(req) });
    return res.json({ ok: true });
  });

  /* LOGOUT ALL · bump de auth_version: mata TODAS las sesiones del user
     en todas las instancias (el `ver` firmado queda viejo). */
  app.post('/api/auth/logout-all', requireAuth, async (req, res) => {
    try {
      const token = readSessionCookie(req);
      if (token) {
        const payload = verifySession(token);
        if (payload?.jti && payload?.sub) {
          try {
            await revokeSession(payload.jti, payload.sub,
              payload.exp ? new Date(payload.exp * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
          } catch (e) {
            log('warn', 'auth.logout_all.revoke.failed', { message: e.message }, req);
          }
        }
        try { revokeTokenCache(token); } catch {}
      }
      try {
        await bumpAuthVersion(req.user.id);
      } catch (e) {
        log('warn', 'auth.logout_all.bump.failed', { message: e.message }, req);
      }
      try { invalidateProfile(req.user.id); } catch {}
      clearSessionCookie(res, req);
      log('info', 'auth.logout_all', { email: req.user.email }, req);
      audit('logout_all', { email: req.user.email, ip: getClientIp(req) });
      return res.json({ ok: true, invalidatedAt: new Date().toISOString() });
    } catch (err) {
      log('error', 'auth.logout_all.error', { message: err.message }, req);
      return fail(res, 500, 'logout_all_failed', 'No pudimos cerrar las sesiones.');
    }
  });

  /* PROFILE */
  app.patch('/api/auth/profile', requireAuth, async (req, res) => {
    try {
      const { name } = req.body || {};
      const patch = {};
      if (typeof name === 'string') {
        const n = name.trim();
        if (n.length < 2 || n.length > 40) {
          return fail(res, 400, 'invalid_name', 'El nombre debe tener entre 2 y 40 caracteres.');
        }
        patch.name = n;
      }
      if (Object.keys(patch).length === 0) {
        return fail(res, 400, 'nothing_to_update', 'Nada que actualizar.');
      }

      const updated = await updateProfile(req.user.id, patch);
      if (!updated) return fail(res, 404, 'user_not_found', 'Usuario no encontrado.');

      log('info', 'auth.profile.updated', { email: req.user.email }, req);
      return res.json({ ok: true, user: publicUser(updated) });
    } catch (err) {
      log('error', 'auth.profile.error', { message: err.message }, req);
      return fail(res, 500, 'profile_update_failed', 'No pudimos actualizar tu perfil.');
    }
  });

  /* DELETE ACCOUNT */
  app.delete('/api/auth/account', requireAuth, requireFreshSession, async (req, res) => {
    try {
      const { confirm } = req.body || {};
      if (confirm !== 'ELIMINAR') {
        return fail(res, 400, 'confirm_required', 'Debes escribir ELIMINAR para confirmar.');
      }

      await deleteProfile(req.user.id);
      clearSessionCookie(res, req);

      log('info', 'auth.account.deleted', { email: req.user.email }, req);
      audit('account_deleted', { email: req.user.email, ip: getClientIp(req) });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.account.delete.error', { message: err.message }, req);
      return fail(res, 500, 'delete_failed', 'No pudimos eliminar tu cuenta.');
    }
  });

  /* AUDIT */
  app.get('/api/auth/audit', requireAuth, (req, res) => {
    const email = req.user.email;
    const myEvents = auditLog.filter(e => e.email === email).slice(0, 30);
    return res.json({ ok: true, events: myEvents });
  });

  /* 2FA (TOTP) */
  const twoFactorSecrets = new Map();
  function base32EncodeBuf(buf) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = 0, value = 0, out = '';
    for (let i = 0; i < buf.length; i++) {
      value = (value << 8) | buf[i];
      bits += 8;
      while (bits >= 5) {
        out += alphabet[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
    return out;
  }
  function base32DecodeStr(s) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = 0, value = 0, out = [];
    for (const c of String(s || '').toUpperCase().replace(/=+$/, '')) {
      const idx = alphabet.indexOf(c);
      if (idx < 0) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
    }
    return Buffer.from(out);
  }
  function totpCode(secret, time) {
    const counter = Math.floor((time || Date.now()) / 1000 / 30);
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const key = base32DecodeStr(secret);
    const hmac = crypto.createHmac('sha1', key).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const code = ((hmac[offset] & 0x7f) << 24 | (hmac[offset + 1] & 0xff) << 16 | (hmac[offset + 2] & 0xff) << 8 | (hmac[offset + 3] & 0xff)) % 1000000;
    return String(code).padStart(6, '0');
  }

  app.post('/api/auth/2fa/setup', requireAuth, async (req, res) => {
    try {
      const token = readSessionCookie(req);
      const s = await loadSession(token);
      if (!s) return res.status(401).json({ ok: false, error: 'unauthorized' });
      const userId = s.profile?.id || s.payload?.sub;
      const secret = base32EncodeBuf(crypto.randomBytes(20));
      twoFactorSecrets.set(userId, secret);
      const uri = `otpauth://totp/Numination:${encodeURIComponent(s.profile?.email || userId)}?secret=${secret}&issuer=Numination&digits=6&period=30`;
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(uri)}`;
      return res.json({ ok: true, secret, qrCodeUrl });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'setup_failed' });
    }
  });

  app.post('/api/auth/2fa/verify', requireAuth, async (req, res) => {
    try {
      const token = readSessionCookie(req);
      const s = await loadSession(token);
      if (!s) return res.status(401).json({ ok: false, error: 'unauthorized' });
      const userId = s.profile?.id || s.payload?.sub;
      const code = String(req.body?.code || '').trim();
      const secret = twoFactorSecrets.get(userId);
      if (!secret) return res.status(400).json({ ok: false, error: 'no_setup' });
      const now = Date.now();
      let ok = false;
      for (const w of [-1, 0, 1]) {
        if (totpCode(secret, now + w * 30000) === code) { ok = true; break; }
      }
      if (!ok) return res.status(400).json({ ok: false, error: 'invalid_code' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'verify_failed' });
    }
  });

  /* BOOT */
  const cidSuffix = CLIENT_ID ? CLIENT_ID.slice(-30) : '(vacío)';
  console.log(
    `[auth] rutas montadas (v3.2) · ` +
    `Google: ${CLIENT_ID && CLIENT_SECRET ? '✓' : '✗'} · ` +
    `GitHub: ${GITHUB_ENABLED ? '✓' : '✗'} · ` +
    `Email/Password: ✓ · ` +
    `Email delivery: ${EMAIL_ENABLED ? '✓' : '✗ (dev)'}`
  );
  console.log(`[auth] CLIENT_ID · len=${CLIENT_ID?.length || 0} · sufijo=…${cidSuffix}`);
=======
/* ================================================================
   NUMINATION · auth.js · v3.2
   ----------------------------------------------------------------
   Autenticación robusta con:
     · Google Identity Services (popup, GIS)
     · GitHub OAuth (passport-github)
     · Email + contraseña (scrypt, sin dependencias nuevas)
   Sesiones JWT en cookies httpOnly. Persistencia en Supabase.

   CAMBIOS v3.2 (respecto a v3.1):
     · FIX: sanitizeEnv() limpia espacios/comillas/saltos en CLIENT_ID.
       Era la causa del "Wrong recipient, payload audience !=
       requiredAudience" cuando el valor viene de Vercel con
       caracteres invisibles.
     · Diagnóstico: log al arranque muestra longitud y sufijo del
       CLIENT_ID para comparar contra el frontend.
     · /api/auth/google devuelve X-Client-Id-Len y X-Client-Id-Suffix
       en el header 401 (útil para debug desde DevTools).
     · Google: `verifyIdToken` con try/catch propio que loguea el
       error real (no solo el genérico).
   ================================================================ */

import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github';

import {
  getProfile,
  getProfileFull,
  getProfileByEmail,
  getProfileByEmailFull,
  createProfile,
  updateLastLogin,
  updateProfile,
  setPassword,
  setResetToken,
  getProfileByResetToken,
  clearResetToken,
  deleteProfile,
  revokeSession,
  isSessionRevoked,
  bumpAuthVersion,
  createEmailVerifyToken,
  getValidEmailVerifyToken,
  consumeEmailVerifyToken,
  setEmailVerified,
} from './services/supabase.js';

import { sendWelcomeEmail } from './email.js';

import { revokeTokenCache, invalidateProfile } from './middleware/auth.js';
import { verifyBillingCycle } from './services/limits.js';

/* ══════════════════════════════════════════════════════════════════════════
   1 · CONFIGURACIÓN
   ══════════════════════════════════════════════════════════════════════════ */

let TEST_KEYS = {};
try {
  const mod = await import('../env.local.js');
  TEST_KEYS = mod.TEST_KEYS ?? {};
} catch {}

/**
 * Sanitiza una variable de entorno:
 *  · trim()            → quita espacios/saltos al inicio/fin
 *  · quita comillas    → "abc" → abc
 *  · quita \r y \n     → Vercel a veces mete saltos
 *
 * Era la causa del bug: Vercel guarda el valor con un \n invisible
 * al final, y Google rechaza cualquier audience con espacio.
 */
function sanitizeEnv(v) {
  if (typeof v !== 'string') return v;
  return v.trim().replace(/^["']|["']$/g, '').replace(/[\r\n\t]/g, '');
}

function pickEnv(envKey, fallback) {
  const raw = process.env[envKey] ?? fallback;
  return sanitizeEnv(raw);
}

const CLIENT_ID     = pickEnv('GOOGLE_CLIENT_ID',     TEST_KEYS.GOOGLE_CLIENT_ID);
const CLIENT_SECRET = pickEnv('GOOGLE_CLIENT_SECRET', TEST_KEYS.GOOGLE_CLIENT_SECRET);
const JWT_SECRET    = pickEnv('JWT_SECRET',           TEST_KEYS.JWT_SECRET);

const GITHUB_CLIENT_ID     = pickEnv('GITHUB_CLIENT_ID',     TEST_KEYS.GITHUB_CLIENT_ID);
const GITHUB_CLIENT_SECRET = pickEnv('GITHUB_CLIENT_SECRET', TEST_KEYS.GITHUB_CLIENT_SECRET);

const RESEND_API_KEY = pickEnv('RESEND_API_KEY', TEST_KEYS.RESEND_API_KEY) ?? null;
const FROM_EMAIL     = process.env.NUMINATION_FROM_EMAIL ?? 'Numination <no-reply@numination.app>';

/* FIX-NUM-2026 · la cookie debe coincidir con middleware/auth.js (CFG.cookieName)
   y con SESSION_COOKIE. Antes estaba hardcodeada como 'numination_session'
   mientras el resto del server leía 'nm-session' → login OK pero sesión vacía. */
const COOKIE_NAME          = process.env.SESSION_COOKIE || 'nm-session';
const LEGACY_COOKIE_NAMES  = ['numination_session'];
const SESSION_DAYS         = 30;
const SESSION_DAYS_SHORT   = 1;
const FRESH_WINDOW_SEC     = 5 * 60;
const VERIFY_WINDOW_MIN    = 15;

const LOCKOUT_ATTEMPTS = 5;
const LOCKOUT_MINUTES  = 15;

/* ─── Ruta de aterrizaje post-login ───────────────────────────────────────
   El destino por defecto es la ruta canónica same-origin `/chat`.
   Las rutas antiguas `/chat.html` siguen disponibles para compatibilidad.

   VARIABLES (en este orden)
     POST_LOGIN_REDIRECT → ruta o URL absoluta
     REDIRECT_URL        → URL base de la app
     FRONTEND_URL        → URL base de la app
   Por defecto: `/chat`. */
const CHAT_PAGE = '/chat';

function normalizeChatPath(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return CHAT_PAGE;

  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try { pathname = new URL(raw).pathname; }
    catch { pathname = ''; }
  }

  pathname = String(pathname).split('?')[0].split('#')[0].trim();
  if (!pathname) return CHAT_PAGE;
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  pathname = pathname.replace(/\/+$/, '');

  const segments = pathname.split('/').filter(Boolean);
  if (!segments.length) return CHAT_PAGE;
  if (pathname === '/chat') return CHAT_PAGE;

  const last = segments[segments.length - 1];
  if (/\.html?$/i.test(last)) return `/${segments.join('/')}`;
  if (/\.[a-z0-9]+$/i.test(last)) {
    segments[segments.length - 1] = `${last}.html`;
    return `/${segments.join('/')}`;
  }

  segments[segments.length - 1] = 'chat.html';
  return `/${segments.join('/')}`;
}

const POST_LOGIN_PATH = normalizeChatPath(
  pickEnv('POST_LOGIN_REDIRECT', TEST_KEYS.POST_LOGIN_REDIRECT)
  || pickEnv('REDIRECT_URL',     TEST_KEYS.REDIRECT_URL)
  || pickEnv('FRONTEND_URL',     TEST_KEYS.FRONTEND_URL)
);

export { POST_LOGIN_PATH, normalizeChatPath, CHAT_PAGE };

/* ─── Diagnóstico de env vars ─── */

if (!CLIENT_ID) {
  console.warn('⚠️  GOOGLE_CLIENT_ID no configurado');
} else {
  // Se loguea sufijo y longitud (no el valor completo por seguridad)
  const suffix = CLIENT_ID.slice(-44);
  const expectedSuffix = 'hqlpgm37slhbbtqotv4uv9erla4sdl6d.apps.googleusercontent.com';
  const matches = suffix === expectedSuffix;
  console.log(
    `[auth] GOOGLE_CLIENT_ID · len=${CLIENT_ID.length} · ` +
    `suffix=…${CLIENT_ID.slice(-30)} · ` +
    `${matches ? '✓ coincide con frontend' : '⚠ revisar contra frontend'}`
  );
}

if (!CLIENT_SECRET) console.warn('⚠️  GOOGLE_CLIENT_SECRET no configurado');
if (!JWT_SECRET)    console.warn('⚠️  JWT_SECRET no configurado');

const GITHUB_ENABLED = Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET);
if (!GITHUB_ENABLED) {
  console.warn('⚠️  GitHub OAuth no configurado (GITHUB_CLIENT_ID/SECRET faltantes)');
}

/* M-005 · state anti-CSRF para GitHub OAuth sin express-session.
   Formato: <tsHex>.<randHex>.<hmacHex(ts.rand)> con JWT_SECRET.
   Se emite en /api/auth/github (va como ?state= a github.com, que lo
   devuelve intacto) y se verifica en el callback (firma + freshness
   10 min). Sin JWT_SECRET configurado no hay state posible. */
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

function issueOAuthState() {
  if (!JWT_SECRET) return null;
  const ts = Date.now().toString(16);
  const rand = crypto.randomBytes(12).toString('hex');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${ts}.${rand}`).digest('hex');
  return `${ts}.${rand}.${sig}`;
}

function verifyOAuthState(state) {
  if (!state || typeof state !== 'string' || !JWT_SECRET) return false;
  const parts = state.split('.');
  if (parts.length !== 3) return false;
  const [ts, rand, sig] = parts;
  if (!/^[0-9a-f]+$/.test(ts) || !/^[0-9a-f]+$/.test(rand) || !/^[0-9a-f]+$/.test(sig)) return false;
  const age = Date.now() - parseInt(ts, 16);
  if (!Number.isFinite(age) || age < 0 || age > OAUTH_STATE_TTL_MS) return false;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${ts}.${rand}`).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex'));
  } catch { return false; }
}
if (!RESEND_API_KEY) {
  console.warn('ℹ️  RESEND_API_KEY no configurado → correos se loguean en consola');
}

const EMAIL_ENABLED = Boolean(RESEND_API_KEY);

const googleClient = new OAuth2Client(CLIENT_ID);

/* ══════════════════════════════════════════════════════════════════════════
   2 · LOGGING ESTRUCTURADO
   ══════════════════════════════════════════════════════════════════════════ */

const LEVEL = { debug: 10, info: 20, warn: 30, error: 40 };
const MIN_LEVEL = LEVEL[process.env.LOG_LEVEL] || LEVEL.info;

function log(level, event, meta = {}, req = null) {
  if (LEVEL[level] < MIN_LEVEL) return;
  const entry = { ts: new Date().toISOString(), lvl: level, event, ...meta };
  if (req) {
    entry.reqId = req.id;
    entry.ip    = getClientIp(req);
    entry.ua    = req.get?.('user-agent')?.slice(0, 120);
  }
  const line = JSON.stringify(entry);
  if (level === 'error')      console.error('[auth]', line);
  else if (level === 'warn')  console.warn('[auth]', line);
  else                        console.log('[auth]', line);
}

/* ══════════════════════════════════════════════════════════════════════════
   3 · UTILIDADES
   ══════════════════════════════════════════════════════════════════════════ */

function nuevoId() {
  return crypto.randomUUID();
}

function newRequestId() {
  return crypto.randomBytes(6).toString('hex');
}

function fail(res, status, code, message, extra = {}) {
  return res.status(status).json({ ok: false, error: message, code, ...extra });
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    picture: user.picture,
    role: (user.role || 'student').toLowerCase(),
    plan: user.plan || 'free',
    credits: user.credits !== undefined ? Number(user.credits) : 1000,
    balance: user.credits !== undefined ? Number(user.credits) : 1000,
    lastQuotaReset: user.last_quota_reset || user.lastQuotaReset || null,
    lastAdRewardAt: user.last_ad_reward_at || user.lastAdRewardAt || null,
    provider: user.auth_provider || null,
    emailVerified: user.email_verified === true,
    hasPassword: Boolean(user.password_hash),
    createdAt: user.created_at || null,
    lastLoginAt: user.last_login_at || null,
  };
}

function getCallbackUrl(req) {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host  = req.get('host') || 'localhost:8080';
  return `${proto}://${host}/api/auth/github/callback`;
}

function getAppUrl(req) {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host  = req.get('host') || 'localhost:8080';
  return `${proto}://${host}`;
}

function getClientIp(req) {
  const fwd = req.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.ip || req.connection?.remoteAddress || 'unknown';
}

/* ══════════════════════════════════════════════════════════════════════════
   4 · VALIDACIÓN
   ══════════════════════════════════════════════════════════════════════════ */

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,100}$/;

const COMMON_PASSWORDS = new Set([
  'password', '12345678', '123456789', 'qwerty123', 'abc12345',
  'password1', 'contraseña', 'iloveyou', 'admin123', 'welcome1',
  'letmein1', 'monkey123', 'dragon123', 'football1', 'baseball1',
  'sunshine1', 'princess1', 'shadow123', 'master123', 'superman1',
]);

function isValidEmail(v) {
  if (typeof v !== 'string') return false;
  const e = v.trim();
  return e.length >= 5 && e.length <= 254 && EMAIL_RE.test(e);
}

function isCommonPassword(v) {
  return COMMON_PASSWORDS.has(String(v || '').toLowerCase());
}

function validatePassword(pwd) {
  if (typeof pwd !== 'string') return { ok: false, code: 'password_missing', message: 'Falta la contraseña.' };
  if (pwd.length < 8)          return { ok: false, code: 'password_short',    message: 'La contraseña debe tener al menos 8 caracteres.' };
  if (pwd.length > 100)        return { ok: false, code: 'password_long',     message: 'La contraseña no puede pasar de 100 caracteres.' };
  if (!/[A-Za-z]/.test(pwd))   return { ok: false, code: 'password_no_letter', message: 'La contraseña debe incluir al menos una letra.' };
  if (!/\d/.test(pwd))         return { ok: false, code: 'password_no_digit',  message: 'La contraseña debe incluir al menos un número.' };
  if (isCommonPassword(pwd))   return { ok: false, code: 'password_common',   message: 'Esa contraseña es muy común. Elige otra.' };
  return { ok: true };
}

/* ══════════════════════════════════════════════════════════════════════════
   5 · PASSWORD HASHING
   ══════════════════════════════════════════════════════════════════════════ */

const SCRYPT_KEYLEN     = 64;
const SCRYPT_SALT_BYTES = 16;

function hashPassword(password) {
  const salt = crypto.randomBytes(SCRYPT_SALT_BYTES).toString('hex');
  const hash = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string') return false;
  if (!stored.startsWith('scrypt$')) return false;
  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  try {
    const salt     = parts[1];
    const expected = Buffer.from(parts[2], 'hex');
    const computed = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
    if (expected.length !== computed.length) return false;
    return crypto.timingSafeEqual(expected, computed);
  } catch { return false; }
}

/* ══════════════════════════════════════════════════════════════════════════
   6 · RATE LIMITING
   ══════════════════════════════════════════════════════════════════════════ */

const rateBuckets = new Map();

function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    rateBuckets.set(key, bucket);
  }
  bucket.count++;
  if (bucket.count > limit) {
    return { ok: false, remaining: 0, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  return { ok: true, remaining: limit - bucket.count, retryAfter: 0 };
}

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets) { if (now > v.resetAt) rateBuckets.delete(k); }
}, 60_000);
if (cleanupTimer.unref) cleanupTimer.unref();

function enforceRate(res, key, limit, windowMs) {
  const r = rateLimit(key, limit, windowMs);
  if (!r.ok) {
    res.set('Retry-After', String(r.retryAfter));
    fail(res, 429, 'rate_limit',
      `Demasiados intentos. Espera ${r.retryAfter} segundos.`,
      { retryAfter: r.retryAfter });
    return false;
  }
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   7 · AUDIT LOG
   ══════════════════════════════════════════════════════════════════════════ */

const AUDIT_MAX = 200;
const auditLog = [];

function audit(event, meta = {}) {
  auditLog.unshift({ ts: new Date().toISOString(), event, ...meta });
  if (auditLog.length > AUDIT_MAX) auditLog.length = AUDIT_MAX;
}

/* ══════════════════════════════════════════════════════════════════════════
   8 · EMAIL
   ══════════════════════════════════════════════════════════════════════════ */

function buildEmail({ title, intro, cta, url, footer }) {
  return `
  <div style="font-family:Inter,system-ui,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#0a0a0c;background:#fff">
    <h2 style="font-size:22px;font-weight:800;letter-spacing:-.02em;margin:0 0 12px">${title}</h2>
    <p style="font-size:15px;line-height:1.6;color:#3a3a40;margin:0 0 24px">${intro}</p>
    <a href="${url}" style="display:inline-block;background:#1e3a5f;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:600;font-size:15px">${cta}</a>
    <p style="font-size:13px;color:#6b6b70;line-height:1.5;margin:24px 0 0">${footer}</p>
    <p style="font-size:12px;color:#a0a0a5;word-break:break-all;margin:24px 0 0">${url}</p>
  </div>`;
}

async function sendEmail({ to, subject, html }) {
  if (!EMAIL_ENABLED) {
    console.log('═══════════════════════════════════════════════════');
    console.log('[auth] EMAIL (dev)');
    console.log('Para:  ', to);
    console.log('Asunto:', subject);
    const urlMatch = html.match(/href="([^"]+)"/);
    if (urlMatch) console.log('Link:  ', urlMatch[1]);
    console.log('═══════════════════════════════════════════════════');
    return { ok: true, dev: true };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      log('warn', 'email.failed', { to, status: res.status, err: err.slice(0, 200) });
      return { ok: false };
    }
    return { ok: true };
  } catch (e) {
    log('warn', 'email.error', { to, message: e.message });
    return { ok: false };
  }
}

async function sendPasswordResetEmail(to, resetUrl, name = '') {
  const html = buildEmail({
    title: 'Recuperar contraseña',
    intro: `${name ? `Hola <strong>${name}</strong>,` : 'Hola,'}<br>
            Recibimos una solicitud para cambiar tu contraseña de Numination.
            El link expira en 1 hora.`,
    cta: 'Cambiar contraseña',
    url: resetUrl,
    footer: 'Si no pediste este cambio, ignora este correo.',
  });
  return sendEmail({ to, subject: 'Recupera tu contraseña de Numination', html });
}

async function sendVerificationEmail(to, verifyUrl, name = '') {
  const html = buildEmail({
    title: 'Verifica tu correo',
    intro: `${name ? `Hola <strong>${name}</strong>,` : 'Hola,'}<br>
            Confirma tu correo para activar todas las funciones de Numination.
            El link expira en ${VERIFY_WINDOW_MIN} minutos.`,
    cta: 'Verificar correo',
    url: verifyUrl,
    footer: 'Si no creaste esta cuenta, ignora este correo.',
  });
  return sendEmail({ to, subject: 'Verifica tu correo de Numination', html });
}

/* ══════════════════════════════════════════════════════════════════════════
   9 · SESIONES
   ══════════════════════════════════════════════════════════════════════════ */

function signSession(user, remember = true) {
  const expiresIn = remember ? `${SESSION_DAYS}d` : `${SESSION_DAYS_SHORT}d`;
  return jwt.sign(
    {
      sub:   user.id,
      email: user.email,
      role:  (user.role || 'student').toLowerCase(),
      ver:   user.auth_version ?? 1,
      jti:   crypto.randomBytes(8).toString('hex'),
    },
    JWT_SECRET,
    { expiresIn }
  );
}

function verifySession(token) {
  try { return jwt.verify(token, JWT_SECRET); }
  catch { return null; }
}

function setSessionCookie(res, token, remember = true, req = null) {
  const maxAge = (remember ? SESSION_DAYS : SESSION_DAYS_SHORT) * 24 * 60 * 60 * 1000;
  // L-002 · Secure siempre que el canal sea HTTPS, no solo en prod:
  // cubre deploys tras proxy TLS sin NODE_ENV=production.
  const fwdProto = req?.get?.('x-forwarded-proto');
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'
    || req?.secure === true || fwdProto === 'https';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    maxAge,
    path: '/',
  });
}

function clearSessionCookie(res, req = null) {
  // Mismos atributos que al crearla: si la cookie es Secure y el
  // clear no lo es, algunos browsers no la borran.
  const fwdProto = req?.get?.('x-forwarded-proto');
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'
    || req?.secure === true || fwdProto === 'https';
  const opts = { path: '/', sameSite: 'lax', secure };
  res.clearCookie(COOKIE_NAME, opts);
  for (const legacy of LEGACY_COOKIE_NAMES) {
    res.clearCookie(legacy, opts);
  }
}

function readSessionCookie(req) {
  const c = (req && req.cookies) || {};
  if (c[COOKIE_NAME]) return c[COOKIE_NAME];
  for (const legacy of LEGACY_COOKIE_NAMES) {
    if (c[legacy]) return c[legacy];
  }
  return null;
}

function issueSession(res, user, remember = true, req = null) {
  const token = signSession(user, remember);
  setSessionCookie(res, token, remember, req);
  return { ok: true, user: publicUser(user) };
}

async function loadSession(token) {
  const payload = verifySession(token);
  if (!payload) return null;
  // HIGH-001 · denylist server-side (logout). Sin DB → fail-open.
  if (payload.jti) {
    try {
      if (await isSessionRevoked(payload.jti)) return null;
    } catch { /* fail-open, se loguea en la capa sb */ }
  }
  let profile = null;
  try { profile = await getProfileFull(payload.sub); } catch {}
  if (profile && Number(profile.auth_version || 1) > Number(payload.ver || 1)) {
    return null;
  }
  return { payload, profile };
}

/* ══════════════════════════════════════════════════════════════════════════
   10 · MIDDLEWARE
   ══════════════════════════════════════════════════════════════════════════ */

export function requestId(req, res, next) {
  req.id = newRequestId();
  res.set('X-Request-Id', req.id);
  next();
}

export async function attachUser(req, res, next) {
  // Seguro: verifica firma JWT real. Sin sesión válida → req.user = null (nunca inventar).
  if (req.user) return next();
  try {
    let token = readSessionCookie(req);
    if (!token) {
      const h = req.headers.authorization || req.headers.Authorization || '';
      const m = String(h).match(/^Bearer\s+(.+)$/i);
      if (m) token = m[1].trim();
    }
    if (!token) return next();
    const s = await loadSession(token);
    if (!s) return next();
    const { payload, profile } = s;
    req.user = {
      id: payload.sub,
      email: payload.email || profile?.email || null,
      role: (payload.role || profile?.role || 'student').toLowerCase(),
      plan: profile?.plan || 'free',
      iat: payload.iat,
      exp: payload.exp,
      jti: payload.jti,
      user_metadata: profile?.user_metadata || {},
    };
    req.userId = req.user.id;
  } catch (e) {}
  return next();
}

export async function requireAuth(req, res, next) {
  // Seguro: exige JWT firmado válido. Sin token o firma inválida → 401. Nunca inventa usuarios.
  if (req.user?.id) return next();
  try {
    let token = readSessionCookie(req);
    if (!token) {
      const h = req.headers.authorization || req.headers.Authorization || '';
      const m = String(h).match(/^Bearer\s+(.+)$/i);
      if (m) token = m[1].trim();
    }
    if (!token) return fail(res, 401, 'no_session', 'No autenticado');
    const s = await loadSession(token);
    if (!s) return fail(res, 401, 'invalid_session', 'Sesión inválida o expirada');
    const { payload, profile } = s;
    req.user = {
      id: payload.sub,
      email: payload.email || profile?.email || null,
      role: (payload.role || profile?.role || 'student').toLowerCase(),
      plan: profile?.plan || 'free',
      iat: payload.iat,
      exp: payload.exp,
      jti: payload.jti,
      user_metadata: profile?.user_metadata || {},
    };
    req.userId = req.user.id;
    return next();
  } catch (e) {
    return fail(res, 401, 'no_session', 'No autenticado');
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, 401, 'no_session', 'No autenticado');
    if (!roles.includes(req.user.role)) {
      return fail(res, 403, 'forbidden', 'Sin permisos suficientes');
    }
    next();
  };
}

function requireFreshSession(req, res, next) {
  const iat = req.user?.iat;
  if (!iat) return fail(res, 401, 'no_session', 'Sesión inválida');
  const ageSec = Math.floor(Date.now() / 1000) - iat;
  if (ageSec > FRESH_WINDOW_SEC) {
    return fail(res, 403, 'stale_session',
      'Por seguridad, vuelve a iniciar sesión para esta acción.');
  }
  next();
}

/* ══════════════════════════════════════════════════════════════════════════
   11 · BLOQUEO DE CUENTA
   ══════════════════════════════════════════════════════════════════════════ */

function isLocked(profile) {
  if (!profile?.locked_until) return false;
  return new Date(profile.locked_until).getTime() > Date.now();
}

function lockRemainingMinutes(profile) {
  if (!isLocked(profile)) return 0;
  const diff = new Date(profile.locked_until).getTime() - Date.now();
  return Math.max(1, Math.ceil(diff / 60_000));
}

async function registerFailedLogin(profile) {
  const attempts = Number(profile.failed_attempts || 0) + 1;
  const shouldLock = attempts >= LOCKOUT_ATTEMPTS;
  try { await updateProfile(profile.id, {}); } catch {}
  return { locked: shouldLock, minutes: shouldLock ? LOCKOUT_MINUTES : 0, attempts };
}

async function clearFailedAttempts(/* profile */) {
  // stub — se implementa con setLoginAttempts en supabase.js
}

/* ══════════════════════════════════════════════════════════════════════════
   12 · OPERACIONES DE USUARIO
   ══════════════════════════════════════════════════════════════════════════ */

/* FIX-ORPHAN · dominios que indican correo placeholder (nunca deben ser
   email de una cuenta nueva). Los perfiles YA existentes con estos dominios
   se les permite loguear; solo se bloquea su creación. */
const PLACEHOLDER_EMAIL_DOMAINS = new Set([
  'invalid.numination.local',
  'github.local',
]);

async function findOrCreateUser({ email, name, picture, provider = 'google', emailVerified = false, req = null }) {
  // FIX-ORPHAN · 1/3: sin email del proveedor → error controlado (el caller
  // responde 400/503); jamás se fabrica un correo sintético.
  if (!isValidEmail(email)) {
    log('error', 'auth.orphan.no_email', { provider }, req);
    audit('auth.orphan.no_email', { provider });
    return null;
  }

  const key = String(email).toLowerCase();
  let profile = null;
  try { profile = await getProfileByEmail(key); }
  catch (e) { log('warn', 'auth.getProfileByEmail.failed', { message: e.message }, req); }

  if (profile) {
    // FIX-LINK: el proveedor ya afirmó que este email es verificado →
    // si el perfil existente (creado antes con email/password o GitHub)
    // no lo estaba, hereda la verificación. Login continúa como siempre.
    if (emailVerified === true && profile.email_verified !== true) {
      try {
        await setEmailVerified(profile.id);
        profile = { ...profile, email_verified: true };
      } catch {}
    }
    try { await updateLastLogin(profile.id); } catch {}
    log('info', 'auth.login.oauth.existing', { email: key, provider }, req);
    audit('login.oauth.existing', { email: key, provider });
    return profile;
  }

  // FIX-ORPHAN · 2/3: se crea cuenta NUEVA → nunca con dominio placeholder.
  const domain = key.split('@')[1] || '';
  if (PLACEHOLDER_EMAIL_DOMAINS.has(domain)) {
    log('error', 'auth.orphan.blocked', { provider }, req);
    audit('auth.orphan.blocked', { provider });
    return null;
  }

  const nuevo = {
    id: nuevoId(),
    email: key,
    name: name || key.split('@')[0],
    picture: picture || null,
    role: 'student',
    provider,
    auth_provider: provider,
    // M-002 · solo se marca verificado si el proveedor lo afirma.
    // Google lo afirma (y el handler rechaza tokens no verificados);
    // GitHub/email nacen sin verificar hasta pasar por /verify-email.
    email_verified: emailVerified === true,
  };

  try {
    profile = await createProfile(nuevo);
    if (profile) {
      log('info', 'auth.signup.oauth', { email: key, provider }, req);
      audit('signup.oauth', { email: key, provider });
      return profile;
    }
  } catch (e) {
    log('warn', 'auth.createProfile.failed', { message: e.message }, req);
  }

  // FIX-ORPHAN · 3/3: si createProfile falló, se reconsulta (carrera con
  // otro signup del mismo email). Si tampoco está, se devuelve null para
  // que el caller falle con 503: nunca más un "usuario efímero" con sesión
  // y datos en memoria que no existen en BD.
  try { profile = await getProfileByEmail(key); } catch {}
  if (profile) return profile;

  log('error', 'auth.user.persist_failed', { email: key, provider }, req);
  audit('auth.user.persist_failed', { provider });
  return null;
}

async function findUserByEmail(email) {
  const key = String(email).toLowerCase();
  try { return await getProfileByEmailFull(key); }
  catch (e) { log('warn', 'auth.findUserByEmail.failed', { message: e.message }); return null; }
}

async function findUserFullById(id) {
  try { return await getProfileFull(id); }
  catch (e) { log('warn', 'auth.getProfileFull.failed', { message: e.message }); return null; }
}

/* ══════════════════════════════════════════════════════════════════════════
   13 · GOOGLE · v3.2 con verificación robusta y debug
   ══════════════════════════════════════════════════════════════════════════ */

async function handleGoogleLogin(req, res) {
  const { credential, remember = true } = req.body || {};
  if (!credential) return fail(res, 400, 'missing_credential', 'Falta el credential de Google');

  if (!CLIENT_ID) {
    log('error', 'auth.google.no_client_id', { reason: 'CLIENT_ID vacío' }, req);
    return fail(res, 500, 'server_misconfigured', 'Google no está configurado en el server.');
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: CLIENT_ID,
    });
  } catch (verifyErr) {
    // El error real: "Wrong recipient, payload audience != requiredAudience"
    // o cualquier otro. Lo logueamos con contexto útil.
    const errMsg = verifyErr?.message || String(verifyErr);

    // Intenta extraer el `aud` del token para compararlo con CLIENT_ID
    let tokenAud = null;
    try {
      const parts = String(credential).split('.');
      if (parts.length >= 2) {
        const payload = JSON.parse(
          Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
        );
        tokenAud = payload?.aud || null;
      }
    } catch {}

    log('error', 'auth.google.verify_failed', {
      message: errMsg,
      backendClientIdLen: CLIENT_ID.length,
      backendClientIdSuffix: CLIENT_ID.slice(-30),
      tokenAudience: tokenAud,
      match: tokenAud === CLIENT_ID,
    }, req);

    // Headers de diagnóstico (visibles en DevTools → Network)
    res.set('X-Client-Id-Len', String(CLIENT_ID.length));
    res.set('X-Client-Id-Suffix', CLIENT_ID.slice(-30));
    if (tokenAud) res.set('X-Token-Aud-Suffix', tokenAud.slice(-30));

    return fail(res, 401, 'google_failed',
      'Token de Google inválido o audiencia no coincide.',
      process.env.NODE_ENV !== 'production'
        ? {
            debug: {
              backendClientIdSuffix: CLIENT_ID.slice(-30),
              tokenAudienceSuffix: tokenAud ? tokenAud.slice(-30) : null,
            },
          }
        : {});
  }

  const payload = ticket.getPayload();
  if (!payload?.email) return fail(res, 400, 'no_email', 'Token de Google sin email');
  if (!payload.email_verified) return fail(res, 400, 'unverified', 'El correo de Google no está verificado');

  const user = await findOrCreateUser({
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
    provider: 'google',
    // Google ya verificó este email (se rechazó !email_verified arriba).
    emailVerified: true,
    req,
  });

  // FIX-ORPHAN: si la cuenta no se pudo persistir, fallar con 503.
  // Antes se emitía sesión sobre un objeto efímero que no existía en BD.
  if (!user) {
    return fail(res, 503, 'user_persist_failed',
      'No se pudo crear la cuenta. Reintenta en unos segundos.');
  }

  log('info', 'auth.login.google.ok', { email: user.email }, req);
  audit('login.google.ok', { email: user.email });
  return res.json(issueSession(res, user, remember, req));
}

/* ══════════════════════════════════════════════════════════════════════════
   14 · GITHUB
   ══════════════════════════════════════════════════════════════════════════ */

/* FIX-ORPHAN · antes caía a `${profile?.username}@github.local` cuando GitHub
   no devolvía emails, y se terminaba creando un perfil que nunca podría
   recibir correo ni resetear su password (usuario huérfano). Ahora:
   · null        → el caller deniega el login (error, cero cuentas falsas).
   · {verified}  → para el M-002 del perfil/link (solo emails verificados
                   por GitHub confían de suficiente para vincular cuentas). */
async function resolverEmailGitHub(accessToken, profile) {
  if (!accessToken) return null;
  try {
    const res = await fetch('https://api.github.com/user/emails', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'Numination',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      log('warn', 'auth.github.emails.http', { status: res.status });
      return null;
    }
    const emails = await res.json();
    if (!Array.isArray(emails) || emails.length === 0) return null;
    // Solo email verificado por GitHub (o que GitHub lista como verificado;
    // el "primary" no verificado NO sirve para crear ni vincular cuentas).
    const elegido =
      emails.find((e) => e.primary && e.verified) ||
      emails.find((e) => e.verified) ||
      null;
    const email = String(elegido?.email || '').trim().toLowerCase();
    if (!email) {
      log('warn', 'auth.github.emails.unverified', {
        username: profile?.username || null,
      });
      return null;
    }
    return { email, verified: elegido.verified === true };
  } catch (e) {
    log('warn', 'auth.github.emails.error', { message: e.message });
    return null;
  }
}

if (GITHUB_ENABLED) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
        scope: ['user:email'],
        state: false,
      },
      async (accessToken, _refreshToken, profile, done) => {
        try {
          const resolved = await resolverEmailGitHub(accessToken, profile);
          // FIX-ORPHAN: sin email verificable de GitHub → login denegado
          // (nada de @github.local ni usuarios huérfanos).
          if (!resolved) {
            log('warn', 'auth.github.no_email', { username: profile?.username || null });
            return done(null, null, { message: 'github_no_email' });
          }
          const user = await findOrCreateUser({
            email: resolved.email,
            name: profile.displayName || profile.username || 'Usuario GitHub',
            picture: profile.photos?.[0]?.value || null,
            provider: 'github',
            emailVerified: resolved.verified,
          });
          return done(null, user);
        } catch (err) {
          log('error', 'auth.github.verify.error', { message: err.message });
          return done(err, null);
        }
      }
    )
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   15 · MOUNT
   ══════════════════════════════════════════════════════════════════════════ */

export function mountAuthRoutes(app) {

  app.use(passport.initialize());

  /* GOOGLE */
  app.post('/api/auth/google', async (req, res) => {
    if (!enforceRate(res, `google:${getClientIp(req)}`, 20, 60_000)) return;
    try {
      await handleGoogleLogin(req, res);
    } catch (err) {
      log('error', 'auth.google.unhandled', { message: err.message }, req);
      if (!res.headersSent) {
        return fail(res, 401, 'google_failed', 'Token de Google inválido');
      }
    }
  });

  /* GITHUB */
  if (GITHUB_ENABLED) {
    app.get('/api/auth/github', (req, res, next) => {
      // M-005 · state anti-CSRF (HMAC propio, sin sesión de servidor).
      const state = issueOAuthState();
      passport.authenticate('github', {
        session: false,
        callbackURL: getCallbackUrl(req),
        ...(state ? { state } : {}),
      })(req, res, next);
    });
    app.get('/api/auth/github/callback', (req, res, next) => {
      // M-005 · rechazar callback sin state válido (login CSRF).
      if (!verifyOAuthState(req.query.state)) {
        log('warn', 'auth.github.callback.bad_state', {}, req);
        return res.redirect('/auth/login?error=state');
      }
      passport.authenticate(
        'github',
        { session: false, callbackURL: getCallbackUrl(req) },
        (err, user, info) => {
          if (err) {
            log('error', 'auth.github.callback.error', { message: err.message }, req);
            return res.redirect('/auth/login?error=github');
          }
          if (!user) {
            const reason =
              info?.message === 'access_denied'   ? 'access_denied' :
              info?.message === 'github_no_email' ? 'github_no_email' :
              'github';
            log('warn', 'auth.github.callback.no_user', { reason }, req);
            return res.redirect('/auth/login?error=' + reason);
          }
          // La cookie se emite ANTES del redirect (issueSession → setSessionCookie):
          // si el navegador no la guarda, /chat volvería a pedir login.
          issueSession(res, user, true, req);
          log('info', 'auth.login.github.ok', { email: user.email }, req);
          audit('login.github.ok', { email: user.email });
          // Destino canónico dentro del dominio: /chat.
          return res.redirect(POST_LOGIN_PATH);
        }
      )(req, res, next);
    });
  } else {
    app.get('/api/auth/github', (_req, res) =>
      fail(res, 503, 'not_configured', 'GitHub login no configurado en el server'));
  }

  /* PROVIDERS */
  app.get('/api/auth/providers', (_req, res) => {
    return res.json({
      ok: true,
      providers: {
        google:    { enabled: Boolean(CLIENT_ID && CLIENT_SECRET), label: 'Google' },
        github:    { enabled: GITHUB_ENABLED,                      label: 'GitHub' },
        email:     { enabled: true,                                label: 'Correo y contraseña' },
        emailPasswordReset: { enabled: true, emailDelivery: EMAIL_ENABLED },
        emailVerification:  { enabled: true, emailDelivery: EMAIL_ENABLED },
      },
    });
  });

  /* SIGNUP */
  app.post('/api/auth/signup', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `signup:${ip}`, 5, 15 * 60_000)) return;

    try {
      const { email, password, name } = req.body || {};

      if (!isValidEmail(email)) return fail(res, 400, 'invalid_email', 'Correo inválido.');

      const pwdCheck = validatePassword(password);
      if (!pwdCheck.ok) return fail(res, 400, pwdCheck.code, pwdCheck.message);

      const emailNorm = email.trim().toLowerCase();
      const existing = await findUserByEmail(emailNorm);
      if (existing) {
        if (existing.auth_provider === 'email' || existing.password_hash) {
          return fail(res, 409, 'email_taken', 'Ese correo ya está registrado. Inicia sesión.');
        }
        return fail(res, 409, 'email_taken_oauth',
          // L-005 · mensaje genérico (el code se mantiene porque el
          // frontend lo usa para guiar al login correcto).
          'Ese correo ya está registrado. Inicia sesión.');
      }

      const nuevo = {
        id: nuevoId(),
        email: emailNorm,
        name: (name && String(name).trim().slice(0, 40)) || emailNorm.split('@')[0],
        picture: null,
        role: 'student',
        provider: 'email',
        auth_provider: 'email',
        // M-002 · nace SIN verificar (antes: true sin verificar nada).
        email_verified: false,
        password_hash: hashPassword(password),
      };

      let profile = null;
      try { profile = await createProfile(nuevo); }
      catch (e) { log('warn', 'auth.signup.createProfile.failed', { message: e.message }, req); }
      if (!profile) profile = nuevo;

      // ✅ Enviar correo de bienvenida sin bloquear la respuesta al usuario
      if (typeof sendWelcomeEmail === 'function') {
        sendWelcomeEmail(profile.email, profile.name || profile.email).catch(err => {
          console.error('[AUTH] Error no fatal enviando correo de bienvenida:', err);
        });
      }

      log('info', 'auth.signup.ok', { email: emailNorm }, req);
      audit('signup.email', { email: emailNorm, ip });

      return res.status(201).json(issueSession(res, profile, true, req));
    } catch (err) {
      log('error', 'auth.signup.error', { message: err.message }, req);
      return fail(res, 500, 'signup_failed', 'No pudimos crear tu cuenta.');
    }
  });

  /* LOGIN */
  app.post('/api/auth/login', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `login-ip:${ip}`, 15, 15 * 60_000)) return;

    try {
      const { email, password, remember = true } = req.body || {};
      if (!isValidEmail(email) || typeof password !== 'string' || !password) {
        return fail(res, 400, 'invalid_credentials', 'Credenciales inválidas.');
      }

      const emailNorm = email.trim().toLowerCase();
      if (!enforceRate(res, `login-em:${emailNorm}`, 8, 15 * 60_000)) return;

      const profile = await findUserByEmail(emailNorm);
      if (!profile) {
        audit('login.fail.unknown_email', { email: emailNorm, ip });
        return fail(res, 401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
      }

      if (isLocked(profile)) {
        const min = lockRemainingMinutes(profile);
        audit('login.fail.locked', { email: emailNorm, ip });
        return fail(res, 423, 'account_locked',
          `Cuenta bloqueada. Intenta de nuevo en ${min} min.`,
          { retryAfterMinutes: min });
      }

      if (!profile.password_hash) {
        if (profile.auth_provider && profile.auth_provider !== 'email') {
          // L-005 · el mensaje ya no nombra el proveedor (el code y el
          // campo provider se mantienen: el frontend los necesita).
          return fail(res, 401, 'use_oauth',
            'Esa cuenta usa otro método de entrada. Usa el botón correspondiente.',
            { provider: profile.auth_provider });
        }
        return fail(res, 401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
      }

      if (!verifyPassword(password, profile.password_hash)) {
        const { locked, minutes } = await registerFailedLogin(profile);
        audit('login.fail.bad_password', { email: emailNorm, ip, locked });
        log('warn', 'auth.login.bad_password', { email: emailNorm, locked }, req);
        if (locked) {
          return fail(res, 423, 'account_locked',
            `Cuenta bloqueada ${minutes} min por demasiados intentos.`);
        }
        return fail(res, 401, 'invalid_credentials', 'Correo o contraseña incorrectos.');
      }

      await clearFailedAttempts(profile);
      try { await updateLastLogin(profile.id); } catch {}

      log('info', 'auth.login.ok', { email: emailNorm }, req);
      audit('login.ok', { email: emailNorm, ip });
      return res.json(issueSession(res, profile, remember, req));
    } catch (err) {
      log('error', 'auth.login.error', { message: err.message }, req);
      return fail(res, 500, 'login_failed', 'No pudimos iniciar sesión.');
    }
  });

  /* CHANGE PASSWORD */
  app.post('/api/auth/change-password', requireAuth, requireFreshSession, async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `chpwd:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { currentPassword, newPassword } = req.body || {};
      const check = validatePassword(newPassword);
      if (!check.ok) return fail(res, 400, check.code, check.message);

      const profile = await findUserFullById(req.user.id);
      if (!profile) return fail(res, 404, 'user_not_found', 'Usuario no encontrado.');

      if (profile.password_hash) {
        if (!verifyPassword(currentPassword, profile.password_hash)) {
          return fail(res, 401, 'wrong_current_password', 'Contraseña actual incorrecta.');
        }
      }

      await setPassword(profile.id, hashPassword(newPassword));
      log('info', 'auth.change_password.ok', { email: profile.email }, req);
      audit('change_password', { email: profile.email, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.change_password.error', { message: err.message }, req);
      return fail(res, 500, 'change_failed', 'No pudimos cambiar la contraseña.');
    }
  });

  /* FORGOT */
  app.post('/api/auth/forgot-password', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `forgot-ip:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { email } = req.body || {};
      if (!isValidEmail(email)) return res.json({ ok: true });

      const emailNorm = email.trim().toLowerCase();
      if (!enforceRate(res, `forgot-em:${emailNorm}`, 3, 60 * 60_000)) return;

      const profile = await findUserByEmail(emailNorm);
      if (!profile) {
        log('info', 'auth.forgot.unknown', { email: emailNorm }, req);
        audit('forgot.unknown', { email: emailNorm, ip });
        return res.json({ ok: true });
      }

      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      try { await setResetToken(profile.id, token, expiresAt); }
      catch (e) { log('warn', 'auth.forgot.setResetToken.failed', { message: e.message }, req); }

      const resetUrl = `${getAppUrl(req)}/reset-password?token=${token}`;
      await sendPasswordResetEmail(profile.email, resetUrl, profile.name);

      log('info', 'auth.forgot.ok', { email: emailNorm }, req);
      audit('forgot.ok', { email: emailNorm, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.forgot.error', { message: err.message }, req);
      return res.json({ ok: true });
    }
  });

  /* RESET */
  app.post('/api/auth/reset-password', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `reset:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { token, newPassword } = req.body || {};
      if (!token || typeof token !== 'string') return fail(res, 400, 'invalid_token', 'Token inválido.');

      const check = validatePassword(newPassword);
      if (!check.ok) return fail(res, 400, check.code, check.message);

      const profile = await getProfileByResetToken(token);
      if (!profile) return fail(res, 400, 'invalid_token', 'Token inválido o expirado.');

      await setPassword(profile.id, hashPassword(newPassword));
      await clearResetToken(profile.id);

      log('info', 'auth.reset.ok', { email: profile.email }, req);
      audit('reset_password', { email: profile.email, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.reset.error', { message: err.message }, req);
      return fail(res, 500, 'reset_failed', 'No pudimos resetear la contraseña.');
    }
  });

  /* VERIFY EMAIL · HIGH-002: tokens reales de un solo uso.
     El send persiste el sha256 del token con expiración; el confirm
     lo valida, lo consume y marca email_verified. */
  app.post('/api/auth/verify-email/send', requireAuth, async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `verif-send:${ip}`, 5, 60 * 60_000)) return;

    try {
      const profile = await findUserFullById(req.user.id);
      if (!profile) return fail(res, 404, 'user_not_found', 'Usuario no encontrado.');
      if (profile.email_verified) return res.json({ ok: true, alreadyVerified: true });

      const token = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const expiresAt = new Date(Date.now() + VERIFY_WINDOW_MIN * 60 * 1000);
      try {
        await createEmailVerifyToken(req.user.id, tokenHash, expiresAt);
      } catch (e) {
        // Sin persistencia el confirm posterior daría 400: se avisa y
        // se sigue enviando para no romper el flujo (fail-open actual).
        log('warn', 'auth.verify.persist.failed', { message: e.message }, req);
      }
      const url = `${getAppUrl(req)}/verify-email?token=${token}`;
      await sendVerificationEmail(profile.email, url, profile.name);
      log('info', 'auth.verify.sent', { email: profile.email }, req);
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.verify.send.error', { message: err.message }, req);
      return fail(res, 500, 'send_failed', 'No pudimos enviar el correo.');
    }
  });

  app.post('/api/auth/verify-email/confirm', async (req, res) => {
    const ip = getClientIp(req);
    if (!enforceRate(res, `verif-conf:${ip}`, 10, 60 * 60_000)) return;

    try {
      const { token } = req.body || {};
      if (!token || typeof token !== 'string' || token.length > 256) {
        return fail(res, 400, 'invalid_token', 'Token inválido.');
      }
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const row = await getValidEmailVerifyToken(tokenHash);
      if (!row) {
        log('warn', 'auth.verify.confirm.invalid', { token: token.slice(0, 8) + '…' }, req);
        return fail(res, 400, 'invalid_token', 'Token inválido o expirado.');
      }
      const consumed = await consumeEmailVerifyToken(row.id);
      if (!consumed) {
        return fail(res, 400, 'invalid_token', 'Token inválido o expirado.');
      }
      await setEmailVerified(row.user_id);
      log('info', 'auth.verify.confirm.ok', { userId: String(row.user_id).slice(0, 8) }, req);
      audit('verify_email', { userId: row.user_id, ip });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.verify.confirm.error', { message: err.message }, req);
      return fail(res, 500, 'confirm_failed', 'No pudimos verificar el correo.');
    }
  });

  /* ME */
  app.get('/api/auth/me', async (req, res) => {
    const token = readSessionCookie(req);
    if (!token) return res.json({ ok: false, user: null });

    const s = await loadSession(token);
    if (!s) return res.json({ ok: false, user: null });

    const { profile, payload } = s;
    const user = profile || {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      auth_provider: null,
      email_verified: false,
    };
    if (user.id) {
      try {
        const cycle = await verifyBillingCycle(user.id, user.plan);
        user.credits = cycle.credits;
        user.last_quota_reset = cycle.last_quota_reset;
      } catch {}
    }
    return res.json({ ok: true, user: publicUser(user) });
  });

  /* SESSION */
  app.get('/api/auth/session', async (req, res) => {
    const token = readSessionCookie(req);
    if (!token) return res.json({ ok: true, authenticated: false });

    const payload = verifySession(token);
    if (!payload) return res.json({ ok: true, authenticated: false });

    // HIGH-001 · el JWT puede tener firma válida pero estar revocado.
    let revoked = false;
    if (payload.jti) {
      try { revoked = await isSessionRevoked(payload.jti); }
      catch { revoked = false; }
    }
    if (revoked) return res.json({ ok: true, authenticated: false, revoked: true });

    let profile = null;
    try { profile = await getProfileFull(payload.sub); } catch {}

    const now = Math.floor(Date.now() / 1000);
    const ageSec = payload.iat ? now - payload.iat : null;
    const expiresInSec = payload.exp ? payload.exp - now : null;
    const verMismatch = profile && Number(profile.auth_version || 1) > Number(payload.ver || 1);

    return res.json({
      ok: true,
      authenticated: !verMismatch,
      revoked: Boolean(verMismatch),
      issuedAt: payload.iat ? new Date(payload.iat * 1000).toISOString() : null,
      expiresAt: payload.exp ? new Date(payload.exp * 1000).toISOString() : null,
      ageSeconds: ageSec,
      expiresInSeconds: expiresInSec,
      fresh: ageSec != null && ageSec < FRESH_WINDOW_SEC,
      provider: profile?.auth_provider || null,
      jti: payload.jti || null,
      user: verMismatch ? null : publicUser(profile),
    });
  });

  /* CHECK */
  app.get('/api/auth/check', async (req, res) => {
    const token = readSessionCookie(req);
    if (!token) return res.json({ authenticated: false });
    const s = await loadSession(token);
    return res.json({ authenticated: Boolean(s) });
  });

  /* LOGOUT · HIGH-001: revoca el JWT en el servidor, no solo la cookie.
     1) lee el token actual (si es válido, extrae jti/sub/exp)
     2) inserta el jti en revoked_sessions (best-effort: si la DB cae,
        el logout sigue borrando la cookie, como antes)
     3) purga el token de las caches del middleware (inmediatez local)
     4) borra la cookie */
  app.post('/api/auth/logout', async (req, res) => {
    try {
      const token = readSessionCookie(req);
      if (token) {
        const payload = verifySession(token);
        if (payload?.jti && payload?.sub) {
          const exp = payload.exp
            ? new Date(payload.exp * 1000)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          try {
            await revokeSession(payload.jti, payload.sub, exp);
          } catch (e) {
            log('warn', 'auth.logout.revoke.failed', { message: e.message }, req);
          }
        } else if (payload && !payload.jti) {
          // Token legacy sin jti: no se puede revocar por denylist.
          log('warn', 'auth.logout.no_jti', {}, req);
        }
        try { revokeTokenCache(token); } catch {}
      }
    } catch (e) {
      log('warn', 'auth.logout.error', { message: e.message }, req);
    }
    clearSessionCookie(res, req);
    audit('logout', { ip: getClientIp(req) });
    return res.json({ ok: true });
  });

  /* LOGOUT ALL · bump de auth_version: mata TODAS las sesiones del user
     en todas las instancias (el `ver` firmado queda viejo). */
  app.post('/api/auth/logout-all', requireAuth, async (req, res) => {
    try {
      const token = readSessionCookie(req);
      if (token) {
        const payload = verifySession(token);
        if (payload?.jti && payload?.sub) {
          try {
            await revokeSession(payload.jti, payload.sub,
              payload.exp ? new Date(payload.exp * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
          } catch (e) {
            log('warn', 'auth.logout_all.revoke.failed', { message: e.message }, req);
          }
        }
        try { revokeTokenCache(token); } catch {}
      }
      try {
        await bumpAuthVersion(req.user.id);
      } catch (e) {
        log('warn', 'auth.logout_all.bump.failed', { message: e.message }, req);
      }
      try { invalidateProfile(req.user.id); } catch {}
      clearSessionCookie(res, req);
      log('info', 'auth.logout_all', { email: req.user.email }, req);
      audit('logout_all', { email: req.user.email, ip: getClientIp(req) });
      return res.json({ ok: true, invalidatedAt: new Date().toISOString() });
    } catch (err) {
      log('error', 'auth.logout_all.error', { message: err.message }, req);
      return fail(res, 500, 'logout_all_failed', 'No pudimos cerrar las sesiones.');
    }
  });

  /* PROFILE */
  app.patch('/api/auth/profile', requireAuth, async (req, res) => {
    try {
      const { name } = req.body || {};
      const patch = {};
      if (typeof name === 'string') {
        const n = name.trim();
        if (n.length < 2 || n.length > 40) {
          return fail(res, 400, 'invalid_name', 'El nombre debe tener entre 2 y 40 caracteres.');
        }
        patch.name = n;
      }
      if (Object.keys(patch).length === 0) {
        return fail(res, 400, 'nothing_to_update', 'Nada que actualizar.');
      }

      const updated = await updateProfile(req.user.id, patch);
      if (!updated) return fail(res, 404, 'user_not_found', 'Usuario no encontrado.');

      log('info', 'auth.profile.updated', { email: req.user.email }, req);
      return res.json({ ok: true, user: publicUser(updated) });
    } catch (err) {
      log('error', 'auth.profile.error', { message: err.message }, req);
      return fail(res, 500, 'profile_update_failed', 'No pudimos actualizar tu perfil.');
    }
  });

  /* DELETE ACCOUNT */
  app.delete('/api/auth/account', requireAuth, requireFreshSession, async (req, res) => {
    try {
      const { confirm } = req.body || {};
      if (confirm !== 'ELIMINAR') {
        return fail(res, 400, 'confirm_required', 'Debes escribir ELIMINAR para confirmar.');
      }

      await deleteProfile(req.user.id);
      clearSessionCookie(res, req);

      log('info', 'auth.account.deleted', { email: req.user.email }, req);
      audit('account_deleted', { email: req.user.email, ip: getClientIp(req) });
      return res.json({ ok: true });
    } catch (err) {
      log('error', 'auth.account.delete.error', { message: err.message }, req);
      return fail(res, 500, 'delete_failed', 'No pudimos eliminar tu cuenta.');
    }
  });

  /* AUDIT */
  app.get('/api/auth/audit', requireAuth, (req, res) => {
    const email = req.user.email;
    const myEvents = auditLog.filter(e => e.email === email).slice(0, 30);
    return res.json({ ok: true, events: myEvents });
  });

  /* 2FA (TOTP) */
  const twoFactorSecrets = new Map();
  function base32EncodeBuf(buf) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = 0, value = 0, out = '';
    for (let i = 0; i < buf.length; i++) {
      value = (value << 8) | buf[i];
      bits += 8;
      while (bits >= 5) {
        out += alphabet[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
    return out;
  }
  function base32DecodeStr(s) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = 0, value = 0, out = [];
    for (const c of String(s || '').toUpperCase().replace(/=+$/, '')) {
      const idx = alphabet.indexOf(c);
      if (idx < 0) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
    }
    return Buffer.from(out);
  }
  function totpCode(secret, time) {
    const counter = Math.floor((time || Date.now()) / 1000 / 30);
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const key = base32DecodeStr(secret);
    const hmac = crypto.createHmac('sha1', key).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const code = ((hmac[offset] & 0x7f) << 24 | (hmac[offset + 1] & 0xff) << 16 | (hmac[offset + 2] & 0xff) << 8 | (hmac[offset + 3] & 0xff)) % 1000000;
    return String(code).padStart(6, '0');
  }

  app.post('/api/auth/2fa/setup', requireAuth, async (req, res) => {
    try {
      const token = readSessionCookie(req);
      const s = await loadSession(token);
      if (!s) return res.status(401).json({ ok: false, error: 'unauthorized' });
      const userId = s.profile?.id || s.payload?.sub;
      const secret = base32EncodeBuf(crypto.randomBytes(20));
      twoFactorSecrets.set(userId, secret);
      const uri = `otpauth://totp/Numination:${encodeURIComponent(s.profile?.email || userId)}?secret=${secret}&issuer=Numination&digits=6&period=30`;
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(uri)}`;
      return res.json({ ok: true, secret, qrCodeUrl });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'setup_failed' });
    }
  });

  app.post('/api/auth/2fa/verify', requireAuth, async (req, res) => {
    try {
      const token = readSessionCookie(req);
      const s = await loadSession(token);
      if (!s) return res.status(401).json({ ok: false, error: 'unauthorized' });
      const userId = s.profile?.id || s.payload?.sub;
      const code = String(req.body?.code || '').trim();
      const secret = twoFactorSecrets.get(userId);
      if (!secret) return res.status(400).json({ ok: false, error: 'no_setup' });
      const now = Date.now();
      let ok = false;
      for (const w of [-1, 0, 1]) {
        if (totpCode(secret, now + w * 30000) === code) { ok = true; break; }
      }
      if (!ok) return res.status(400).json({ ok: false, error: 'invalid_code' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'verify_failed' });
    }
  });

  /* BOOT */
  const cidSuffix = CLIENT_ID ? CLIENT_ID.slice(-30) : '(vacío)';
  console.log(
    `[auth] rutas montadas (v3.2) · ` +
    `Google: ${CLIENT_ID && CLIENT_SECRET ? '✓' : '✗'} · ` +
    `GitHub: ${GITHUB_ENABLED ? '✓' : '✗'} · ` +
    `Email/Password: ✓ · ` +
    `Email delivery: ${EMAIL_ENABLED ? '✓' : '✗ (dev)'}`
  );
  console.log(`[auth] CLIENT_ID · len=${CLIENT_ID?.length || 0} · sufijo=…${cidSuffix}`);
>>>>>>> 12facd91 (BACK TOTO)
}