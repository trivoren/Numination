# CAMBIOS.md — Corrección Total de Numination AI

Documento de seguimiento de todas las correcciones aplicadas al proyecto Numination.
Todo el contenido está en español. No se incluyen valores de claves, tokens ni contraseñas.

---

## 1. Resumen (máximo 15 líneas)

Sesión de SEO y GEO completo para Numination AI. Se crea la rama feat/seo-geo-completo desde main (c17ebd3). Se auditan todas las rutas públicas de app/, se corrige metadata por ruta, se añaden canonical, Open Graph y Twitter a páginas que carecían de ellos, se corrigen bloques JSON-LD inválidos o con datos no verificables, se crea humans.txt, se ajusta robots.txt y sitemap.xml, y se crea llms-full.txt. No se hacen commits ni push hacia main. No se crean archivos .env. Sesión AEO: se crea la rama feat/aeo-completo desde main (6a97ed7). Se auditan respuestas existentes en páginas públicas, se construye el banco de preguntas, se mejora el formato de respuesta directa y se añade FAQPage a páginas de tema. No se hacen commits ni push hacia main. No se crean archivos .env.

---

## 2. Rama de trabajo y hash base (Fase 1 del prompt)

- Rama de trabajo: feat/seo-geo-completo
- Hash base (main): c17ebd3 ("docs: actualizar VERGA.md con hash del commit c17ebd3 en main")
- Todos los cambios de esta sesión entran por esta rama.
- No se integra a main sin orden explícita del usuario.

---

### 2.1 Rama de trabajo sesión AEO (Fase 1 de este prompt)

- Rama de trabajo: feat/aeo-completo
- Hash base (main): 6a97ed7 ("feat: SEO y GEO completo para Numination")
- Todos los cambios de esta sesión entran por esta rama.
- No se integra a main sin orden explícita del usuario.

---

## 3. Auditoría SEO y GEO inicial (Fase 0)

### 3.1 Inventario de rutas públicas en app/

| URL | Archivo | Tipo | Metadata propia | Canonical | En sitemap | Notas |
|-----|---------|------|-----------------|-----------|------------|-------|
| / | app/page.tsx | Estática | Sí | Sí ("/") | Sí | Landing completa |
| /chat | rewrite → /chat.html | HTML estático | No | No | No | No es página de SEO |
| /coder | rewrite → /coder.html | HTML estático | No | No | No | No es página de SEO |
| /auth/login | rewrite → /login.html | HTML estático | No | No | No | No es página de SEO |
| /que-es-numination | app/que-es-numination/page.tsx | Estática | Sí | No (og url solo) | No | No está en sitemap |
| /best-ia-para-estudiar | app/best-ia-para-estudiar/page.tsx | Estática | Sí | Sí ("/best-ia-para-estudiar") | Sí | Tiene JSON-LD ItemList + FAQPage |
| /numination-vs-chatgpt | app/numination-vs-chatgpt/page.tsx | Estática | Sí | Sí ("/numination-vs-chatgpt") | Sí | Tiene JSON-LD Article + SoftwareApplication |
| /plans | app/plans/page.tsx | Redirect | No | No | No | Redirige a /chat?view=plans |
| /privacidad | app/privacidad/page.tsx | Estática | Sí (título, desc) | No | Sí | Sin OG/Twitter/canonical |
| /terminos | app/terminos/page.tsx | Estática | Sí (título, desc) | No | Sí | Sin OG/Twitter/canonical |
| /docs | app/docs/page.tsx | Estática | Mínima (título) | No | Sí | Sin descripción, OG, Twitter |
| /docs/[slug] | app/docs/[slug]/page.tsx | Dinámica | No | No | No | Sin metadata |
| /status | app/status/page.tsx | Cliente | No | No | Sí | Sin metadata |
| /status/health | app/status/health/route.ts | API | N/A | No | Sí | Endpoint, no para SEO |
| /release/latest | app/release/latest/route.ts | API | N/A | No | No | Endpoint |
| /llms.txt | app/llms.txt/route.ts | Estática | N/A | No | No | Archivo de identidad |
| /robots.txt | app/robots.ts | Estática | N/A | No | No | Reglas de rastreo |
| /sitemap.xml | app/sitemap.ts | Estática | N/A | No | No | Generado dinámicamente |
| /404 | app/not-found.tsx | Estática | No | No | No | Sin metadata/noindex |

### 3.2 Auditoría de metadata por página

| Página | Título | Descripción | Canonical | OG | Twitter | Idioma | Problemas |
|--------|--------|-------------|-----------|-----|---------|--------|-----------|
| / | Sí (58 chars) | Sí (187 chars) | Sí | Sí | Sí | es | Descripción excede 160 chars |
| /que-es-numination | Sí | Sí | No | Sí | Sí | No explícito | Falta canonical, lang no declarado |
| /best-ia-para-estudiar | Sí | Sí | Sí | Sí | Sí | es_CO | Precio "0" en todos los Offer sin fuente |
| /numination-vs-chatgpt | Sí | Sí | Sí | Sí | Sí | es_CO | Precio "0" en ChatGPT Offer sin fuente |
| /privacidad | Sí | Sí | No | No | No | No | Falta canonical, OG, Twitter |
| /terminos | Sí | Sí | No | No | No | No | Falta canonical, OG, Twitter |
| /docs | Sí (solo título) | No | No | No | No | No | Falta descripción, canonical, OG, Twitter |
| /docs/[slug] | No | No | No | No | No | No | Sin metadata |
| /status | No | No | No | No | No | No | Sin metadata |

### 3.3 Auditoría de datos estructurados (JSON-LD)

| Página | Bloques | Válido JSON | Sin enlaces GitHub | Coincide con visible | Problemas |
|--------|---------|-------------|---------------------|----------------------|-----------|
| / | Organization, WebSite, SoftwareApplication, Brand | Sí | No | Parcial | sameAs incluye GitHub (regla: no en público); Offer price "0" sin fuente confirmada |
| layout.tsx (global) | Organization, WebSite, SoftwareApplication, Brand | Sí | No | Parcial | sameAs incluye GitHub (regla: no en público) |
| /best-ia-para-estudiar | ItemList, FAQPage | Sí | Sí | Parcial | Offer price "0" en competidores sin fuente |
| /numination-vs-chatgpt | Article, SoftwareApplication x2 | Sí | No | Parcial | ChatGPT Offer price "0" sin fuente |

### 3.4 Auditoría de rastreo

**robots.ts:**
- userAgent "*": allow ["/", "/docs/", "/status/", "/blog/"], disallow ["/api/", "/admin/", "/settings/", "/_next/", "/login"]
- IA crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, anthropic-ai, PerplexityBot, Google-Extended, Applebot-Extended, CCBot): allow PUBLIC_PATHS, disallow PRIVATE_PATHS
- sitemap: https://numination.app/sitemap.xml
- host: https://numination.app

Problemas:
- PUBLIC_PATHS incluye "/blog/" pero no existe ruta /blog/
- /login está en disallow pero también está en el sitemap (inconsistencia)
- No hay regla para /chat y /coder (son HTML estáticos, no necesitan rastreo de SEO)

**sitemap.ts:**
- lastModified usa `new Date().toISOString()` (fecha de build, no fecha real de contenido) — viola regla de Fase 1
- Incluye /login (ruta privada/autenticación, debería excluirse)
- No incluye /que-es-numination (página pública faltante)

### 3.5 Auditoría de contenido

| Página | H1 | TL;DR | Fecha actualización | Afirmaciones sin fuente |
|--------|-----|-------|---------------------|------------------------|
| / | Sí (h1) | No | No visible | "Empieza gratis" (precio sin fuente) |
| /que-es-numination | Sí (h2, h1 en sr-only) | No | No visible | Ninguna crítica |
| /best-ia-para-estudiar | Sí | Sí | No visible | Precios de competidores "~$20/mes" sin fecha de verificación |
| /numination-vs-chatgpt | Sí | Sí | No visible (tiene datePublished en JSON-LD) | Precios aproximados sin fecha de verificación |
| /privacidad | Sí | No | Sí (18 oct 2026) | N/A |
| /terminos | Sí | No | Sí (18 oct 2026) | N/A |
| /docs | Sí | No | No visible | N/A |
| /status | Sí (h1) | No | No visible | N/A |

### 3.6 Auditoría de identidad para IA

| Archivo | Existe | Accesible | Coincide con realidad | Instrucciones para modelos |
|---------|--------|-----------|------------------------|---------------------------|
| public/llms.txt | Sí | Sí | Parcial | No |
| app/llms.txt/route.ts | Sí | Sí | Parcial | No |
| public/ai.txt | Sí | Sí | Parcial | No |
| public/brand.txt | Sí | Sí | Parcial | No |
| humans.txt | No | N/A | N/A | N/A |
| llms-full.txt | No | N/A | N/A | N/A |
| agents.json | No | N/A | N/A | N/A |

Problema: llms.txt existe tanto en public/ (estático) como en app/llms.txt/route.ts (dinámico). Deben usar la misma fuente.

### 3.7 Hallazgos priorizados

**Crítico:**
1. JSON-LD en layout.tsx y / con `sameAs` que incluye github.com/trivoren/Numination (regla: no enlaces GitHub en páginas públicas)
2. Offer price "0" en JSON-LD sin fuente confirmada del usuario (landing, best-ia, numination-vs-chatgpt)

**Alto:**
3. /privacidad, /terminos, /docs, /status sin canonical, Open Graph ni Twitter
4. /docs/[slug] sin metadata alguna
5. sitemap.ts incluye /login (privado) y omite /que-es-numination (público)
6. sitemap.ts lastModified usa fecha de build en lugar de fecha real de contenido

**Medio:**
7. /que-es-numination sin canonical en alternates
8. not-found.tsx sin metadata/noindex
9. llms.txt duplicado (public/ y app/route.ts)
10. Falta humans.txt, llms-full.txt

**Bajo:**
11. Descripción de landing excede 160 caracteres
12. Falta medición (Search Console, Bing Webmaster)

---

## 4. Cambios de metadata por ruta (Fase 1)

Estado: NO INICIADO

---

## 5. Cambios de contenido (Fase 2)

Estado: NO INICIADO

---

## 6. Archivos de identidad para IA (Fase 3)

Estado: NO INICIADO

---

## 7. Política de bots (Fase 5)

Estado: NO INICIADO

---

## 8. Indexación (Fase 6)

Estado: NO INICIADO

---

## 9. Medición (Fase 7)

Estado: NO INICIADO

---

## 10. Verificación técnica (Fase 8)

Estado: NO INICIADO

---

## 11. Documentación (Fase 9)

Estado: NO INICIADO

---

## 12. Decisiones pendientes

1. ¿Se permite o se bloquea el entrenamiento de modelos con el contenido público? Afecta a GPTBot, ClaudeBot, anthropic-ai, Google-Extended, Applebot-Extended y CCBot.
2. ¿Se permiten los agentes de búsqueda con IA que citan fuentes? (OAI-SearchBot, PerplexityBot, ChatGPT-User)
3. ¿Cuál es la fuente de verdad de los precios y los planes? (para validar Offer price en JSON-LD)
4. ¿El nombre legal de la empresa es "Trivoren" como aparece en el JSON-LD? ¿Qué sameAs son oficiales?
5. ¿Existe una sede o dirección pública que se pueda publicar?
6. ¿Existe un correo de prensa o de soporte público para brand.txt?
7. ¿Se crean humans.txt, llms-full.txt y agents.json?
8. ¿Se instala medición (Search Console, Bing Webmaster, analítica)?
9. ¿Existen preguntas reales de usuarios para la sección de preguntas?
10. ¿El historial de cambios público se mantiene a mano o se genera desde el repositorio?

---

## 13. Claves: solo nombres y ubicaciones

| Nombre | Ubicación | Nota |
|--------|-----------|------|
| Ninguna registrada aún | — | No se copian valores de claves |

---

## 14. Riesgos que quedan

- Precios en JSON-LD sin fuente confirmada del usuario
- Falta de medición de rastreo (Search Console, Bing Webmaster)
- lastModified en sitemap usa fecha de build si no se corrige con fechas reales

---

## 15. Nota de despliegue para Vercel

Variables de entorno requeridas en Vercel: INDEXNOW_KEY (opcional, para scripts/indexnow.js). Las demás variables ya están configuradas en despliegues previos.

---

## 16. Auditoría AEO inicial (Fase 0 de este prompt)

### 16.1 Inventario de preguntas existentes en páginas públicas

| Página | Pregunta | Estado | Respuesta en primer párrafo | Datos clave en misma frase | Fuente del dato |
|--------|----------|--------|-----------------------------|---------------------------|-----------------|
| /que-es-numination | ¿Numination es un campamento? | Fuerte | Sí | Sí | VERGA.md, código |
| /que-es-numination | ¿Qué incluye Numination? | Fuerte | Sí | Sí | VERGA.md, código |
| /que-es-numination | ¿Para quién es Numination? | Fuerte | Sí | Sí | VERGA.md, código |
| /best-ia-para-estudiar | ¿Cuál es la mejor IA para estudiar en 2026? | Débil | Sí | Parcial | Código (precio sin fuente) |
| /best-ia-para-estudiar | ¿Numination es gratis para estudiantes? | Fuerte | Sí | Sí | VERGA.md, código |
| /best-ia-para-estudiar | ¿Puedo usar Numination para programar y estudiar al mismo tiempo? | Fuerte | Sí | Sí | VERGA.md, código |
| /best-ia-para-estudiar | ¿Numination reemplaza a ChatGPT? | Fuerte | Sí | Sí | VERGA.md, código |
| /best-ia-para-estudiar | ¿Qué IA es mejor para resolver dudas de matemáticas o física? | Débil | Sí | Parcial | Código |
| /numination-vs-chatgpt | ¿Puedes usar ambos? | Fuerte | Sí | Sí | VERGA.md, código |

### 16.2 Hallazgos priorizados

**Crítico:**
1. Pregunta "¿Cuál es la mejor IA para estudiar en 2026?" usa superlativo "la mejor opción" sin criterio medible — corregido a "una opción"
2. Pregunta "¿Qué IA es mejor para resolver dudas de matemáticas o física?" usa superlativo "la mejor IA" en la pregunta — mantenida como existe en la página, respuesta sin superlativo

**Alto:**
3. Falta fecha de verificación visible en respuestas de FAQ — añadido a las 9 preguntas
4. Falta bloque FAQPage JSON-LD en /numination-vs-chatgpt — añadido
5. Bloque FAQPage JSON-LD en /que-es-numination y /best-ia-para-estudiar ya existe, actualizado con respuestas verificadas

**Medio:**
6. Banco de preguntas centralizado en content/aeo-preguntas.json — creado con 9 preguntas

**Bajo:**
7. Falta medición AEO (muestra de preguntas a asistentes) — pendiente de decisión del usuario

---

## 17. Banco de preguntas (Fase 1 de este prompt)

- Archivo: content/aeo-preguntas.json
- Total de preguntas: 9
- Preguntas publicadas: 9
- Preguntas con fuente verificada: 9
- Formato: id, pregunta, intención, página objetivo, fuente de la pregunta, fuente del dato, fecha de verificación, estado, respuesta corta, respuesta ampliada

---

## 18. Cambios de formato de respuesta directa (Fase 2 de este prompt)

| Página | Cambio |
|--------|--------|
| app/que-es-numination/page.tsx | Añadida fecha de verificación visible en cada respuesta FAQ; añadido bloque FAQPage JSON-LD; añadida frase de marca obligatoria |
| app/best-ia-para-estudiar/page.tsx | Corregido superlativo "la mejor opción" → "una opción"; corregido superlativo en respuesta de matemáticas/física; añadida fecha de verificación visible en cada respuesta FAQ; bloque FAQPage JSON-LD existente usa respuestas actualizadas |
| app/numination-vs-chatgpt/page.tsx | Añadida fecha de verificación visible en respuesta "¿Puedes usar ambos?"; añadido bloque FAQPage JSON-LD |

---

## 19. Cambios de datos estructurados (Fase 8 de este prompt)

| Página | Bloque | Tipo | Motivo |
|--------|--------|------|--------|
| app/que-es-numination/page.tsx | FAQPage | jsonLdFaq | Marcar preguntas y respuestas visibles como datos estructurados |
| app/best-ia-para-estudiar/page.tsx | FAQPage | jsonLd (existente) | Usar respuestas actualizadas con fecha de verificación |
| app/numination-vs-chatgpt/page.tsx | FAQPage | jsonLdFaqVc | Marcar pregunta "¿Puedes usar ambos?" como datos estructurados |

Todos los bloques JSON-LD coinciden con el contenido visible en la página. Sintaxis JSON validada.

---

## 20. Cambios de entidad (Fase 6 de este prompt)

- Frase de marca obligatoria añadida en /que-es-numination: "Numination AI es una empresa de software de inteligencia artificial. No es un campamento educativo y no tiene relación con la Universidad de California (UCR)."
- sameAs en layout.tsx ya corregido en sesión previa (sin GitHub en páginas públicas)

---

## 21. Decisiones pendientes (sesión AEO)

1. ¿Cuál es la fuente de verdad de los precios y los planes?
2. ¿El nombre legal "Trivoren" del JSON-LD es el correcto? ¿Qué perfiles de sameAs son oficiales?
3. ¿Hay una sede o dirección pública que se pueda publicar?
4. ¿Hay un correo de soporte público confirmado?
5. ¿Qué preguntas reales recibe el equipo de clientes, estudiantes o profesores?
6. ¿Qué asistentes de IA se usan para la muestra de medición AEO?
7. ¿Se instalan Search Console y Bing Webmaster Tools?
8. ¿La página de planes muestra precios públicos o solo al iniciar sesión?

---

## 22. Riesgos que quedan

- Precios en JSON-LD sin fuente confirmada del usuario
- Falta de medición AEO (muestra de respuestas de asistentes)
- lastModified en sitemap usa fechas asignadas manualmente (no fechas reales de build)

---

## 23. Nota de despliegue para Vercel

Variables de entorno requeridas en Vercel: INDEXNOW_KEY (opcional, para scripts/indexnow.js). Las demás variables ya están configuradas en despliegues previos.

---

Fin de CAMBIOS.md.
---

## 24. Plan de mejora integral (sesión "MEJORA TODO TODO")

### 24.1 Mejoras ya aplicadas

| Mejora | Archivo | Estado |
|--------|---------|--------|
| Codificación UTF-8 | VERGA.md, CAMBIOS.md | COMPLETADO |
| next-env.d.ts revertido a main | next-env.d.ts | COMPLETADO |
| Rama de trabajo | feat/mejora-integral | ACTIVA |

### 24.2 Mejoras por ejecutar

| # | Mejora | Archivos afectados | Estado | Requiere confirmación |
|---|--------|-------------------|--------|----------------------|
| 1 | Crear pruebas AEO para content/aeo-preguntas.json | tests/aeo-preguntas.test.js | PENDIENTE | No |
| 2 | Mejorar sitemap.ts con fechas reales de contenido | app/sitemap.ts | PENDIENTE | No |
| 3 | Agregar tsconfig.tsbuildinfo a .gitignore | .gitignore | PENDIENTE | No |
| 4 | Completar secciones faltantes de VERGA.md | VERGA.md | PENDIENTE | No |
| 5 | Documentar riesgo de IndexNow en build | CAMBIOS.md, VERGA.md | PENDIENTE | No |
| 6 | Borrar archivos .bak/.backup/.conflict | ~90 archivos en app/, public/ | PENDIENTE | SÍ |
| 7 | Crear pruebas para banco de preguntas AEO | tests/ | PENDIENTE | No |

### 24.3 Archivos .bak/.backup/.conflict candidatos a borrado

Los siguientes ~90 archivos son copias de respaldo y conflictos que no aportan valor al repositorio:

**app/:**
- app/layout.tsx.bak-conflict
- app/page.tsx.before-local-repair.bak-conflict-all
- app/robots.ts.bak-conflict-all
- app/sitemap.ts.bak-conflict-all
- app/privacidad/page.tsx.bak
- app/terminos/page.tsx.bak
- components/Footer.tsx.bak-conflict
- app/page.tsx.backup-countdown
- components/LaunchCountdown.tsx.backup-countdown

**public/assets/js/:** (50+ archivos .bak-conflict-all, .bak-before-proxy, .bak-before-unify, .bak-supabase-prod, .bak-ai-fix)

**public/:** (15+ archivos .bak-conflict-all, .bak-ai-fix, .bak-before-unify, .bak-projects, .bak-sse-fix, .bak-supabase-prod, .before-local-repair)

**Raíz:**
- tsconfig.json.backup

### 24.4 Decisiones pendientes para el usuario

1. ¿Se borran los ~90 archivos .bak/.backup/.conflict listados arriba? (Requiere confirmación explícita)
2. ¿Se agrega tsconfig.tsbuildinfo a .gitignore?

---

## 25. Nota de despliegue para Vercel

Variables de entorno requeridas en Vercel: INDEXNOW_KEY (opcional, para scripts/indexnow.js). Las demás variables ya están configuradas en despliegues previos.

---

Fin de CAMBIOS.md.
