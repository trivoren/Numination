import { createRequire } from 'node:module';
<<<<<<< HEAD
const require = createRequire(import.meta.url);

=======
const require = createRequire(import.meta.url);

>>>>>>> 12facd91 (BACK TOTO)
/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · routes/voice.js · v2.0 (QStash Background Jobs)
   ───────────────────────────────────────────────────────────────────────
   API de voz (STT + TTS) con procesamiento asíncrono para TTS largo.

   DISEÑO:
   · POST /api/voice/transcribe → audio → texto (síncrono, rápido).
   · POST /api/voice/speak      → texto → audio.
       * Si QStash está disponible y el texto es largo (>2000 chars):
         devuelve 202 Accepted + jobId, procesa en background via QStash.
       * Si no: procesa síncrono y devuelve el audio directamente.
   · POST /api/voice/webhook/qstash → recibe el webhook de QStash, genera el
     audio y lo almacena en Redis para descarga posterior.

   ═══════════════════════════════════════════════════════════════════════════ */

import express from 'express';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, ValidationError, RateLimitError } from '../middleware/errors.js';
import { LOG } from '../lib/logger.js';
import { transcribe, speak, getVoiceStatus } from '../services/voice-engine.js';

/* ─── 1 · QSTASH CLIENTE (lazy load) ─────────────────────────────────────── */

let QStash = null;
let qstashClient = null;
const QSTASH_TOKEN = process.env.QSTASH_TOKEN;

try {
  const qstashMod = require('@upstash/qstash');
  QStash = qstashMod.QStash || qstashMod.default || qstashMod;
} catch { /* @upstash/qstash no instalado */ }

if (QSTASH_TOKEN && QStash) {
  try {
    qstashClient = new QStash({ token: QSTASH_TOKEN });
  } catch {
    qstashClient = null;
  }
}

const HAS_QSTASH = Boolean(qstashClient);

/* ─── 2 · ESTADO DE TRABAJOS DE TTS (en memoria, TTL 15 min) ───────────── */

const TTS_JOBS = new Map();
const TTS_JOB_TTL_MS = 15 * 60_000;

function newTtsJob(userId, text, voice, format, speed) {
  const job = {
    id: crypto.randomUUID(),
    userId,
    text,
    voice,
    format,
    speed,
    status: 'queued',   // queued | running | done | error
    pct: 0,
    stage: 'en cola',
    error: null,
    audioBase64: null,
    contentType: null,
    startedAt: Date.now(),
    finishedAt: null,
  };
  TTS_JOBS.set(job.id, job);
  return job;
}

function getTtsJob(jobId, userId) {
  const job = TTS_JOBS.get(jobId);
  if (!job) return null;
  if (userId && job.userId !== userId) return null;
  return job;
}

function updateTtsJob(jobId, patch) {
  const job = TTS_JOBS.get(jobId);
  if (!job) return false;
  Object.assign(job, patch);
  return true;
}

const ttsCleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [id, job] of TTS_JOBS) {
    if (now - job.startedAt > TTS_JOB_TTL_MS) TTS_JOBS.delete(id);
  }
}, 60_000);
if (ttsCleanupTimer.unref) ttsCleanupTimer.unref();

/* ─── 3 · CONFIG ────────────────────────────────────────────────────────── */

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const ALLOWED_AUDIO_MIME = [
  'audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp3', 'audio/mp4',
  'audio/wav', 'audio/x-wav', 'audio/flac', 'audio/aac', 'audio/webm;codecs=opus',
];

const RATE = Object.freeze({ windowMs: 60_000, max: 12 });
const buckets = new Map();

function checkRate(userId) {
  const now = Date.now();
  let b = buckets.get(userId);
  if (!b || b.reset <= now) {
    b = { count: 0, reset: now + RATE.windowMs };
    buckets.set(userId, b);
  }
  b.count++;
  return {
    allowed: b.count <= RATE.max,
    remaining: Math.max(0, RATE.max - b.count),
    reset: b.reset,
    retryAfter: Math.max(1, Math.ceil((b.reset - now) / 1000)),
  };
}

const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, b] of buckets) if (b.reset <= now) buckets.delete(key);
}, 60_000);
if (cleanup.unref) cleanup.unref();

/* ─── 4 · MULTER ───────────────────────────────────────────────────────── */

let multer = null;
try {
  const mod = require('multer');
  multer = mod.default || mod;
} catch { /* multer no disponible */ }

let upload = null;
if (multer) {
  upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_AUDIO_BYTES, files: 1, fields: 6 },
    fileFilter(_req, file, cb) {
      const mime = String(file.mimetype || '').toLowerCase();
      if (mime.startsWith('audio/') || ALLOWED_AUDIO_MIME.includes(mime)) return cb(null, true);
      return cb(Object.assign(new Error('sólo audio'), { code: 'AUDIO_ONLY' }));
    },
  });
}

/* ─── 5 · RUTAS ─────────────────────────────────────────────────────────── */

export function mountVoiceRoutes(app) {
  const router = express.Router();

  /* ─── POST /api/voice/transcribe ────────────────────────────────────── */
  router.post(
    '/api/voice/transcribe',
    requireAuth,
    ...(upload ? [upload.single('audio')] : []),
    asyncHandler(async (req, res) => {
      const body = req.body || {};
      let buffer = null;
      let filename = null;
      let mimeType = null;

      if (req.file) {
        buffer = req.file.buffer;
        filename = req.file.originalname;
        mimeType = req.file.mimetype;
      } else if (body.audioBase64 || body.audio) {
        const raw = String(body.audioBase64 || body.audio || '');
        const payload = raw.includes(',') ? raw.slice(raw.indexOf(',') + 1) : raw;
        mimeType = String(body.mime || body.mimeType || 'audio/webm');
        try {
          buffer = Buffer.from(payload, 'base64');
        } catch {
          throw new ValidationError('El audio en base64 no es válido.', 'audio');
        }
        filename = body.filename || 'audio';
      }

      if (!buffer || !buffer.length) {
        throw new ValidationError(
          'No se recibió audio. Mandá un archivo (campo "audio") o base64 en el cuerpo.',
          'audio'
        );
      }

      if (buffer.length > MAX_AUDIO_BYTES) {
        throw new ValidationError('El audio supera los 25 MB.', 'audio');
      }

      const language = String(body.language || 'es').slice(0, 8);

      const result = await transcribe({
        buffer,
        filename,
        mimeType,
        language,
        prompt: String(body.prompt || '').slice(0, 800),
      });

      if (!result.ok) {
        throw new ValidationError(result.error || 'No se pudo transcribir el audio.', 'audio', result.code || 'stt_failed');
      }

      res.json({
        ok: true,
        available: result.available !== false,
        text: result.text || '',
        provider: result.provider,
        language: result.language,
        durationMs: result.durationMs || null,
        elapsedMs: result.elapsedMs || null,
        fallback: result.fallback || null,
        message: result.message || null,
      });
    })
  );

  /* ─── POST /api/voice/speak ─────────────────────────────────────────── */
  router.post('/api/voice/speak', requireAuth, asyncHandler(async (req, res) => {
    const body = req.body || {};
    const text = String(body.text || '').trim();

    if (!text) {
      throw new ValidationError('Mandá el texto que querés que lea.', 'text');
    }
    if (text.length > 8000) {
      throw new ValidationError('El texto supera los 8000 caracteres.', 'text');
    }

    const rate = checkRate(req.user.id);
    res.setHeader('X-RateLimit-Limit', String(RATE.max));
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(rate.reset / 1000)));

    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfter));
      throw new RateLimitError(
        `Alcanzaste el máximo de ${RATE.max} lecturas por minuto.`,
        'limit_voice_rate',
        rate.retryAfter
      );
    }

    const format = String(body.format || 'mp3').toLowerCase();
    const voice = String(body.voice || '').slice(0, 40);
    const speed = Number(body.speed) || 1;
    const forceAsync = body.async === true || text.length > 2000;

    /* ─── 5a · Modo asíncrono via QStash (texto largo o forçado) ─── */
    if (forceAsync && HAS_QSTASH) {
      const job = newTtsJob(req.user.id, text, voice, format, speed);

      // Responder 202 inmediatamente
      res.status(202).json({
        ok: true,
        jobId: job.id,
        status: job.status,
        pollUrl: `/api/voice/jobs/${job.id}`,
        distributed: true,
        message: 'El audio se está generando en segundo plano. Sondea el jobId.',
      });

      job.status = 'running';
      job.stage = 'enviado a QStash';

      try {
        await qstashClient.publishJSON({
          url: `${process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : process.env.PUBLIC_URL || 'http://localhost:8080'}/api/voice/webhook/qstash`,
          body: {
            jobId: job.id,
            userId: req.user.id,
            text,
            voice,
            format,
            speed,
          },
        });

        LOG.info('voice.speak.qstash.published', { userId: req.user.id, jobId: job.id, textLen: text.length });
        return;
      } catch (e) {
        LOG.warn('voice.speak.qstash.failed', { userId: req.user.id, jobId: job.id, error: e.message });
        // Fallback a procesamiento síncrono
        job.status = 'running';
        job.stage = 'generando audio';
      }
    }

    /* ─── 5b · Procesamiento síncrono (fallback o texto corto) ─── */
    const result = await speak({ text, voice, format, speed });

    if (!result.ok) {
      throw new ValidationError(result.error || 'No se pudo generar el audio.', 'text', result.code || 'tts_failed');
    }

    // Sin proveedor: se informa al cliente para que use Web Speech API.
    if (result.available === false) {
      return res.json({
        ok: true,
        available: false,
        provider: result.provider,
        fallback: result.fallback || 'webspeech',
        message: result.message || 'Usá la síntesis de voz del navegador.',
      });
    }

    if (body.asJson === true) {
      return res.json({
        ok: true,
        available: true,
        provider: result.provider,
        contentType: result.contentType,
        bytes: result.audio.length,
        audioBase64: result.audio.toString('base64'),
      });
    }

    res.setHeader('Content-Type', result.contentType || 'audio/mpeg');
    res.setHeader('Content-Length', String(result.audio.length));
    res.setHeader('Cache-Control', 'private, max-age=600');
    res.setHeader('X-Voice-Provider', result.provider);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(result.audio);
  }));

  /* ─── POST /api/voice/webhook/qstash ────────────────────────────────── */
  router.post(
    '/api/voice/webhook/qstash',
    asyncHandler(async (req, res) => {
      const { jobId, userId, text, voice, format, speed } = req.body || {};

      if (!jobId || !userId || !text) {
        return res.status(400).json({ ok: false, error: 'Payload de QStash incompleto.' });
      }

      const job = getTtsJob(jobId, userId);
      if (!job) {
        return res.status(404).json({ ok: false, error: 'Trabajo no encontrado.' });
      }

      job.status = 'running';
      job.stage = 'generando audio';

      try {
        const result = await speak({ text, voice, format, speed });

        if (!result.ok) {
          throw new Error(result.error || 'No se pudo generar el audio.');
        }

        if (result.available === false) {
          job.status = 'done';
          job.pct = 100;
          job.stage = 'sin_proveedor';
          job.error = result.message || 'Usá la síntesis de voz del navegador.';
          job.finishedAt = Date.now();
          return res.json({ ok: true, jobId: job.id, status: 'done', available: false });
        }

        // Almacenar el audio en Upstash Redis para descarga posterior (TTL 1 hora)
        const { Redis } = require('@upstash/redis');
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        const audioKey = `tts:audio:${jobId}`;
        await redis.setex(audioKey, 3600, result.audio.toString('base64'));
        await redis.setex(`${audioKey}:meta`, 3600, JSON.stringify({
          contentType: result.contentType || 'audio/mpeg',
          bytes: result.audio.length,
          provider: result.provider,
        }));

        job.status = 'done';
        job.pct = 100;
        job.stage = 'listo';
        job.audioBase64 = result.audio.toString('base64');
        job.contentType = result.contentType;
        job.finishedAt = Date.now();

        LOG.info('voice.speak.qstash.done', { userId, jobId: job.id, bytes: result.audio.length });

        return res.json({
          ok: true,
          jobId: job.id,
          status: 'done',
          available: true,
          provider: result.provider,
          contentType: result.contentType,
        });
      } catch (e) {
        job.status = 'error';
        job.stage = 'error';
        job.error = e.message || 'No se pudo generar el audio.';
        job.finishedAt = Date.now();
        LOG.warn('voice.speak.qstash.error', { userId, jobId: job.id, error: e.message });
        return res.status(500).json({ ok: false, error: job.error });
      }
    })
  );

  /* ─── GET /api/voice/jobs/:jobId ────────────────────────────────────── */
  router.get('/api/voice/jobs/:jobId', requireAuth, asyncHandler(async (req, res) => {
    const job = getTtsJob(String(req.params.jobId || ''), req.user.id);
    if (!job) {
      throw new NotFoundError('Ese trabajo no existe o expiró.');
    }

    const response = {
      ok: true,
      job: {
        id: job.id,
        status: job.status,
        pct: job.pct,
        stage: job.stage,
        error: job.error,
        contentType: job.contentType,
        distributed: HAS_QSTASH,
        elapsedMs: (job.finishedAt || Date.now()) - job.startedAt,
      },
    };

    // Si el job está done y hay audio, incluir URL de descarga
    if (job.status === 'done' && job.audioBase64) {
      response.job.downloadUrl = `/api/voice/jobs/${job.id}/audio`;
    }

    res.json(response);
  }));

  /* ─── GET /api/voice/jobs/:jobId/audio ──────────────────────────────── */
  router.get('/api/voice/jobs/:jobId/audio', requireAuth, asyncHandler(async (req, res) => {
    const job = getTtsJob(String(req.params.jobId || ''), req.user.id);
    if (!job || job.status !== 'done' || !job.audioBase64) {
      throw new NotFoundError('El audio no está disponible aún.');
    }

    const audioBuffer = Buffer.from(job.audioBase64, 'base64');
    res.setHeader('Content-Type', job.contentType || 'audio/mpeg');
    res.setHeader('Content-Length', String(audioBuffer.length));
    res.setHeader('Cache-Control', 'private, max-age=600');
    res.setHeader('X-Voice-Provider', job.provider || 'unknown');
    return res.send(audioBuffer);
  }));

  /* ─── GET /api/voice/status ─────────────────────────────────────────── */
  router.get('/api/voice/status', requireAuth, asyncHandler(async (_req, res) => {
    res.json({ ok: true, status: getVoiceStatus(), qstash: HAS_QSTASH });
  }));

  app.use(router);

  LOG.info('voice.routes.mounted', {
    endpoints: [
      'POST /api/voice/transcribe',
      'POST /api/voice/speak',
      'POST /api/voice/webhook/qstash',
      'GET /api/voice/jobs/:jobId',
      'GET /api/voice/jobs/:jobId/audio',
      'GET /api/voice/status',
    ],
    qstash: HAS_QSTASH,
  });

  return router;
}

export default { mountVoiceRoutes };
<<<<<<< HEAD




=======




>>>>>>> 12facd91 (BACK TOTO)
