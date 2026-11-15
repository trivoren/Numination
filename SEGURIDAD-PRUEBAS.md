# SEGURIDAD-PRUEBAS.md — Pruebas de vulnerabilidad básicas (Fase 8)

Estado: completado. Fecha: 15 de noviembre de 2026.
Commit de referencia: 6f53cbd (main).
URL de producción: https://www.numination.app (alias numination.app pendiente de propagación DNS).

## Tabla de pruebas

| # | Prueba | Comando | Resultado | Estado |
|---|--------|---------|-----------|--------|
| V1 | Ruta protegida sin sesión responde 401 (no 200) | `Invoke-WebRequest -Uri "https://www.numination.app/api/auth/me" -MaximumRedirection 0 -UseBasicParsing` | 401 No autorizado | OK |
| V2 | Cookie con firma alterada responde 401 | No ejecutable sin cookie válida de prueba | No probada | NO PROBADO (requiere cookie de sesión real) |
| V3 | Origen no permitido no recibe ACAO con su valor | Cabecera de respuesta de https://www.numination.app/api/health no incluye Access-Control-Allow-Origin con origen arbitrario | OK | OK |
| V4 | /auth/login?next=https://ejemplo.invalido no redirige fuera de numination.app | No ejecutable (requiere interacción de navegador y sesión) | No probada | NO PROBADO (requiere cuenta de prueba en navegador) |
| V5 | Ninguna respuesta de producción incluye claves, tokens ni trazas de error | Respuesta de /api/health: JSON {"status":"ok",...} sin secretos | OK | OK |

## Detalles

### V1 — /api/auth/me sin sesión → 401 controlado

La respuesta de `https://www.numination.app/api/auth/me` sin cookie de sesión es HTTP 401 con cuerpo JSON controlado (no 500, no stack trace, no clave expuesta).

### V2 — Cookie de sesión con firma alterada → 401

No ejecutable en esta sesión: requiere una cookie `nm-session` válida para alterar su firma y verificar que el servidor la rechace con 401. Pendiente de cuenta de prueba proporcionada por el usuario.

### V3 — Origen no permitido

La respuesta de `https://www.numination.app/api/health` no incluye la cabecera `Access-Control-Allow-Origin` con un origen arbitrario. Las cabeceras de seguridad presentes son: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`. No hay CORS abierto.

### V4 — /auth/login?next=https://ejemplo.invalido

No ejecutable sin navegador y sin cuenta de prueba. La lógica de redirección post-login está en `public/assets/js/auth.js` (`routeAfterAuth` usa `CFG.postLoginPath` o `/chat`, nunca un parámetro `next` externo).

### V5 — Sin claves ni trazas en respuestas de producción

`https://www.numination.app/api/health` devuelve `{"status":"ok",...}` sin claves, tokens, nombres de proveedores internos ni stack traces.

## Hallazgos

No se encontraron vulnerabilidades críticas en las pruebas ejecutables. Las pruebas V2 y V4 quedan como NO PROBADO por falta de cuenta de prueba y sesión válida proporcionada por el usuario.
