import { createRequire } from 'node:module';
<<<<<<< HEAD
const require = createRequire(import.meta.url);

=======
const require = createRequire(import.meta.url);

>>>>>>> 12facd91 (BACK TOTO)
/* ═══════════════════════════════════════════════════════════════════════════
   NUMINATION · routes/rag.js · v2.0 (QStash Background Jobs)
   ───────────────────────────────────────────────────────────────────────
   API de ingesta RAG (PDF → pgvector) con procesamiento asíncrono.

   DISEÑO:
   · POST /api/rag/upload  → guarda el PDF, devuelve 202 Accepted + jobId,
     publica el trabajo en Upstash QStash para procesamiento en background.
   · GET  /api/rag/jobs/:jobId → sondea el progreso del trabajo.
   · POST /api/rag/webhook/qstash → recibe el webhook de QStash, procesa el PDF
     y actualiza el estado del job.

   En desarrollo local sin QStash, el procesamiento cae a síncrono (fallback)
   pero la respuesta sigue siendo 202 para mantener la misma API del cliente.

   ═══════════════════════════════════════════════════════════════════════════ */

import express from 'express';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, ValidationError, NotFoundError } from '../middleware/errors.js';
import { LOG } from '../lib/logger.js';
import {
  ingestPdf,
  searchChunks,
  buildRagContext,
  listDocuments,
  deleteDocument,
  deleteAllDocuments,
  getRagStatus,
} from '../services/rag-parser.js';

/* ─── 1 · QSTASH CLIENTE (lazy load) ─────────────────────────────────────── */

let QStash = null;
let qstashClient = null;
const QSTASH_TOKEN = process.env.QSTASH_TOKEN;
const QSTASH_BASE_URL = process.env.QSTASH_BASE_URL || 'https://qstash.upstash.io';

try {
  const qstashMod = require('@upstash/qstash');
  QStash = qstashMod.QStash || qstashMod.default || qstashMod;
} catch {
  /* @upstash/qstash no instalado → procesamiento síncrono fallback */
}

if (QSTASH_TOKEN && QStash) {
  try {
    qstashClient = new QStash({ token: QSTASH_TOKEN });
  } catch {
    qstashClient = null;
  }
}

const HAS_QSTASH = Boolean(qstashClient);

/* ─── 2 · ESTADO DE TRABAJOS (en memoria, TTL 15 min) ───────────────────── */

const JOBS = new Map();
const JOB_TTL_MS = 15 * 60_000;

function newJob(userId, filename, fileBufferBase64 = null) {
  const job = {
    id: crypto.randomUUID(),
    userId,
    filename,
    status: 'queued',   // queued | running | done | error
    pct: 0,
    stage: 'en cola',
    error: null,
    docId: null,
    chunkCount: 0,
    startedAt: Date.now(),
    finishedAt: null,
    fileBufferBase64,   // solo para fallback síncrono sin QStash
  };
  JOBS.set(job.id, job);
  return job;
}

function getJob(jobId, userId) {
  const job = JOBS.get(jobId);
  if (!job) return null;
  if (userId && job.userId !== userId) return null;
  return job;
}

function updateJob(jobId, patch) {
  const job = JOBS.get(jobId);
  if (!job) return false;
  Object.assign(job, patch);
  return true;
}

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [id, job] of JOBS) {
    if (now - job.startedAt > JOB_TTL_MS) JOBS.delete(id);
  }
}, 60_000);
if (cleanupTimer.unref) cleanupTimer.unref();

/* ─── 3 · HELPERS ───────────────────────────────────────────────────────── */

const MAX_BYTES = 15 * 1024 * 1024;

function buildUploader() {
  let multer = null;
  try {
    const mod = require('multer');
    multer = mod.default || mod;
  } catch { /* multer no disponible */ }
  if (!multer) return null;

  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_BYTES,
      files: 1,
      fields: 10,
      fieldSize: 1024 * 1024,
    },
    fileFilter(_req, file, cb) {
      const mime = String(file.mimetype || '').toLowerCase();
      const name = String(file.originalname || '').toLowerCase();
      const isPdfMime = mime === 'application/pdf' || mime === 'application/x-pdf';
      const isPdfExt = name.endsWith('.pdf');
      if (isPdfMime || isPdfExt) return cb(null, true);
      return cb(Object.assign(new Error('sólo PDF'), { code: 'PDF_ONLY' }));
    },
  });
}

/* ─── 4 · RUTAS ─────────────────────────────────────────────────────────── */

export function mountRagRoutes(app) {
  const router = express.Router();
  const upload = buildUploader();

  /* ─── POST /api/rag/upload ──────────────────────────────────────────── */
  router.post(
    '/api/rag/upload',
    requireAuth,
    ...(upload ? [upload.single('file')] : []),
    asyncHandler(async (req, res) => {
      if (!upload) {
        throw new ValidationError(
          'La subida de PDF no está disponible en este entorno (falta multer).',
          'multer'
        );
      }

      const file = req.file;
      if (!file) {
        throw new ValidationError('No se recibió ningún archivo (campo "file").', 'file');
      }
      if (!/pdf$/i.test(file.originalname || '')) {
        throw new ValidationError('El archivo debe ser un PDF.', 'file');
      }
      if (file.size > MAX_BYTES) {
        throw new ValidationError('El PDF supera los 15 MB.', 'file');
      }

      const userId = req.user.id;
      const job = newJob(userId, file.originalname, HAS_QSTASH ? null : file.buffer.toString('base64'));

      // Responder 202 inmediatamente — nunca bloquear el hilo de Vercel
      res.status(202).json({
        ok: true,
        jobId: job.id,
        filename: file.originalname,
        bytes: file.size,
        status: job.status,
        pollUrl: `/api/rag/jobs/${job.id}`,
        distributed: HAS_QSTASH,
      });

      // ── Publicar en QStash (background) o procesar síncrono (fallback) ──
      job.status = 'running';
      job.stage = HAS_QSTASH ? 'enviado a QStash' : 'extrayendo texto';

      if (HAS_QSTASH) {
        // Enviar trabajo a QStash para procesamiento en background.
        // El payload no incluye el buffer (demasiado grande); el webhook
        // recuperará el buffer de Redis usando el jobId.
        try {
          // Guardar el buffer en Upstash Redis para que el webhook lo recupere
          const { Redis } = require('@upstash/redis');
          const redis = new Redis({
            url: process.env.UPSTASH_REDIS_REST_URL,
            token: process.env.UPSTASH_REDIS_REST_TOKEN,
          });
          const bufferKey = `rag:buffer:${job.id}`;
          await redis.setex(bufferKey, 900, file.buffer.toString('base64')); // TTL 15 min

          await qstashClient.publishJSON({
            url: `${process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : process.env.PUBLIC_URL || 'http://localhost:8080'}/api/rag/webhook/qstash`,
            body: {
              jobId: job.id,
              userId,
              filename: file.originalname,
              bufferKey,
            },
          });

          LOG.info('rag.upload.qstash.published', { userId, jobId: job.id, filename: file.originalname });
        } catch (e) {
          LOG.warn('rag.upload.qstash.failed', { userId, jobId: job.id, error: e.message });
          // Fallback: procesar síncrono aunque respondimos 202
          job.status = 'running';
          job.stage = 'extrayendo texto';
          try {
            const result = await ingestPdf({
              buffer: file.buffer,
              filename: file.originalname,
              userId,
              onProgress: (pct, stage) => {
                job.pct = Math.max(0, Math.min(100, Math.round(pct)));
                job.stage = stage;
              },
            });
            job.status = 'done';
            job.pct = 100;
            job.stage = 'listo';
            job.docId = result.id;
            job.chunkCount = result.chunkCount || 0;
            job.finishedAt = Date.now();
          } catch (err) {
            job.status = 'error';
            job.stage = 'error';
            job.error = err.message || 'No se pudo procesar el PDF.';
            job.finishedAt = Date.now();
          }
        }
      } else {
        // Fallback local sin QStash: procesar en background (no bloquea la respuesta 202 ya enviada)
        setImmediate(async () => {
          try {
            const buffer = Buffer.from(job.fileBufferBase64 || '', 'base64');
            const result = await ingestPdf({
              buffer,
              filename: file.originalname,
              userId,
              onProgress: (pct, stage) => {
                job.pct = Math.max(0, Math.min(100, Math.round(pct)));
                job.stage = stage;
              },
            });
            job.status = 'done';
            job.pct = 100;
            job.stage = 'listo';
            job.docId = result.id;
            job.chunkCount = result.chunkCount || 0;
            job.finishedAt = Date.now();
            LOG.info('rag.document_indexed.local', { userId, docId: result.id, chunks: job.chunkCount });
          } catch (e) {
            job.status = 'error';
            job.stage = 'error';
            job.error = e.message || 'No se pudo procesar el PDF.';
            job.finishedAt = Date.now();
            LOG.warn('rag.index_failed.local', { userId, error: e.message });
          } finally {
            job.fileBufferBase64 = null; // liberar memoria
          }
        });
      }
    })
  );

  /* ─── POST /api/rag/webhook/qstash (recibe webhook de QStash) ─────────── */
  router.post(
    '/api/rag/webhook/qstash',
    asyncHandler(async (req, res) => {
      const { jobId, userId, filename, bufferKey } = req.body || {};

      if (!jobId || !userId || !bufferKey) {
        return res.status(400).json({ ok: false, error: 'Payload de QStash incompleto.' });
      }

      const job = getJob(jobId, userId);
      if (!job) {
        return res.status(404).json({ ok: false, error: 'Trabajo no encontrado.' });
      }

      job.status = 'running';
      job.stage = 'extrayendo texto';

      try {
        // Recuperar el buffer de Upstash Redis
        const { Redis } = require('@upstash/redis');
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        const b64 = await redis.get(bufferKey);
        if (!b64) {
          throw new Error('El buffer del PDF expiró en Redis.');
        }
        const buffer = Buffer.from(String(b64), 'base64');

        // Liberar la clave de Redis
        await redis.del(bufferKey);

        const result = await ingestPdf({
          buffer,
          filename,
          userId,
          onProgress: (pct, stage) => {
            job.pct = Math.max(0, Math.min(100, Math.round(pct)));
            job.stage = stage;
          },
        });

        job.status = 'done';
        job.pct = 100;
        job.stage = 'listo';
        job.docId = result.id;
        job.chunkCount = result.chunkCount || 0;
        job.degraded = Boolean(result.degraded);
        job.embeddingModel = result.embeddingModel || null;
        job.finishedAt = Date.now();

        LOG.info('rag.document_indexed.qstash', {
          userId, jobId: job.id, docId: result.id, chunks: job.chunkCount,
        });

        return res.json({ ok: true, jobId: job.id, status: 'done' });
      } catch (e) {
        job.status = 'error';
        job.stage = 'error';
        job.error = e.message || 'No se pudo procesar el PDF.';
        job.finishedAt = Date.now();
        LOG.warn('rag.index_failed.qstash', { userId, jobId: job.id, error: e.message });
        return res.status(500).json({ ok: false, error: job.error });
      }
    })
  );

  /* ─── GET /api/rag/jobs/:jobId ──────────────────────────────────────── */
  router.get('/api/rag/jobs/:jobId', requireAuth, asyncHandler(async (req, res) => {
    const job = getJob(String(req.params.jobId || ''), req.user.id);
    if (!job) {
      throw new NotFoundError('Ese trabajo no existe o expiró.');
    }
    res.json({
      ok: true,
      job: {
        id: job.id,
        filename: job.filename,
        status: job.status,
        pct: job.pct,
        stage: job.stage,
        error: job.error,
        docId: job.docId,
        chunkCount: job.chunkCount,
        degraded: job.degraded || false,
        embeddingModel: job.embeddingModel || null,
        elapsedMs: (job.finishedAt || Date.now()) - job.startedAt,
        distributed: HAS_QSTASH,
      },
    });
  }));

  /* ─── GET /api/rag/documents ────────────────────────────────────────── */
  router.get('/api/rag/documents', requireAuth, asyncHandler(async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit, 10) || 25, 100);
    const result = await listDocuments(req.user.id, { limit });
    res.json({ ok: true, ...result });
  }));

  /* ─── DELETE /api/rag/documents/:id ─────────────────────────────────── */
  router.delete('/api/rag/documents/:id', requireAuth, asyncHandler(async (req, res) => {
    const docId = String(req.params.id || '');
    if (!/^[0-9a-f-]{36}$/i.test(docId)) {
      throw new ValidationError('Identificador de documento inválido.', 'id');
    }
    const result = await deleteDocument(req.user.id, docId);
    if (!result.ok) {
      throw new ValidationError(result.error || 'No se pudo eliminar el documento.', 'id');
    }
    if (!result.deleted) {
      throw new NotFoundError('El documento no existe o no te pertenece.');
    }
    res.json({ ok: true, deleted: true, id: docId });
  }));

  /* ─── POST /api/rag/clear ───────────────────────────────────────────── */
  router.post('/api/rag/clear', requireAuth, asyncHandler(async (req, res) => {
    const result = await deleteAllDocuments(req.user.id);
    if (!result.ok) {
      throw new ValidationError(result.error || 'No se pudieron eliminar los documentos.', 'clear');
    }
    res.json({ ok: true, deleted: result.deleted || 0 });
  }));

  /* ─── POST /api/rag/search ──────────────────────────────────────────── */
  router.post('/api/rag/search', requireAuth, asyncHandler(async (req, res) => {
    const body = req.body || {};
    const query = String(body.query || body.q || '').trim();

    if (!query) {
      throw new ValidationError('Escribí una consulta para buscar.', 'query');
    }
    if (query.length > 2000) {
      throw new ValidationError('La consulta es demasiado larga.', 'query');
    }

    const topK = Math.min(parseInt(body.topK, 10) || 6, 20);
    const docId = body.docId ? String(body.docId) : null;

    const result = await searchChunks({
      userId: req.user.id,
      query,
      topK,
      docId,
    });

    const context = buildRagContext(result.results);

    res.json({
      ok: true,
      query,
      mode: result.mode || 'none',
      degraded: Boolean(result.degraded),
      count: result.results.length,
      results: result.results.map((r) => ({
        id: r.id,
        docId: r.docId,
        docTitle: r.docTitle,
        filename: r.filename,
        index: r.index,
        score: Number(r.score || 0),
        excerpt: String(r.content || '').slice(0, 600),
      })),
      context,
    });
  }));

  /* ─── GET /api/rag/status ───────────────────────────────────────────── */
  router.get('/api/rag/status', requireAuth, asyncHandler(async (_req, res) => {
    res.json({ ok: true, status: getRagStatus(), multer: Boolean(upload), qstash: HAS_QSTASH });
  }));

  app.use(router);

  LOG.info('rag.routes.mounted', {
    endpoints: [
      'POST /api/rag/upload',
      'POST /api/rag/webhook/qstash',
      'GET /api/rag/jobs/:jobId',
      'GET /api/rag/documents',
      'DELETE /api/rag/documents/:id',
      'POST /api/rag/search',
      'GET /api/rag/status',
    ],
    qstash: HAS_QSTASH,
  });

  return router;
}

export default { mountRagRoutes };
<<<<<<< HEAD




=======




>>>>>>> 12facd91 (BACK TOTO)
