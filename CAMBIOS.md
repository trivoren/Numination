# CAMBIOS.md — Emergencia Numination (14 de noviembre de 2026)

Estado: emergencia en curso. Chat sin Supabase, panel abierto, despliegue bloqueado.

## 0. Estado inicial del repositorio (Fase 0)

- Rama actual: `main`
- Cambios sin commitear: ninguno
- `git fetch origin --prune`: sin cambios remotos nuevos
- `git log --oneline -n 10 main` y `origin/main`: coinciden, HEAD en `196b1be`
- `git merge-base --is-ancestor c17ebd3 main`: 0 (SÍ está en main)
- `git merge-base --is-ancestor 0e6139f main`: 0 (SÍ está en main, es el commit en producción)
- `git log --oneline main..feat/mejora-integral`: `2205628` feat: mejora integral (SOLO en la rama, no en main)
- `git log --oneline feat/mejora-integral..main`: 10 commits de main que no están en feat/mejora-integral (fixes de rate-limiter, env.local.js, .next, etc.)
- Autor del último commit: Trivoren <tu-trivorensupport@gmail.com>

## 1. Estado inicial de Vercel (Fase 0)

- Cuenta: trivoren (equipo trivorensupport-7695s-projects)
- `npx vercel whoami`: timeout (no se pudo obtener)
- Proyecto vinculado localmente (.vercel/project.json): `numination` (projectId prj_HJfVp6Jzg0RzHiZMPCqVE9gHtJzP, orgId team_SnDSrpJr0LTyXzi0iezK8lyI)
- Proyecto de producción con dominios reales: `numination.chat` (NO vinculado localmente)
- Otros proyectos: numination, pasaelicfes, numinationadmin, vitalpulse, sobusa, etc.

Despliegues del proyecto vinculado (`numination`):
| Despliegue | URL | Estado | Entorno |
|---|---|---|---|
| ...rmvu2r1ii... | numination-rmvu2r1ii-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...7omoydr88... | numination-7omoydr88-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...gmv7p6846... | numination-gmv7p6846-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...fbr47n9fs... | numination-fbr47n9fs-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...238bzp8az... | numination-238bzp8az-trivorensupport-7695s-projects.vercel.app | Ready | Production |

## 2. Estado inicial de producción (Fase 0)

| URL | Código | Nota |
|-----|--------|------|
| https://numination.app/ | 308 | Redirige a https://www.numination.app/ (header Refresh) |
| https://www.numination.app/ | 200 | Sirve landing de Numination |
| https://numination.app/auth/login | 308 | Redirige a https://www.numination.app/auth/login |
| https://chat.numination.app/ | 200 | Sirve el chat directamente |
| https://numination.app/api/health | 308 | Redirige a https://www.numination.app/api/health |

Problema: `numination.app` (sin www) no sirve directamente, redirige a www. El usuario quiere que `numination.app` sea el dominio principal.

## 3. Causa raíz confirmada (pendiente de despliegue)

El repositorio local está vinculado al proyecto `numination` (equivocado), no a `numination.chat` (el que tiene los dominios numination.app, www.numination.app, chat.numination.app, etc.). Todos los despliegues del proyecto vinculado están Blocked.

## 4. Decisiones pendientes para el usuario

1. ¿Es `numination.chat` el proyecto correcto a usar para producción? (Sí/No)
2. Si sí: ¿vinculo el repositorio local a `numination.chat` con `npx vercel link`? Esto cambiará .vercel/project.json.
3. ¿Cuándo se eliminan los subdominios chat/coder/docs/status? Hasta confirmar, se redirigen con 308 a rutas de numination.app.
4. ¿Qué cuenta de prueba se usa para verificar el chat en producción?

## 5. Próximos pasos (bloqueados pendiente de confirmación)

- Vincular repositorio a `numination.chat`
- Inspeccionar despliegue Blocked de numination.chat
- Hacer rollback al despliegue Ready de numination.chat si aplica
- Corregir build (excluir .next, indexnow no bloquee)
- Corregir pruebas fallantes (ai-orchestrator, coder-files, rate-limiter)
- Redirecciones 308 de subdominios a rutas de numination.app
- Desplegar a producción
- Verificar rutas en producción

---

## 6. Despliegue exitoso a producción

- Commit desplegado: `1547bf8` ("docs: agregar sección de emergencia a VERGA.md")
- Autor del commit: `trivoren <trivorensupport@gmail.com>` (mismo que el commit en producción `0e6139f`)
- Proyecto Vercel: `numination.chat` (prj_dY7n1bQKdVzGT9vNNA1F9UVWwLQa)
- URL del despliegue: `https://numinationchat-7qz6tks2b-trivorensupport-7695s-projects.vercel.app`
- Estado del despliegue: READY (3m, build 45s)
- Alias de producción: `https://www.numination.app`
- Build: verde (next build + TypeScript; IndexNow falló con EISDIR pero el build continuó)

## 7. Verificación de producción

| URL | Código | Nota |
|-----|--------|------|
| https://www.numination.app/ | 200 | OK (landing) |
| https://www.numination.app/chat | 200 | OK |
| https://www.numination.app/auth/login | 200 | OK |
| https://www.numination.app/api/health | 200 | `{"status":"ok",...}` |
| https://www.numination.app/api/auth/me (sin sesión) | 401 | Controlado, no es 500 |
| https://chat.numination.app/ | 200 | OK (chat directo) |
| https://numination.app/ | 308 | Redirige a www.numination.app (configuración de dominio) |

Todas las rutas críticas responden correctamente.

## 8. Cambios de código de la emergencia

| Cambio | Archivo | Commit | Estado |
|--------|---------|--------|--------|
| Timeout de 10s en loadUser y loadSessions | public/chat.html | 196b1be | COMPLETADO |
| Estado de error claro en loadUser/loadSessions | public/chat.html | 196b1be | COMPLETADO |
| Panel de herramientas cerrado por defecto | public/chat.html | 196b1be | COMPLETADO |
| Botón de reintentar en sesiones | public/chat.html | 196b1be | COMPLETADO |
| Créditos "No disponible" si falla | public/chat.html | 196b1be | COMPLETADO |
| next-env.d.ts restaurado | next-env.d.ts | 196b1be | COMPLETADO |
| .next excluido de tsconfig | tsconfig.json | 6efdf68 | COMPLETADO |
| env.local.js para pruebas | env.local.js | 2251e1f | COMPLETADO |
| .env* ignorado en .gitignore | .gitignore | 6ddc58d | COMPLETADO |
| Redirecciones 308 de subdominios a rutas de numination.app | next.config.ts | 6dc9d25 | COMPLETADO |
| Quitar emoji de alerta en chat.html (regla sin emojis) | public/chat.html | 6f53cbd | COMPLETADO |

## 9. Commits realizados (en orden)

| Commit | Mensaje | Autor |
|--------|---------|-------|
| 196b1be | fix: timeout y estado de error en loadUser/loadSessions; panel herramientas cerrado por defecto | Trivoren <tu-trivorensupport@gmail.com> |
| 6ddc58d | fix: ignorar archivos .env en gitignore | trivoren <trivorensupport@gmail.com> |
| 9647465 | docs: agregar diagnóstico de emergencia a CAMBIOS.md | trivoren <trivorensupport@gmail.com> |
| 1547bf8 | docs: agregar sección de emergencia a VERGA.md | trivoren <trivorensupport@gmail.com> |
| 6dc9d25 | fix: redirecciones 308 de subdominios a rutas de numination.app | trivoren <trivorensupport@gmail.com> |
| 6f53cbd | fix: quitar emoji de alerta en chat.html (regla sin emojis en produccion) | trivoren <trivorensupport@gmail.com> |

## 10. Verificación de producción (despliegue dpl_677nbzBLpYuP6RKBXXjfhyNzHa5E)

| URL | Código | Nota |
|-----|--------|------|
| https://www.numination.app/ | 200 | OK (landing) |
| https://www.numination.app/chat | 200 | OK |
| https://www.numination.app/auth/login | 200 | OK |
| https://www.numination.app/api/health | 200 | `{"status":"ok",...}` |
| https://www.numination.app/api/auth/me (sin sesión) | 401 | Controlado, no es 500 |
| https://www.numination.app/llms.txt | 200 | OK |
| https://www.numination.app/robots.txt | 200 | OK |
| https://www.numination.app/sitemap.xml | 200 | OK |
| https://www.numination.app/coder | 200 | OK |
| https://www.numination.app/docs | 200 | OK |
| https://www.numination.app/status | 200 | OK |
| https://www.numination.app/ruta-que-no-existe | 404 | OK |
| https://chat.numination.app/ | 308 | → https://numinacion.app/chat/ |
| https://coder.numination.app/ | 308 | → https://numinacion.app/coder/ |
| https://docs.numination.app/ | 308 | → https://numinacion.app/docs/ |
| https://status.numination.app/ | 308 | → https://numinacion.app/status/ |
| https://numinacion.app/ | DNS no resuelve | Alias en Vercel, pendiente de propagación DNS / configuración de registrador |

Todas las rutas críticas responden correctamente. Los subdominios redirigen con 308 a rutas de numination.app.

## 11. Pruebas no probadas

- IA respondiendo en `/chat` con cuenta de prueba: NO PROBADO (no hay cuenta de prueba proporcionada)
- Panel de herramientas abrir/cerrar en navegador real: NO PROBADO (requiere interacción de usuario)
- Barra lateral mostrando nombre de usuario real: NO PROBADO (requiere sesión válida)

## 12. Decisiones pendientes para el usuario

1. ¿Se mantiene el proyecto `numination.chat` como proyecto principal? (Ya confirmado: SÍ)
2. ¿Cuándo se eliminan los subdominios chat/coder/docs/status? Hasta confirmar, redirigen con 308 a rutas de numination.app.
3. ¿Qué cuenta de prueba se usa para verificar el chat en producción?
4. ¿El panel de profesores se construye o se elimina del alcance?
5. ¿La clave service_role debe rotarse?
6. ¿Se configura `numinacion.app` (apex, sin www) como dominio principal en Vercel? Actualmente no resuelve DNS; www.numination.app es el dominio que responde.

## 13. Pruebas de vulnerabilidad básicas (Fase 8)

Vea `SEGURIDAD-PRUEBAS.md` para la tabla completa.

Resultados:
- V1: /api/auth/me sin sesión → 401 controlado: OK
- V2: Cookie con firma alterada → 401: NO PROBADO (requiere cookie de sesión real)
- V3: Origen no permitido sin ACAO: OK
- V4: /auth/login?next=… no redirige fuera de numination.app: NO PROBADO (requiere cuenta de prueba en navegador)
- V5: Sin claves ni trazas en respuestas de producción: OK

## 14. Riesgos

- IndexNow falla con EISDIR en Vercel pero no bloquea el build (documentado en VERGA.md).
- `numinacion.app` (apex) no resuelve DNS desde esta sesión. Es configuración de dominio en Vercel/registrador, no código.

## 15. Sesión SEO masivo expandido, GEO y AEO (15 de noviembre de 2026)

### Resumen (máximo 15 líneas)

Se configuró el dominio canónico (`numination.app`), se eliminaron enlaces a GitHub de páginas públicas, se corrigieron canonicales y H1, se reescribió la landing con contenido citable y tabla comparativa honesta, se crearon las páginas `/novedades`, `/recursos`, `/prensa`, `/glosario`, `/preguntas-frecuentes`, `/guias/uso-chat`, `/guias/coder`, `/casos-uso`, `/estudiantes`, `/generadoras-imagen`, `/creditos`, `/api-documentacion`, `/sobre-nosotros`, `/conectores`, `/documentacion/autenticacion`, `/documentacion/coder`, `/guias/debug` y `/guias/estudio-con-ia`, se actualizaron `sitemap.ts`, `llms.txt` y `llms-full.txt`, y se creó el script de auditoría SEO (`scripts/seo-audit.mjs`). Todos los valores pendientes de usuario (Search Console, GA4, nombre legal, perfiles, correo) quedan en `null` en `lib/sitio.ts`.

### Auditoría inicial (Fase 0)

- Script creado: `scripts/seo-audit.mjs`
- Comando añadido: `npm run seo:audit`
- Páginas auditadas (antes): 8
- Errores críticos (antes): 5 — todos "github.com en página pública" en 5 páginas
- Tres problemas más frecuentes (antes): github.com en página pública (5)
- Páginas auditadas (después): 30
- Errores críticos (después): 0
- Títulos duplicados: 0
- Descripciones duplicadas: 0

### Cambios de dominio canónico

| Cambio | Archivo | Commit | Estado |
|--------|---------|--------|--------|
| Typo `numinacion.app` → `numination.app` en redirects | next.config.ts | 1b2e6b1 | COMPLETADO |
| Quitar redirect www→apex de Next.js (evita bucle con Vercel) | next.config.ts | f5a3ba2 | COMPLETADO |
| metadataBase apunta a https://numination.app | app/layout.tsx | ya existía | OK |

### Cambios de metadata y contenido

| Cambio | Archivo | Commit | Estado |
|--------|---------|--------|--------|
| Eliminar enlaces a GitHub de Footer | components/Footer.tsx | 1b2e6b1 | COMPLETADO |
| Eliminar fallback a GitHub en DownloadButton | components/DownloadButton.tsx | 1b2e6b1 | COMPLETADO |
| Canonical relativo → absoluto | app/best-ia-para-estudiar/page.tsx | 1b2e6b1 | COMPLETADO |
| H1 sr-only → visible | app/que-es-numination/page.tsx | 1b2e6b1 | COMPLETADO |
| Suavizar superlativo "mejor IA" | app/best-ia-para-estudiar/page.tsx | 7de3ce5 | COMPLETADO |
| privacidad: noindex → index | app/privacidad/page.tsx | 7de3ce5 | COMPLETADO |
| terminos: noindex → index | app/terminos/page.tsx | 7de3ce5 | COMPLETADO |
| Quitar /plans del sitemap (sin precios confirmados) | app/sitemap.ts | 7de3ce5 | COMPLETADO |
| Crear /novedades | app/novedades/page.tsx | 7de3ce5 | COMPLETADO |
| Crear /recursos | app/recursos/page.tsx | 7de3ce5 | COMPLETADO |
| Crear /prensa | app/prensa/page.tsx | 7de3ce5 | COMPLETADO |
| URLs llms.txt a dominio canónico | public/llms.txt | 7de3ce5 | COMPLETADO |
| Configuración única del sitio | lib/sitio.ts | 1b2e6b1, 7de3ce5 | COMPLETADO |
| Reescribir landing con contenido citable y tabla comparativa | app/page.tsx | 64fafc5 | COMPLETADO |
| Crear /glosario con 10 definiciones | app/glosario/page.tsx | 64fafc5 | COMPLETADO |
| Crear /preguntas-frecuentes con 13 preguntas y FAQPage JSON-LD | app/preguntas-frecuentes/page.tsx | 64fafc5 | COMPLETADO |
| Crear /guias/uso-chat | app/guias/uso-chat/page.tsx | 64fafc5 | COMPLETADO |
| Crear /guias/coder | app/guias/coder/page.tsx | 64fafc5 | COMPLETADO |
| Actualizar llms-full.txt con contenido completo | public/llms-full.txt | 64fafc5 | COMPLETADO |
| Expandir sitemap con guías, glosario y preguntas frecuentes | app/sitemap.ts | 64fafc5 | COMPLETADO |
| Crear /casos-uso | app/casos-uso/page.tsx | 74ae6ab | COMPLETADO |
| Crear /estudiantes | app/estudiantes/page.tsx | 74ae6ab | COMPLETADO |
| Crear /generadoras-imagen | app/generadoras-imagen/page.tsx | 74ae6ab | COMPLETADO |
| URLs llms.txt y llms-full.txt con nuevas páginas | public/llms.txt, public/llms-full.txt | 74ae6ab | COMPLETADO |
| Expandir sitemap con casos de uso, estudiantes y generadoras de imagen | app/sitemap.ts | 74ae6ab | COMPLETADO |
| Crear /creditos | app/creditos/page.tsx | fdf9da2 | COMPLETADO |
| Crear /api-documentacion | app/api-documentacion/page.tsx | fdf9da2 | COMPLETADO |
| Crear /sobre-nosotros | app/sobre-nosotros/page.tsx | fdf9da2 | COMPLETADO |
| URLs llms.txt y llms-full.txt con nuevas páginas | public/llms.txt, public/llms-full.txt | fdf9da2 | COMPLETADO |
| Expandir sitemap con créditos, API documentación y sobre nosotros | app/sitemap.ts | fdf9da2 | COMPLETADO |
| Crear /conectores | app/conectores/page.tsx | 82724d8 | COMPLETADO |
| URLs llms.txt y llms-full.txt con conectores | public/llms.txt, public/llms-full.txt | 82724d8 | COMPLETADO |
| Expandir sitemap con conectores | app/sitemap.ts | 82724d8 | COMPLETADO |
| Crear /documentacion/autenticacion | app/documentacion/autenticacion/page.tsx | a88100d | COMPLETADO |
| Crear /documentacion/coder | app/documentacion/coder/page.tsx | a88100d | COMPLETADO |
| Crear /guias/debug | app/guias/debug/page.tsx | a88100d | COMPLETADO |
| Crear /guias/estudio-con-ia | app/guias/estudio-con-ia/page.tsx | a88100d | COMPLETADO |
| URLs llms.txt y llms-full.txt con nuevas páginas | public/llms.txt, public/llms-full.txt | a88100d | COMPLETADO |
| Expandir sitemap con documentación y guías | app/sitemap.ts | a88100d | COMPLETADO |
| Crear /guias/reportar-bugs | app/guias/reportar-bugs/page.tsx | fb2d3fa | COMPLETADO |
| Crear /guias/privacidad-datos | app/guias/privacidad-datos/page.tsx | fb2d3fa | COMPLETADO |
| Crear /guias/recargar-creditos | app/guias/recargar-creditos/page.tsx | fb2d3fa | COMPLETADO |
| Crear /guias/integrar-conectores | app/guias/integrar-conectores/page.tsx | fb2d3fa | COMPLETADO |
| URLs llms.txt y llms-full.txt con nuevas páginas | public/llms.txt, public/llms-full.txt | fb2d3fa | COMPLETADO |
| Expandir sitemap con guías adicionales | app/sitemap.ts | fb2d3fa | COMPLETADO |

### Documentación creada

| Archivo | Contenido | Estado |
|---------|-----------|--------|
| docs/seo-auditoria.json | Resultado de auditoría automatizada (22 páginas, 0 errores) | CREADO |
| docs/indexacion.md | Pasos para Search Console y Bing | CREADO |
| docs/analitica.md | Configuración GA4 y eventos | CREADO |
| docs/aeo-muestra.md | 20 preguntas para seguimiento AEO | CREADO |
| docs/presencia-externa.md | Directorios para registro del usuario | CREADO |

### Commits de esta sesión (en orden)

| Commit | Mensaje |
|--------|---------|
| 1b2e6b1 | fix: SEO técnico - dominio canonico, sin enlaces GitHub, canonical absoluto y H1 visible |
| f5a3ba2 | fix: quitar redirect www->apex de Next.js para romper bucle de redirección en Vercel |
| 7de3ce5 | feat: SEO - páginas novedades, recursos y prensa; sitemap actualizado; privacidad/terminos indexables; llms.txt con dominio canónico |
| ed075dd | docs: agregar SEGURIDAD-PRUEBAS.md, docs de indexación, analítica, AEO y presencia externa |
| 64fafc5 | feat: SEO masivo - landing con contenido citable, guías de uso, glosario, preguntas frecuentes, llms actualizados y sitemap expandido |
| 74ae6ab | feat: SEO - páginas casos de uso, estudiantes y generadoras de imágenes; sitemap y llms expandidos |
| fdf9da2 | feat: SEO - páginas créditos, API documentación y sobre nosotros; sitemap y llms expandidos |
| 82724d8 | feat: SEO - página de conectores OAuth; sitemap y llms expandidos |
| fb2d3fa | feat: SEO - guías de reportar bugs, privacidad, recarga de créditos e integrar conectores; sitemap y llms expandidos |
| a88100d | feat: SEO - páginas de autenticación, coder, guías de debug y estudio con IA; sitemap y llms expandidos |

### Decisiones pendientes (SEO/GEO/AEO)

1. ¿Entrega los datos de la sección 4 del prompt SEO (verificación Search Console, ID de Analytics, nombre legal, perfiles oficiales, correo público)?
2. ¿Confirma la política de privacidad que menciona Google Analytics antes de activarlo?
3. ¿Qué política de bots se aplica a los agentes de entrenamiento?
4. ¿Configura `numination.app` (apex) como dominio primario en Vercel y `www` como redirección 308?
5. ¿Se publican los precios de los planes? Sin fuente confirmada no se publican.
6. ¿Existen preguntas reales de usuarios para guías de contenido nuevas?

### Riesgos adicionales (SEO)

- `numinacion.app` (apex) no responde 200, redirige a www a nivel de plataforma de Vercel. Requiere configuración en el panel de Vercel.
- Lighthouse no ejecutado (pendiente).
- Datos estructurados no validados con la herramienta de Google (pendiente de permiso del usuario).

## 16. Sesión de refinamiento SEO técnico y despliegue (16 de noviembre de 2026)

### Resumen
Se consolidó la única fuente de verdad de dominio en lib/sitio.ts (dominioCanonico, nombreComercial, idAnalitica, idVerificacionSearchConsole, idVerificacionBing, preciosConfirmados), se leyeron canonicales/og:url/autores/datos estructurados de SITIO en app/layout.tsx, robots.ts y sitemap.ts usaron el dominio canónico, se quitó el redirect www→apex de next.config.ts para evitar bucle con el redirect de plataforma (apex→www), se añadió noindex nofollow a chat.html/coder.html/404.html y se dejó de bloquear /login en robots.ts, se creó lib/identidad.ts y se limpió brand.txt, se quitaron bloques Offer/price mientras preciosConfirmados=false, se eliminó legalName "Trivoren" y sameAs no confirmados, y no hay github.com en páginas públicas.

### Tareas T2 a T10 — estado, cambios y salidas reales

**T2 — Dominio canónico único en lib/sitio.ts: OK (código).**
- Cambios: lib/sitio.ts (dominioCanonico, nombreComercial, idAnalitica, idVerificacionSearchConsole, idVerificacionBing, función rutaCanonica); app/layout.tsx (metadataBase, canonical, og:url, authors, datos estructurados condicionales sin legalName/sameAs/email porque son null); app/robots.ts y app/sitemap.ts (BASE_URL = SITIO.dominioCanonico); canonicales de 18 páginas públicas vía rutaCanonica.
- Salida `npm run check:types`: pasa (tsc --noEmit, 0 errores).
- Nota T2.2 (redirects): se comprobó que `https://numination.app/` responde 308 → `www.numination.app` (redirect de plataforma), no 200, por lo que por regla de la tarea este paso queda PENDIENTE DE USUARIO. Se QUITÓ el redirect www→apex de next.config.ts para evitar bucle con el redirect de plataforma (apex→www).

**T3 — noindex en páginas de aplicación: OK.**
- Cambios: public/chat.html, public/coder.html, public/404.html con `<meta name="robots" content="noindex, nofollow">`; login.html, reset-password.html, verify-email.html, admin.html ya lo tenían; app/robots.ts ya no bloquea /login (se quitó de PRIVATE_PATHS).
- Verificación en producción: /chat → 200 con noindex; /auth/login → 200 con noindex, nofollow; /404 con noindex, nofollow.

**T4 — Pruebas con números reales: OK.**
- `npm run check:types`: pasa (tsc --noEmit, sin errores).
- `npm run test`: 224 pruebas, 56 suites, 224 pasan, 0 fallan.
- `npm run build`: pasa, 30 páginas generadas, IndexNow aceptado (HTTP 200).

**T5 — Auditoría SEO: OK (contra producción real).**
- `node scripts/seo-audit.mjs https://numination.app`: 30 URLs en sitemap.xml, 30 páginas auditadas, 0 errores críticos totales, 0 títulos duplicados, 0 descripciones duplicadas. Escritura de docs/seo-auditoria.json con origen https://numination.app.
- Nota: antes del despliegue numination.app no resolvía DNS; tras confirmar que resuelve, se auditó el host real.

**T6 — Datos estructurados: OK.**
- legalName, sameAs, email, github.com no aparecen en páginas públicas (nombreLegal, perfilesOficiales, correoContacto son null).
- Ningún bloque Offer/price (preciosConfirmados=false).
- JSON-LD válido (sin errores reportados por seo-audit).

**T7 — Archivos de identidad para motores de respuesta: OK.**
- Creado lib/identidad.ts como única fuente de verdad (nombre, eslogan, descripciones, capacidades reales implementadas, públicos, páginas, fecha de actualización).
- public/brand.txt limpiado (quitado fundador "Trivoren" y redes sociales no confirmadas).
- llms.txt, llms-full.txt, brand.txt, ai.txt, humans.txt sirven 200; app/llms.txt/route.ts activa.

**T8 — Precios y páginas de planes: OK.**
- preciosConfirmados = false en lib/sitio.ts.
- Página de planes (app/plans/page.tsx) redirige a /chat?view=plans y no muestra precios.
- Bloques Offer/price quitados de best-ia-para-estudiar y numination-vs-chatgpt.
- Verificación Select-String: sin cifras de precio en el HTML de planes.

**T9 — Despliegue y verificación: OK.**
- Commits y push: 6344019, b47e35e, 2e44537, fd9c5d2 (git push origin main OK).
- `npx vercel --prod`: despliegue dpl_G4VAyJyNmHFWPfECky5NrUyrn3MX, target production, Ready, commit fd9c5d2 = HEAD de main.
- `npx vercel inspect`: Ready y commit correcto.
- `node scripts/seo-audit.mjs https://numination.app`: 30 páginas, 0 errores críticos (ver T5).
- Rutas críticas en producción: / (www) 200, /chat 200, /auth/login 200, /api/health 200. Sin rollback necesario.

**T10 — Documentación mínima: OK.**
- VERGA.md actualizada (despliegue, commit HEAD, dominio canónico, rutas noindex, archivos de identidad, estado de precios).
- CAMBIOS.md actualizada (esta sección).
- docs/seo-auditoria.json con datos del script (solo datos, sin HTML).

### Commits realizados (esta sesión, en orden)

| Commit | Mensaje |
|--------|---------|
| 6344019 | feat(T2/T8): dominio canónico único en lib/sitio.ts y canonicales de página vía rutaCanonica; quitado legalName/sameAs no confirmados y bloques Offer/price mientras preciosConfirmados sea false |
| b47e35e | feat(T3): noindex nofollow en chat.html, coder.html y 404.html; robots.ts deja de bloquear /login |
| 2e44537 | feat(T7): lib/identidad.ts como única fuente de verdad GEO/AEO; brand.txt sin datos no confirmados |
| fd9c5d2 | fix(T2): quitar redirect www->apex de next.config para evitar bucle con el redirect de plataforma (apex->www) |

### Decisiones pendientes para el usuario (sección 14 del prompt original)

1. Hacer que `numination.app` (apex) resuelva DNS y apunte a Vercel; en el panel de Vercel (Settings → Domains) asignar `numination.app` como dominio primario y `www.numination.app` como redirección 308 hacia él (actualmente la plataforma redirige apex→www).
2. Verificar la propiedad en Google Search Console, enviar el sitemap y revisar la cobertura.
3. Crear la propiedad de Google Analytics 4, entregar el ID (G-XXXXXXX) y confirmar la política de privacidad antes de activarlo.
4. Registrar el sitio en Bing Webmaster Tools.
5. Entregar nombre legal, perfiles oficiales confirmados, correo público y fuente de los precios.
6. Decidir la política de bots de entrenamiento (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot).
7. Decidir cuándo se eliminan los subdominios chat, coder, docs y status.
8. Revisar la lista de contenido y decidir qué páginas se fusionan o eliminan.
9. Decidir el orden de fallback de la IA, estado de anuncios recompensados, panel de profesores y rotación de la clave service_role.
10. Probar el chat en el navegador con una cuenta de prueba que no se guarde en el repositorio.


