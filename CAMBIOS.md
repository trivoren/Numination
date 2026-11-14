# CAMBIOS.md — Registro de cambios de la sesión (14 de noviembre de 2026)

Estado: despliegue a producción completado. Hash de main: ce0b018. URL de producción: https://numination-coral.vercel.app

## 1. Commits realizados (en orden)

| Commit | Mensaje | Propósito |
|--------|---------|-----------|
| 7e585de | feat: mejora integral - codificación UTF-8, pruebas AEO, sitemap con fechas reales | Cherry-pick de feat/mejora-integral (2205628) a main |
| 6efdf68 | fix: excluir .next del type-check y restaurar next-env | Corregir build: excluir .next de tsconfig exclude, restaurar next-env.d.ts |
| 2251e1f | fix: añadir env.local.js con claves de prueba para ai-orchestrator | Crear archivo de prueba con claves ficticias para que ai-orchestrator tenga proveedores configurados en tests |
| 36dd68d | fix: mockear base de datos en ensureTable de coder-files | Añadir mockDatabase en el describe de normalización de rutas de coder-files.test.js |
| 08acb29 | fix: exportar DEFAULTS, createRateLimiter, resetRateLimiter y getRateLimiterStats en rate-limiter | Añadir API faltante al módulo rate-limiter.js |
| d598896 | fix: corregir export duplicado en rate-limiter | Quitar export inline de funciones ya exportadas en el bloque final |
| 4e23831 | fix: code rate_limited y exención /api/health en rate-limiter | Corregir código de error a 'rate_limited' y eximir rutas de health |
| 35ff69f | fix: cabeceras con prefijo x- en test de rate-limiter | Corregir nombres de cabeceras en el test (x-ratelimit-limit, x-ratelimit-remaining) |
| b96c1a3 | fix: incluir limit y windowMs en JSON de error de rate-limiter | Añadir limit y windowMs al cuerpo de respuesta 429 |
| ce0b018 | fix: mensaje de error de rate-limiter con palabra espera | Cambiar mensaje para que coincida con /rápido\|espera/i del test |

## 2. Conflictos resueltos

Ningún conflicto de merge. El cherry-pick de 2205628 falló inicialmente porque `next-env.d.ts` había sido modificado localmente por Next.js (rutas `./.next/dev/types/` → `./.next/types/`). Se restauró con `git checkout -- next-env.d.ts` y el cherry-pick se aplicó limpiamente.

## 3. Correcciones del build

- `tsconfig.json`: se añadió `".next"` al arreglo `exclude` para evitar que TypeScript revise artefactos generados por Next.js en `.next/dev/types/`.
- `.gitignore`: ya contenía `tsconfig.tsbuildinfo` y `.next` (no se requirió añadir nada).
- `next-env.d.ts`: restaurado a su versión de `main` (rutas `./.next/types/` sin `.next/dev`).
- Carpeta `.next`: eliminada con `Remove-Item -Recurse -Force .next` antes de reconstruir.
- Resultado: `npm run check:types` pasa (sin errores). `npm run build` pasa, incluido IndexNow (HTTP 200; en producción falló con EISDIR pero el build continuó y completó).

## 4. Pruebas corregidas

### 4.1 ai-orchestrator.test.js (6 fallos corregidos)

Causa raíz: en el entorno de test no había claves de IA configuradas, por lo que `callLLM` saltaba a todos los proveedores y devolvía `null`. No existe `env.local.js` en el repositorio.

Corrección: se creó `env.local.js` con claves ficticias (TEST_KEYS.GROQ_API_KEY y TEST_KEYS.GEMINI_API_KEY) para que el módulo `src/services/ai-orchestrator.js` tenga proveedores configurados durante los tests. El módulo lo lee mediante import dinámico con top-level await.

No se cambió el orden de fallback de la IA (producción: Pollinations, DeepSeek, Gemini, OpenRouter; local: Groq, Kimi, Gemini). Los tests pasan `providers: ['groq', 'gemini']` explícitamente.

### 4.2 coder-files.test.js (1 fallo corregido)

El test `ensureTable es idempotente` fallaba porque `ensureTable()` rechaza con "Base de datos no disponible" cuando no hay `DATABASE_URL`.

Corrección: se añadió `mockDatabase` en el `beforeEach` del describe de normalización de rutas, para que la capa de datos tenga un cliente mock antes de llamar a `ensureTable()`.

### 4.3 rate-limiter.test.js (1 fallo corregido)

El test importaba `DEFAULTS`, `createRateLimiter`, `resetRateLimiter` y `getRateLimiterStats`, que el módulo no exportaba.

Corrección: se exportaron esas constantes y funciones desde `src/middleware/rate-limiter.js`. También se corrigieron:
- Código de error: `'RATE_LIMIT_EXCEEDED'` → `'rate_limited'`
- Mensaje de error: ahora incluye la palabra "espera" (coincide con `/rápido\|espera/i`)
- Cabeceras de respuesta: prefijo `x-` (ej. `x-ratelimit-limit`)
- Exención de rutas `/api/health` y `/status/health` (no se limitan)
- Cuerpo JSON del error 429 incluye `limit` y `windowMs`

Resultado final: `npm run test` → 224 pruebas, 0 fallos, 54 suites.

## 5. Verificación local

- `npm run check:types`: verde (sin errores)
- `npm run test`: 224 pasan, 0 fallan
- `npm run build`: verde (Next.js compila, TypeScript pasa, IndexNow HTTP 200)
- `http://localhost:8080/api/health`: responde `{"ok":true,"service":"numination",...}` (200)

## 6. Despliegue a producción

- `git push origin main`: exitoso, HEAD en `ce0b018`
- `npx vercel --prod`: proyecto vinculado como `trivorensupport-7695s-projects/numination`
- URL de despliegue: `https://numination-238bzp8az-trivorensupport-7695s-projects.vercel.app`
- Alias de producción: `https://numination-coral.vercel.app`
- Estado del despliegue: READY

### 6.1 Rutas verificadas en producción

| Ruta | Método | Código de respuesta | Nota |
|------|--------|---------------------|------|
| `/` | GET | 200 | OK |
| `/auth/login` | GET | 200 | OK |
| `/chat` | GET | 200 | OK |
| `/coder` | GET | 200 | OK |
| `/api/health` | GET | 200 | Responde `{"status":"ok",...}` |
| `/api/ping` | GET | 401 | Requiere sesión (comportamiento válido, no es 500) |
| `/llms.txt` | GET | 200 | OK |
| `/robots.txt` | GET | 200 | OK |
| `/sitemap.xml` | GET | 200 | OK |
| `/api/chat/stream` | GET | 401 | Sin sesión, JSON controlado (no es 500) |

Todas las rutas críticas (`/`, `/chat`, `/auth/login`, `/api/health`) responden 200.

## 7. Incidentes

- IndexNow en producción falló con `EISDIR: illegal operation on a directory, read` pero el build continuó y completó con éxito. No bloqueó el despliegue.
- `npx vercel whoami` devolvió un error de spawn (EPIPE) pero devolvió el usuario `trivoren`, por lo que la sesión estaba activa.

## 8. Pendientes (no resueltos en esta sesión)

1. **Orden de fallback de la IA**: no se cambió. Decisión pendiente del usuario si desea ajustar el orden de producción o local.
2. **Panel de profesores**: no se modificó en esta sesión.
3. **Anuncios recompensados**: no activados (regla del usuario).
4. **Rotación de claves**: pendiente si aplica.
5. **~90 archivos .bak/.backup/.conflict**: listados como candidatos a borrado en VERGA.md sección 23.3, pendiente de confirmación del usuario.
6. **IndexNow EISDIR en producción**: investigar si el script `scripts/indexnow.js` necesita manejo de directorios para no fallar en entornos de Vercel.
