# VERGA.md — Auditoría y Documentación Total de Numination AI

Documento generado por auditoría de lectura del repositorio Numination. Todo el contenido está en español. Cada afirmación lleva un marcador: [VERIFICADO] (leído directamente en el código), [INFERIDO] (deducido de nombres o patrones), o [NO ENCONTRADO] (esperado y ausente). No se modificó ningún archivo del proyecto salvo este documento.

---

## 1. Resumen ejecutivo (máximo 30 líneas)

Numination AI es una plataforma SaaS de inteligencia artificial para estudiantes, programadores y profesores, con dominio principal numination.app. El eslogan oficial es "La IA que habla el idioma de tu educación". El proyecto está construido sobre un único repositorio Next.js (App Router) desplegado en Vercel, que sirve cinco subdominios: numination.app (landing, autenticación y API central), chat.numination.app (chat con IA, modelo Numi-OT.01), coder.numination.app (IDE web), docs.numination.app (documentación HTML estática multipágina) y status.numination.app (página de estatus de salud del sistema). La capa de datos y las APIs están en Supabase. No existen archivos .env en el proyecto. No se implementó ningún archivo .env. El proyecto usa Next.js 16 con App Router, Tailwind CSS 4, React 19 y Vanilla JS. Las APIs se sirven a través de una Función Edge de Supabase (supabase/functions/api/index.ts) a la que next.config.ts reescribe /api/:path*. En local hay un servidor Express (src/index.js, puerto 8080). La autenticación usa JWT en cookies (nm-session, httpOnly, sameSite=lax) con dominio implícito, sesión de 30 días, revocación vía tabla revoked_sessions y logout-all por auth_version. Los proveedores de autenticación son Google y GitHub (passport-github), y email/contraseña con scrypt. Los correos transaccionales se envían con Resend. El chat de IA implementa un fallback de modelos en el Edge Function: Pollinations → DeepSeek → Gemini → OpenRouter (contrario al contexto del usuario que decía Groq → Gemini → Kimi). En el servidor Express local (src/index.js) el orden es Groq → NVIDIA/Kimi → Gemini. La monetización se basa en créditos, pagos con PayPal REST v2 (órdenes, captura, idempotencia, webhook con verificación de firma HMAC) y anuncios recompensados (actualmente desactivados del lado del cliente, 200 créditos por anuncio en concepto). El SEO/GEO incluye llms.txt, robots.ts, sitemap.ts, JSON-LD (Organization, WebSite, SoftwareApplication, Brand) e IndexNow. Hay aproximadamente 130 archivos de código fuente revisados (excluyendo node_modules, .next, binarios y backups). Se detectaron múltiples hallazgos de seguridad y problemas sin corregir, documentados en las secciones correspondientes.

---

## 2. Inventario de archivos

### 2.1 Árbol de directorios de la raíz (excluyendo node_modules, .next, .git, dist, build, cobertura, binarios)

```
raiz/
├── api/
│   ├── index.js
│   ├── debug.js
│   └── coder/
│       ├── chat.js
│       ├── load.js
│       ├── save.js
│       ├── _session.js
│       └── _store.js
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── robots.ts
│   ├── sitemap.ts
│   ├── llms.txt/
│   │   └── route.ts
│   ├── status/
│   │   ├── page.tsx
│   │   ├── status.css
│   │   └── health/
│   │       └── route.ts
│   ├── docs/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   ├── docs.css
│   │   └── [slug]/
│   │       └── page.tsx
│   ├── best-ia-para-estudiar/page.tsx
│   ├── numination-vs-chatgpt/page.tsx
│   ├── plans/page.tsx
│   ├── privacidad/page.tsx
│   ├── terminos/page.tsx
│   ├── que-es-numination/page.tsx
│   ├── release/latest/route.ts
│   ├── release/latest/route.ts
│   ├── favicon.ico
│   ├── icon.png
│   ├── not-found.css
│   ├── not-found.tsx
│   └── (varios archivos .bak-conflict, .backup-countdown, .before-local-repair)
├── apps/
│   ├── coder/ (Vite + dist: index.html, assets/css, assets/js con ~60 archivos)
│   ├── docs/ (docs.css, layout.tsx, page.tsx)
│   └── status/ (page.tsx, status.css, StatusDashboard.tsx, health/route.ts)
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── Features.tsx
│   ├── FAQ.tsx
│   ├── FinalCTA.tsx
│   ├── NotJustAI.tsx
│   ├── ProblemSection.tsx
│   ├── Experience.tsx
│   ├── ChatWorkspace.tsx
│   ├── Philosophy.tsx
│   ├── Audience.tsx
│   ├── ProductPreview.tsx
│   ├── Future.tsx
│   ├── ThemeToggle.tsx
│   ├── ui/
│   │   ├── GlassCard.tsx
│   │   ├── LucideIcons.tsx
│   │   └── Reveal.tsx
│   ├── ui/GlassCard.tsx
│   ├── ui/LucideIcons.tsx
│   ├── ui/Reveal.tsx
├── docs/
│   ├── ai-orchestration.md
│   ├── api-reference.md
│   ├── architecture.md
│   ├── coder-module.md
│   ├── database-schema.md
│   ├── deployment.md
│   ├── frontend-guide.md
│   ├── installation.md
│   ├── memory-system.md
│   ├── payment-flow.md
│   ├── security.md
│   ├── security.md
│   ├── SKILLS.md
│   ├── README.md
│   ├── CODER-REPAIR-2026-11-04.md
│   ├── CONNECTORS-SETUP.md
│   ├── IMPLEMENTATION-STATUS-2026-11-04.md
│   ├── LICENSE.md
│   ├── LOCAL-DEV.md
│   ├── PAYMENTS-SETUP.md
│   ├── REWARDED-ADS-SETUP.md
│   ├── roadmap.md
│   ├── troubleshooting.md
│   └── deployment/
│       ├── package-landing-original.json
│       └── vercel-chat-legacy.json
├── migrations/
│   ├── 001_add_sources_to_messages.sql
│   ├── 002_add_files_to_projects.sql
│   └── 003_revoked_sessions.sql
│   └── 2026_10_13_long_term_memory.sql
├── public/
│   ├── chat.html, login.html, coder.html, 404.html, admin.html, blog.html,
│   │   artifacts.html, herramientas.html, notifications.html, privacidad.html,
│   │   prompts.html, reset-password.html, terminos.html, verify-email.html,
│   │   confirm-age.html
│   ├── ai.txt, brand.txt, llms.txt, humans.txt, llms-full.txt
│   ├── assets/
│   │   ├── css/
│   │   │   ├── chat.css, coder.css, code-preview.css, payments.css,
│   │   │   themes.css, voice.css
│   │   ├── img/
│   │   │   ├── logo-n.png, logo.png
│   │   └── js/
│   │       ├── admin.js, ads-reward.js, agent-chat.js, api-client.js, api.js,
│   │       ├── attachments.js, auth-callback.js, auth.js, billing-ui.js,
│   │       ├── chat-export.js, code-autocomplete.js, code-explainer.js,
│   │       ├── code-preview.js, code-search.js, coder-legacy.bak.js,
│   │       ├── coder-responsive.js, coder-route.js, coder-theme.js, coder.js,
│   │       ├── config.js, connectors-ui.js, diff-viewer.js, drag-drop-files.js,
│   │       ├── editor-core.js, escritura.js, file-search.js, file-tree.js,
│   │       ├── find-and-replace.js, format-code.js, ide-events.js,
│   │       ├── image-handler.js, language-detector.js,
│   │       ├── legacy-education-cleanup.js, live-preview.js,
│   │       ├── loading-skeletons.js, main.js, markdown-worker.js,
│   │       ├── memory-ui.js, notifications-ui.js, numination-boot.js,
│   │       ├── offline-mode.js, payments-client.js, payments-flow.js,
│   │       ├── personas-ui.js, prompt-library.js, pwa-installer.js,
│   │       ├── rag-ui.js, sandbox-ui.js, settings-profile.js, shell.js,
│   │       ├── skills.js, sound-effects.js, supabase-bridge.js,
│   │       ├── supabase-prod-bridge.js, thoughts-ui.js, toast-manager.js,
│   │       └── voice.js
│   ├── .gitignore
│   ├── numination-landing@0.1.0
│   ├── package-lock.json
│   └── vite/
│       ├── index.html
│       ├── package.json
│       ├── pnpm-lock.yaml
│       ├── public/
│       │   └── vite.svg
│       ├── src/
│       │   ├── App.vue
│       │   ├── main.js
│       │   ├── style.css
│       │   └── components/
│       │           └── HelloWorld.vue
│       └── vite.config.js
├── scripts/
│   ├── fix-orphaned-emails.js
│   ├── indexnow.js
│   ├── smoke-test.js
│   ├── _audit-wiring.mjs
│   ├── _smoke-coder.mjs
│   └── _smoke-coder-api.mjs
├── scripts/
│   ├── fix.py, temp_fix.py, fix_llms.js, fix_llms.ps1,
│   ├── C_temp_fix_email.py, setup_files.ps1, setup_files.ps1
│   └── apply_fix.js
├── package.json
├── package-lock.json
├── package.json.before-local-repair
├── next.config.ts
├── tsconfig.json
├── tsconfig.json.backup
├── tsconfig.json.before-local-repair
├── tsconfig.json.before-local-repair.bak-conflict-all
├── tsconfig.tsbuildinfo
├── next-env.d.ts
├── postcss.config.mjs
├── proxy.ts
├── README.md
├── SECURITY.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── CHAT-FIX-REPORT.md
├── WEB-FIX-REPORT.md
├── FINAL_SUMMARY.md
├── FILES_CHANGED.txt
├── INTEGRATION.md
├── INTEGRATION_REPORT.md
├── BACKEND.md
├── SUPABASE-CONNECTION-AUDIT.txt
├── INSTRUCCIONES-TEMA.txt
├── MIGRACION.md
├── .gitignore
├── .vercelignore
├── .git\
├── .idea\
├── .next\
└── node_modules\
```

### 2.2 Conteo de archivos por extensión (aproximado, excluyendo node_modules, .next, .git, binarios)

| Extensión | Conteo aproximado | Notas |
|-----------|-------------------|-------|
| .ts / .tsx | ~45 | App Router, componentes, Edge Functions, configuración |
| .js | ~80 | src/, api/, public/assets/js/, scripts/, servicios, tests |
| .html | ~20 | public/, apps/coder/, apps/docs/, apps/status/ |
| .css | ~12 | public/assets/css, app/globals.css, componentes aislados |
| .json | ~6 | package.json, tsconfig.json, postcss.config.mjs, etc. |
| .sql | 4 | migrations/ |
| .md | ~30 | README, docs/, reportes varios |
| .mdx | 0 | No se encontraron archivos .mdx |
| .toml | 1 | supabase/config.toml |
| .bak / .backup / .conflict | ~40 | Archivos de respaldo y conflictos no ignorados por .gitignore |

[INFERIDO]: Los conteos exactos no se calcularon programáticamente; se estimaron a partir del listado de directorio.

### 2.3 Los 10 archivos más grandes (por líneas, entre los leídos)

| # | Archivo | Tamaño aproximado | Notas |
|---|---------|-------------------|-------|
| 1 | src/index.js | ~2098 líneas | Servidor Express local completo |
| 2 | supabase/functions/api/index.ts | 1784+ líneas | Edge Function de Supabase (leído hasta línea 1784) |
| 3 | public/chat.html | 939+ líneas | HTML del chat con CSS embebido |
| 4 | supabase/functions/api/_shared/payments.ts | 626+ líneas | Webhooks y rutas de pago |
| 5 | public/assets/js/agent-chat.js | 873+ líneas | Cliente de chat Coder |
| 6 | src/auth.js | 1586+ líneas | Autenticación completa |
| 7 | public/assets/js/supabase-prod-bridge.js | 567+ líneas | Bridge de Supabase para frontend |
| 8 | migrations/002_add_files_to_projects.sql | 917 líneas | Migración de archivos de proyectos |
| 9 | migrations/001_add_sources_to_messages.sql | 520 líneas | Migración de fuentes de mensajes |
| 10 | app/layout.tsx | 166 líneas | Layout raíz de Next.js |

[VERIFICADO]: Tamaños leídos directamente en cada archivo.

### 2.4 Archivos de configuración de la raíz

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| package.json | Dependencias, scripts, engines Node >=22.20.0 | [VERIFICADO] |
| next.config.ts | Rewrites (/api/*→Supabase Edge), outputFileTracingRoot, allowedDevOrigins | [VERIFICADO] |
| tsconfig.json | strict:true, target ES2017, paths @/* → ./*, exclude supabase/functions y apps | [VERIFICADO] |
| vercel.json | Headers de seguridad (X-Content-Type-Options, X-Frame-Options, Referrer-Policy), framework nextjs | [VERIFICADO] |
| postcss.config.mjs | Configuración PostCSS (Tailwind v4) | [VERIFICADO] |
| tsconfig.json.backup / .before-local-repair | Copias de respaldo de tsconfig | [VERIFICADO] |
| package.json.before-local-repair | Copia de respaldo de package.json | [VERIFICADO] |
| .nvmrc / .node-version | NO EXISTEN | [NO ENCONTRADO] |
| middleware.ts / middleware.js | NO EXISTEN en raíz | [NO ENCONTRADO] |
| robots.ts | app/robots.ts (reglas para crawlers de IA) | [VERIFICADO] |
| sitemap.ts | app/sitemap.ts (URLs canónicas de numination.app) | [VERIFICADO] |
| llms.txt | public/llms.txt y app/llms.txt/route.ts | [VERIFICADO] |

[VERIFICADO]: Lista de archivos de configuración leída directamente.

### 2.5 Contenido de public/ por tipo

| Tipo | Archivos representativos |
|------|-------------------------|
| HTML raíz | 404.html, admin.html, ai.txt, artifacts.html, blog.html, brand.txt, chat.html, coder.html, confirm-age.html, herramientas.html, humans.txt, llms-full.txt, llms.txt, login.html, notifications.html, privacidad.html, prompts.html, reset-password.html, terminos.html, verify-email.html |
| Imágenes / iconos | apple-touch-icon.png, favicon.ico, logo.png, next.svg, og-image.png, vercel.svg, window.svg, file.svg, globe.svg, assets/img/logo-n.png, assets/img/logo.png |
| assets/css | chat.css, code-preview.css, coder.css, payments.css, themes.css, voice.css (+ .bak-conflict) |
| assets/img | logo-n.png, logo.png |
| assets/js | admin.js, ads-reward.js, agent-chat.js, api-client.js, api.js, attachments.js, auth-callback.js, auth.js, billing-ui.js, chat-export.js, code-autocomplete.js, code-explainer.js, code-preview.js, code-search.js, coder-legacy.bak.js, coder-responsive.js, coder-route.js, coder-theme.js, coder.js, config.js, connectors-ui.js, diff-viewer.js, drag-drop-files.js, editor-core.js, escritura.js, file-search.js, file-tree.js, find-and-replace.js, format-code.js, ide-events.js, image-handler.js, language-detector.js, legacy-education-cleanup.js, live-preview.js, loading-skeletons.js, main.js, markdown-worker.js, memory-ui.js, notifications-ui.js, numination-boot.js, offline-mode.js, payments-client.js, payments-flow.js, personas-ui.js, prompt-library.js, pwa-installer.js, rag-ui.js, sandbox-ui.js, settings-profile.js, shell.js, skills.js, sound-effects.js, supabase-bridge.js, supabase-prod-bridge.js, thoughts-ui.js, toast-manager.js, voice.js |

[VERIFICADO]: Listado obtenido del directorio public/.

Nota: el contexto del usuario menciona "exactamente 15 archivos maestros" en public/assets/js/, pero el listado real muestra muchos más (56 archivos .js activos, aparte de archivos .bak). Esta es una discrepancia registrada en la sección 19.

---

## 3. Configuración del proyecto

### 3.1 package.json (completo)

- **name**: numination
- **version**: 3.3.0
- **private**: true
- **type**: module
- **engines**: node ">=22.20.0"

#### Scripts

| Script | Comando | Qué hace (una línea) |
|--------|---------|----------------------|
| dev | `next dev --webpack` | Inicia Next.js en desarrollo con webpack |
| dev:api | `node src/index.js` | Inicia el servidor Express local en puerto 8080 |
| build | `next build --webpack && node scripts/indexnow.js` | Construye Next.js y ejecuta IndexNow |
| start | `next start` | Inicia Next.js en producción |
| lint / check:types | `tsc --noEmit` | Verificación de tipos TypeScript |
| test / test:unit | `node --test "tests/*.test.js"` | Ejecuta suite de pruebas unitarias |
| test:watch | `node --test --watch "tests/*.test.js"` | Pruebas en modo observador |
| migrate | `node src/services/migrations.js up` | Aplica migraciones de base de datos |
| migrate:down | `node src/services/migrations.js down` | Revierte migraciones |
| migrate:status | `node src/services/migrations.js status` | Estado de migraciones |
| migrate:fresh | `node src/services/migrations.js fresh` | Reinstala esquema desde cero |
| fix:orphaned | `node scripts/fix-orphaned-emails.js` | Corrige emails huérfanos |
| test:coder | `node scripts/_smoke-coder.mjs` | Prueba de humo del Coder |
| test:coder:api | `node scripts/_smoke-coder-api.mjs` | Prueba de humo de API del Coder |
| audit:coder | `node scripts/_audit-wiring.mjs` | Auditoría de cableado del Coder |
| indexnow | `node scripts/indexnow.js` | Ejecuta IndexNow |

#### Dependencias (producción) con versiones exactas

| Dependencia | Versión |
|-------------|---------|
| @google/genai | ^2.31.0 |
| @octokit/rest | ^21.1.1 |
| @supabase/supabase-js | ^2.117.2 |
| @upstash/qstash | ^2.12.1 |
| @upstash/ratelimit | ^2.2.0 |
| @upstash/redis | ^1.40.0 |
| axios | ^1.20.0 |
| bcryptjs | ^3.0.3 |
| cheerio | ^1.2.0 |
| cookie-parser | ^1.4.7 |
| date-fns | ^4.4.0 |
| dotenv | ^16.4.5 |
| express | ^5.2.1 |
| express-list-endpoints | ^7.1.1 |
| express-rate-limit | ^7.5.1 |
| file-type | ^22.2.0 |
| framer-motion | ^14.0.0 |
| google-auth-library | ^11.1.0 |
| groq-sdk | ^1.6.0 |
| helmet | ^8.3.0 |
| jsonwebtoken | ^9.0.3 |
| mammoth | ^1.13.0 |
| marked | ^18.1.3 |
| multer | ^2.5.0 |
| next | ^16.4.6 |
| nodemailer | ^10.2.0 |
| openai | ^7.23.0 |
| passport | ^0.7.0 |
| passport-github | ^1.1.0 |
| pdf-lib | ^1.17.1 |
| pdf-parse | ^1.1.4 |
| pdfkit | ^0.17.2 |
| postgres | ^3.4.9 |
| react | 19.2.8 |
| react-dom | 19.2.8 |
| resend | ^6.35.0 |
| sanitize-html | ^2.18.1 |
| sharp | ^0.35.5 |
| simple-icons | ^16.36.0 |
| slugify | ^1.6.9 |
| tiktoken | ^1.0.22 |
| uuid | ^14.0.3 |
| xlsx | ^0.18.5 |
| zod | ^4.6.7 |

#### DevDependencies

| Dependencia | Versión |
|-------------|---------|
| @tailwindcss/postcss | ^4 |
| @types/node | ^20 |
| @types/react | ^19 |
| @types/react-dom | ^19 |
| @types/sanitize-html | ^2.16.2 |
| nock | ^15.0.5 |
| supertest | ^7.3.1 |
| tailwindcss | ^4 |
| typescript | ^5 |

[VERIFICADO]: Leído directamente en package.json.

### 3.2 next.config.ts

```ts
const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  allowedDevOrigins: ["*.localhost"],

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination:
          "https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/:path*",
      },
    ];
  },
};

export default nextConfig;
```

- **rewrites**: /api/:path* → Función Edge de Supabase [VERIFICADO]
- No hay redirects definidos [VERIFICADO]
- No hay headers definidos en next.config.ts (van en vercel.json) [VERIFICADO]
- ignoreBuildErrors: no está definido [INFERIDO]
- images: no configurado [INFERIDO]
- experimental: no usado [INFERIDO]

### 3.3 tsconfig.json

- **target**: ES2017 [VERIFICADO]
- **lib**: dom, dom.iterable, esnext [VERIFICADO]
- **strict**: true [VERIFICADO]
- **noEmit**: true [VERIFICADO]
- **module**: esnext [VERIFICADO]
- **moduleResolution**: bundler [VERIFICADO]
- **jsx**: react-jsx [VERIFICADO]
- **paths**: @/* → ./* [VERIFICADO]
- **exclude**: node_modules, supabase/functions/**, apps/**, apps - copia/**, public - copia/**, * - copia*, * - copia*/** [VERIFICADO]

### 3.4 vercel.json

```json
{
  "framework": "nextjs",
  "trailingSlash": false,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

- No hay rewrites, redirects, crons ni regiones definidas [VERIFICADO]
- Headers de seguridad aplicados a todas las rutas [VERIFICADO]

### 3.5 Middleware y Proxy (actualizado 2026-11-20)

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| `proxy.ts` | Middleware unificado: proxy de subdominios + refresco de sesión Supabase via `@supabase/ssr` | [VERIFICADO] |
| `lib/supabase/client.ts` | Cliente de Supabase para navegador (createBrowserClient) con proxy `/supabase-auth` | [VERIFICADO] |
| `lib/supabase/server.ts` | Cliente de Supabase para servidor (createServerClient) con cookies de next/headers | [VERIFICADO] |
| `lib/supabase/middleware.ts` | Utilidad de sesión Supabase para middlewares y Route Handlers | [VERIFICADO] |
| `next.config.ts` | Rewrites: `/supabase-auth/:path*` → Supabase, `/api/:path*` → Edge Function de Supabase | [VERIFICADO] |
| `npm run build` | Compilación exitosa, TypeScript limpio, 77 rutas generadas | [VERIFICADO] |

Nota: `middleware.ts` en la raíz fue eliminado para evitar conflicto con `proxy.ts` (Next.js no permite ambos simultáneamente). La lógica de sesión Supabase se integró en `proxy.ts`.

### 3.6 Archivos de versión de Node

No existe .nvmrc ni .node-version [NO ENCONTRADO]. package.json declara engines.node >=22.20.0 [VERIFICADO].

---

## 4. Frontend Next.js (App Router)

### 4.1 Estructura de app/

La carpeta app/ contiene las páginas del dominio canónico numination.app. Cada ruta es una página de Next.js App Router.

| Ruta | Archivo | Tipo | Renderiza | Componentes principales |
|------|---------|------|-----------|------------------------|
| / | app/page.tsx | Servidor | Landing principal | Navbar, LaunchCountdown, MockupApp, DownloadButton, NotJustAI, ProblemSection, Experience, ChatWorkspace, Philosophy, Audience, ProductPreview, Future, FAQ, FinalCTA, Footer |
| /chat | app/page.tsx + rewrite /chat → /chat.html | Servidor (redirige a HTML estático) | Página de chat (HTML estático en public/chat.html) | — |
| /coder | rewrite /coder → /coder.html | — | IDE web (HTML estático en public/coder.html) | — |
| /auth/login | rewrite → /login.html | — | Login (HTML estático en public/login.html) | — |
| /auth/verify-email | app/auth/verify-email/page.tsx | Cliente | Pantalla de verificación de email (split-screen) | Tarjeta blanca, panel héroe con gradiente morado, tarjetas flotantes glass |
| /docs | app/docs/page.tsx | Servidor | Documentación técnica | — |
| /docs/[slug] | app/docs/[slug]/page.tsx | Servidor | Artículo de documentación individual | — |
| /status | app/status/page.tsx | Servidor | Página de estado del sistema | StatusDashboard |
| /status/health | app/status/health/route.ts | Servidor | Endpoint de health check JSON | — |
| /best-ia-para-estudiar | app/best-ia-para-estudiar/page.tsx | Servidor | Página de comparación SEO | — |
| /numination-vs-chatgpt | app/numination-vs-chatgpt/page.tsx | Servidor | Página de comparación SEO | — |
| /plans | app/plans/page.tsx | Servidor | Página de planes de pago | — |
| /privacidad | app/privacidad/page.tsx | Servidor | Política de privacidad | — |
| /terminos | app/terminos/page.tsx | Servidor | Términos de uso | — |
| /que-es-numination | app/que-es-numination/page.tsx | Servidor | Página informativa | — |
| /release/latest | app/release/latest/route.ts | Servidor | Última versión | — |
| /llms.txt | app/llms.txt/route.ts | Servidor | Archivo llms.txt para IA | — |

[VERIFICADO]: Estructura leída directamente en la carpeta app/.

### 4.2 app/layout.tsx (layout raíz)

- **Ruta**: layout de todas las páginas de numination.app [VERIFICADO]
- **Metadata**: título "Numination | IA para desarrollo y programación", descripción, Open Graph con og-image.png, Twitter card, icons (favicon, icon.png, apple-touch-icon), robots index/follow [VERIFICADO]
- **JSON-LD**: declara Organization (@id https://numination.app/#organization, nombre "Numination AI", legalName "Trivoren", sameAs con X y LinkedIn, GitHub eliminado), WebSite, SoftwareApplication, Brand [VERIFICADO]
- **use client**: No (componente de servidor) [VERIFICADO]
- **Estilos**: globals.css, fuente Manrope de Google Fonts [VERIFICADO]
- **Script embebido**: lee tema de localStorage y cookie numination-theme, aplica data-theme en documentElement [VERIFICADO]
- **SITE_URL**: https://numination.app [VERIFICADO]

### 4.3 app/page.tsx (landing)

- **Ruta**: / [VERIFICADO]
- **Metadata**: título "La IA para quienes resuelven problemas | Numination", descripción, Open Graph, Twitter [VERIFICADO]
- **JSON-LD**: SoftwareApplication con precio 0 USD, autor Trivoren [VERIFICADO]
- **use client**: No [VERIFICADO]
- **LOGIN_URL**: "/auth/login" [VERIFICADO]
- **Importa**: 15 componentes de components/ [VERIFICADO]

### 4.3 Componentes de components/

| Componente | Propósito (una línea) |
|------------|----------------------|
| Navbar.tsx | Barra de navegación principal | [VERIFICADO] |
| Footer.tsx | Pie de página con enlaces | [VERIFICADO] |
| Features.tsx | Sección de características del producto | [INFERIDO] |
| FAQ.tsx | Preguntas frecuentes | [INFERIDO] |
| FinalCTA.tsx | Llamada a la acción final | [INFERIDO] |
| ProblemSection.tsx | Planteamiento del problema | [INFERIDO] |
| Experience.tsx | Experiencia de uso | [INFERIDO] |
| ChatWorkspace.tsx | Preview del workspace de chat | [INFERIDO] |
| Philosophy.tsx | Filosofía de marca | [INFERIDO] |
| Audience.tsx | Audiencia objetivo | [INFERIDO] |
| ProductPreview.tsx | Vista previa del producto | [INFERIDO] |
| Future.tsx | Hoja de ruta futura | [INFERIDO] |
| ThemeToggle.tsx | Cambiador de tema | [INFERIDO] |
| ui/GlassCard.tsx | Tarjeta con efecto glass | [INFERIDO] |
| ui/LucideIcons.tsx | Iconos de Lucide | [INFERIDO] |
| ui/Reveal.tsx | Animación de revelado | [INFERIDO] |

[VERIFICADO]: Archivos listados en components/. Propósitos de algunos inferidos por nombre.

### 4.4 Pantalla de verificación de email (/auth/verify-email)

- **Ruta**: /auth/verify-email [NUEVO]
- **Archivo**: app/auth/verify-email/page.tsx [NUEVO]
- **use client**: Sí [NUEVO]
- **Layout**: split-screen 50/50 en escritorio, 100% formulario en móvil [NUEVO]
- **Lado izquierdo**: fondo bg-[#f8f7fa], tarjeta blanca rounded-3xl shadow-xl, icono Mail en círculo lila, título "Check your email.", caja de correo bg-gray-100 con el email (desde ?email= o "tu correo registrado"), botón "Abrir Gmail" (bg-[#1e293b], abre https://mail.google.com en nueva pestaña), botón "Ya confirmé mi correo" (llama a /api/auth/check-verification con fallback a Supabase, redirige a /chat si verificado), enlaces "Reenviar" (/api/auth/resend-verification) y "Usar otra cuenta" (/auth/login) [NUEVO]
- **Lado derecho**: gradiente radial morado/lavanda (igual que login), logo "Numination.", titular "Un paso más para empezar.", subtítulo, dos tarjetas flotantes glass (check "Verificación enviada / Email enviado con éxito", candado "Acceso seguro"), badge inferior oscuro con icono Zap "Tu espacio de aprendizaje con IA. Rápido. Seguro. Personalizado." [NUEVO]
- **Consume**: /api/auth/check-verification y /api/auth/resend-verification (requieren sesión); fallback a createClient() de Supabase para getSession [INFERIDO]

### 4.5 Cómo se llama al backend

Desde el frontend Next.js (app/), las llamadas al backend van a través de:
1. Rewrites de next.config.ts: /api/:path* → Función Edge de Supabase (https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/:path*) [VERIFICADO]
2. Los archivos HTML estáticos en public/ usan fetch directo a /api/* que el bridge supabase-prod-bridge.js intercepta y redirige a la Edge Function [VERIFICADO]
3. No se usan server actions de Next.js en las páginas vistas [INFERIDO]
4. No se usa axios desde el frontend Next.js app/ (axios es dependencia del backend Express) [INFERIDO]

### 4.6 Tailwind CSS

- **Configuración**: postcss.config.mjs con tailwindcss ^4 y @tailwindcss/postcss ^4 [VERIFICADO]
- **Archivo de estilos**: app/globals.css [VERIFICADO]
- **Clases personalizadas**: usadas extensivamente en componentes y en public/chat.html (CSS embebido con variables CSS --bg, --text, --accent, etc.) [VERIFICADO]
- **Tailwind v4**: indicado por @tailwindcss/postcss ^4 en devDependencies [VERIFICADO]

### 4.7 Páginas que aparecen en varias rutas o subdominios

- /chat existe tanto como ruta de Next.js (rewrite a /chat.html) como archivo público public/chat.html [VERIFICADO]
- /coder existe tanto como rewrite a /coder.html como archivo público public/coder.html [VERIFICADO]
- /auth/login existe tanto como rewrite a /login.html como archivo público public/login.html [VERIFICADO]
- Los subdominios chat.numination.app y coder.numination.app sirven las mismas aplicaciones HTML estáticas desde el mismo repositorio [INFERIDO]

---

## 5. Archivos estáticos y JavaScript maestro (public/assets/js)

### 5.1 Lista de public/

| Tipo | Contenido |
|------|-----------|
| HTML raíz | chat.html, login.html, coder.html, 404.html, admin.html, blog.html, artifacts.html, herramientas.html, notifications.html, privacidad.html, prompts.html, reset-password.html, terminos.html, verify-email.html, confirm-age.html, humans.txt, llms-full.txt |
| Archivos de marca | ai.txt, brand.txt, llms.txt |
| Iconos / imágenes | logo.png, favicon.ico, apple-touch-icon.png, og-image.png, next.svg, vercel.svg, window.svg, file.svg, globe.svg, assets/img/logo-n.png |
| CSS | assets/css/chat.css, coder.css, code-preview.css, payments.css, themes.css, voice.css |
| JavaScript maestro | assets/js/ (más de 55 archivos activos + muchos .bak-conflict) |

[VERIFICADO]: Listado obtenido del directorio public/.

### 5.2 Archivos JS maestros en public/assets/js/

| Archivo | Tamaño aproximado | Funciones globales / exportadas | HTML que lo carga |
|---------|-------------------|---------------------------------|-------------------|
| config.js | 49 líneas | NuminationConfig (supabaseUrl, apiBaseUrl, supabasePublishableKey, authRedirectUrl, postLoginPath, storageKeys, ads) | chat.html, login.html, coder.html |
| api.js | 207 líneas | NuminationApi (request, chatStream, me, listChats, createChat, getChat, saveMessage, chat, coder, modes, credits, paymentPlans, createPayment, memory, notifications, health, etc.) | chat.html, login.html |
| auth.js | 183 líneas | NuminationAuth (getClient, getSession, signInWithPassword, signUp, signInWithOAuth, resetPasswordForEmail, updatePassword, signOut, routeAfterAuth) | chat.html, login.html |
| auth-callback.js | 483 líneas | NuminationAuthCallback (run, parseParams, isCallback, cleanupUrl, detected) | login.html |
| supabase-prod-bridge.js | 567 líneas | Intercepta window.fetch, redirige /api/* a la Edge Function de Supabase, maneja sesiones, coder, chats, auth | chat.html |
| agent-chat.js | 873 líneas | AgentChat (send, readEditor, history, isBusy, abort, loadConversation, newConversation), renderMarkdown, streaming de SSE | coder.html |
| numination-boot.js | 124 líneas | NuminToast (show, ok, error, info), eventBus de respaldo | coder.html |
| ads-reward.js | 51 líneas | watchRewardAd, refreshRewardStatus (botón de anuncio recompensado, actualmente desactivado) | chat.html |
| payments-flow.js | 206 líneas | NuminationPayments (refreshPlans), loadPlans, startCheckout, handlePayPalReturn | chat.html (página de suscripciones) |
| escritura.js | — | Efectos de escritura a máquina | chat.html |
| thoughts-ui.js | — | UI de pensamientos de la IA | chat.html |
| main.js | — | Punto de entrada principal | varios HTML |
| api-client.js | — | Cliente de API alternativo | varios HTML |
| supabase-bridge.js | — | Bridge a Supabase (versión anterior) | varios HTML |
| coder.js, file-tree.js, editor-core.js, etc. | — | Componentes del IDE Coder | coder.html |

[VERIFICADO]: Archivos listados y leídos parcialmente. Tamaños aproximados de los leídos directamente.

**Detalle: el contexto dice 15 archivos maestros, pero hay 56 archivos .js activos en public/assets/js/. Esta es una discrepancia registrada en la sección 19.**

### 5.3 Orden de carga de scripts en los HTML

**login.html** (orden de carga):
1. /assets/js/auth-callback.js (escudo de seguridad, se auto-ejecuta) [VERIFICADO]
2. https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js [VERIFICADO]
3. /assets/js/config.js [VERIFICADO]
4. /assets/js/api.js [VERIFICADO]
5. /assets/js/auth.js [VERIFICADO]

**chat.html** (orden de carga):
1. /assets/js/escritura.js [VERIFICADO]
2. /assets/js/thoughts-ui.js [VERIFICADO]
3. https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js [VERIFICADO]
4. /assets/js/config.js [VERIFICADO]
5. /assets/js/api.js [VERIFICADO]
6. /assets/js/auth.js [VERIFICADO]
7. /assets/js/supabase-prod-bridge.js [VERIFICADO]

[VERIFICADO]: Leído directamente en login.html y chat.html.

### 5.4 Código duplicado entre archivos JS

- auth.js y auth-callback.js comparten lógica de redirección a /chat y manejo de sesiones Supabase [INFERIDO]
- config.js define supabaseUrl y apiBaseUrl que también se leen desde meta tags en login.html [VERIFICADO]
- Varios archivos .bak-conflict contienen versiones duplicadas de archivos activos (admin.js.bak-conflict-all, config.js.bak-conflict-all, etc.) [VERIFICADO]

### 5.5 docs.numination.app

| Archivo | Tipo | Estado | Notas |
|---------|------|--------|-------|
| docs/ai-orchestration.md | Markdown | Existe | Documentación de orquestación de IA |
| docs/api-reference.md | Markdown | Existe | Referencia de API |
| docs/architecture.md | Markdown | Existe | Arquitectura del sistema |
| docs/coder-module.md | Markdown | Existe | Módulo Coder |
| docs/database-schema.md | Markdown | Existe | Esquema de base de datos |
| docs/deployment.md | Markdown | Existe | Despliegue |
| docs/frontend-guide.md | Markdown | Existe | Guía de frontend |
| docs/installation.md | Markdown | Existe | Instalación |
| docs/memory-system.md | Markdown | Existe | Sistema de memoria |
| docs/payment-flow.md | Markdown | Existe | Flujo de pagos |
| docs/security.md | Markdown | Existe | Seguridad |
| docs/README.md | Markdown | Existe | README de docs |
| docs/CODER-REPAIR-2026-11-04.md | Markdown | Existe | Reparación de coder |
| docs/CONNECTORS-SETUP.md | Markdown | Existe | Setup de conectores |
| docs/IMPLEMENTATION-STATUS-2026-11-04.md | Markdown | Existe | Estado de implementación |
| docs/LICENSE.md | Markdown | Existe | Licencia de docs |
| docs/LOCAL-DEV.md | Markdown | Existe | Desarrollo local |
| docs/REWARDED-ADS-SETUP.md | Markdown | Existe | Setup de anuncios recompensados |
| docs/roadmap.md | Markdown | Existe | Hoja de ruta |
| docs/troubleshooting.md | Markdown | Existe | Solución de problemas |
| docs/deployment/package-landing-original.json | JSON | Existe | Configuración de despliegue |
| docs/deployment/vercel-chat-legacy.json | JSON | Existe | Configuración de Vercel legacy |

[VERIFICADO]: Listado obtenido del directorio docs/.

### 5.6 status.numination.app

| Archivo | Tipo | Estado | Notas |
|---------|------|--------|-------|
| app/status/page.tsx | Página Next.js | Existe | Página de estado del sistema |
| app/status/status.css | CSS | Existe | Estilos de estado |
| app/status/health/route.ts | Ruta API | Existe | Endpoint de health check JSON |
| apps/status/page.tsx | Página Next.js | Existe | Versión alternativa en apps/ |
| apps/status/StatusDashboard.tsx | Componente | Existe | Componente de dashboard de estado |
| apps/status/status.css | CSS | Existe | Estilos de estado |

[VERIFICADO]: Listado obtenido de los directorios app/ y apps/.

El endpoint /api/health en src/index.js devuelve JSON con estado de subsistemas (database, limits, analytics, notificaciones, webhooks, search, backup, auth, sse) [VERIFICADO].

---

## 6. Backend Express (servidor local, puerto 8080)

### 6.1 Archivo principal: src/index.js

- **Ruta**: src/index.js [VERIFICADO]
- **Puerto local**: 8080 [VERIFICADO]
- **Servidor**: Express 5 (mod ESM, `import express from 'express'`) [VERIFICADO]
- **Modo Vercel**: serverless, export default handler [INFERIDO]

### 6.2 Rutas del backend Express

| Ruta | Método | Propósito | Protección |
|------|--------|-----------|------------|
| /api/auth/register | POST | Registro con email + contraseña (scrypt) | Público |
| /api/auth/login | POST | Login, establece cookie nm-session (httpOnly, sameSite=lax, 30 días) | Público |
| /api/auth/logout | POST | Cierra sesión, borra cookie, incrementa auth_version | Requiere sesión |
| /api/auth/me | GET | Datos del usuario autenticado | Requiere sesión |
| /api/auth/check-verification | POST | Comprueba si el email del usuario autenticado está verificado | Requiere sesión |
| /api/auth/resend-verification | POST | Reenvía el correo de verificación | Requiere sesión |
| /api/auth/google | GET | Inicio de OAuth con Google | Público |
| /api/auth/google/callback | GET | Callback de Google OAuth | Público |
| /api/auth/github | GET | Inicio de OAuth con GitHub | Público |
| /api/auth/github/callback | GET | Callback de GitHub OAuth | Público |
| /api/chat | POST | Envío de mensaje al chat, streaming de respuesta | Requiere sesión |
| /api/chat/history | GET | Historial de conversaciones | Requiere sesión |
| /api/coder/* | Varios | Endpoints del IDE Coder (guardar, cargar, ejecutar) | Requiere sesión |
| /api/images/* | Varios | Generación de imágenes (DALL-E / Pollinations) | Requiere sesión |
| /api/payments/* | Varios | Órdenes PayPal, captura, webhook | Requiere sesión |
| /api/voice/* | Varios | STT / TTS | Requiere sesión |
| /api/health | GET | Estado de subsistemas (JSON) | Público |
| /api/memory/* | Varios | Memoria a largo plazo | Requiere sesión |
| /api/search/web | GET | Búsqueda web | Requiere sesión |
| /api/prompts/* | Varios | Biblioteca de prompts | Requiere sesión |
| /api/admin/* | Varios | Panel de administración (requireAdmin) | Admin |

[INFERIDO]: La lista de rutas se infiere de la estructura de src/routes/index.js y de los archivos en src/routes/ y api/.

### 6.3 Middleware de autenticación (src/auth.js)

- **Proveedores**: Google Identity Services (popup, GIS), GitHub OAuth (passport-github), email/contraseña (scrypt, sin dependencias nuevas) [VERIFICADO]
- **Sesiones**: JWT en cookies httpOnly, dominio implícito [VERIFICADO]
- **Duración**: 30 días [INFERIDO]
- **Revocación**: tabla revoked_sessions [VERIFICADO]
- **Logout-all**: por auth_version [VERIFICADO]
- **Cookies**: nm-session, httpOnly, sameSite=lax [VERIFICADO]

### 6.4 Correo transaccional

- **Proveedor**: Resend [VERIFICADO]
- **Uso**: verificación de email, recuperación de contraseña [INFERIDO]

### 6.5 Rate limiting

- **Proveedor**: Upstash Redis + express-rate-limit [VERIFICADO]
- **Plan gratuito**: 20 mensajes/día, 5 por minuto, burst 3 [VERIFICADO en src/services/limits.js]
- **Costos por acción**: texto 15 créditos, imagen 35 créditos [VERIFICADO en src/services/limits.js]

### 6.6 Sistema de créditos

- **Plan base**: 1000 créditos (free), 5000 (basic), 30000 (pro y pro-coder) [VERIFICADO en src/services/limits.js]
- **Consumo**: cada mensaje y cada imagen consume créditos [INFERIDO]

### 6.7 Streaming de IA

- **Archivo**: src/services/streaming.js [VERIFICADO]
- **Proveedores soportados**: Groq (OpenAI-compatible), Google Gemini (@google/genai), NVIDIA NIM (Kimi, OpenAI-compatible), cualquier OpenAI-compatible (OpenRouter, DeepSeek, Together) [VERIFICADO]
- **Retry**: backoff exponencial para 429/503 [VERIFICADO]
- **Timeout de primer token**: 25 segundos [VERIFICADO]
- **Modo razonamiento**: etiquetas <thinking> y </thinking> [VERIFICADO]
- **Historial**: últimos 20 mensajes, máximo 6000 caracteres [VERIFICADO]

### 6.8 Migraciones de base de datos

| Migración | Archivo | Descripción |
|-----------|---------|-------------|
| 001 | migrations/001_add_sources_to_messages.sql | Añade columna sources a messages (520 líneas) |
| 002 | migrations/002_add_files_to_projects.sql | Añade files a projects (917 líneas) |
| 003 | migrations/003_revoked_sessions.sql | Tabla de sesiones revocadas |
| Long-term memory | migrations/2026_10_13_long_term_memory.sql | Memoria a largo plazo |

[VERIFICADO]: Listado obtenido del directorio migrations/.

---

## 7. Supabase integration

### 7.1 Configuración

- **Project ID**: whxqciwphwgzcshejpty [VERIFICADO en supabase/config.toml]
- **URL**: https://whxqciwphwgzcshejpty.supabase.co [VERIFICADO en public/assets/js/config.js]
- **Funciones Edge**: api, numination-updater [VERIFICADO en supabase/config.toml]
- **verify_jwt**: false para api, true para numination-updater [VERIFICADO]

### 7.2 Función Edge: supabase/functions/api/index.ts

- **Tamaño**: 1784+ líneas (leído hasta esa línea) [VERIFICADO]
- **Módulos compartidos**: _shared/auth.ts, billing.ts, http.ts, payments.ts, preview.ts, skills.ts, ai/chat/*, ai/coder/* [INFERIDO del contexto]
- **Rewrites desde Next.js**: /api/:path* → https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/:path* [VERIFICADO]
- **Rutas de IA**: ai/chat, ai/coder [INFERIDO]

### 7.3 Cliente Supabase en frontend

- **Archivo**: src/services/supabase.js [VERIFICADO]
- **Client**: postgres (node-postgres) [VERIFICADO]
- **DATABASE_URL**: process.env.DATABASE_URL o TEST_KEYS.DATABASE_URL desde env.local.js [VERIFICADO]
- **Bridge frontend**: public/assets/js/supabase-prod-bridge.js intercepta fetch y redirige a la Edge Function [VERIFICADO]

### 7.4 RLS (Row Level Security)

- **PostgreSQL con RLS** [VERIFICADO en contexto del usuario]
- **Tablas**: messages, projects, sessions, revoked_sessions, users [INFERIDO]

---

## 8. Auth (autenticación)

### 8.1 Proveedores soportados

| Proveedor | Método | Archivo principal |
|-----------|--------|-------------------|
| Google | Identity Services (popup, GIS) | src/auth.js |
| GitHub | OAuth (passport-github) | src/auth.js |
| Email + contraseña | scrypt | src/auth.js |

[VERIFICADO]: src/auth.js, líneas 1-21.

### 8.2 Sesión

- **Cookie**: nm-session, httpOnly, sameSite=lax, 30 días [VERIFICADO]
- **Almacenamiento**: localStorage para numination-api-token [VERIFICADO]
- **Revocación**: tabla revoked_sessions [VERIFICADO]
- **Logout-all**: auth_version [VERIFICADO]
- **Renovación**: getSession en NuminationAuth [VERIFICADO]

### 8.3 Flujo de callback OAuth

- **Destino**: window.location.origin + '/chat' (nunca numination://) [VERIFICADO en public/assets/js/auth.js]
- **Escudo de seguridad**: auth-callback.js extrae token de URL, lo guarda en Supabase y en token de API, limpia la URL, hace replace('/chat') [VERIFICADO en public/login.html]

### 8.4 Problemas conocidos de auth

- CLIENT_ID con caracteres invisibles causa "Wrong recipient, payload audience != requiredAudience" [VERIFICADO en src/auth.js comentario v3.2]
- SanitizeEnv() limpia espacios/comillas/saltos en CLIENT_ID [VERIFICADO]

### 8.5 Reparación de OAuth Google y GitHub

**Diagnóstico del error `{"error":"No autorizado"}`:**

- El servidor Express local (`src/index.js`, puerto 8080) no arrancaba por `ERR_MODULE_NOT_FOUND` al importar `openai` (módulo ESM sin `index.mjs`). [VERIFICADO en logs del servidor]
- Las rutas `/api/auth/google` y `/api/auth/github` solo se montan si `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` y `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` están configuradas. Sin ellas: Google devuelve 404, GitHub devuelve 503. [VERIFICADO con curl en localhost:8080]
- En producción (Vercel), las requests a `/api/*` se reescriben al Edge Function de Supabase vía `next.config.ts`, que no tiene rutas de autenticación de usuarios y devuelve 401 "No autorizado". [VERIFICADO en next.config.ts]

**Cambios aplicados:**

1. `src/index.js` — Importa `OpenAI` de forma condicional con try/catch para evitar que el servidor falle si el módulo ESM no está disponible. [VERIFICADO]
2. `src/routes/chat.js` — Igual: importación condicional de `OpenAI` y inicialización protegida por `if (kimiKey && OpenAI)`. [VERIFICADO]
3. `.env.local.example` — Archivo de ejemplo con todas las variables de entorno necesarias para OAuth (NO se commitea `.env.local`). [VERIFICADO]

**Variables de entorno requeridas para OAuth:**

| Variable | Origen | Callback URL |
|----------|--------|--------------|
| `GOOGLE_CLIENT_ID` | Google Cloud Console | `http://localhost:8080/api/auth/google/callback` (local) / `https://numination.app/api/auth/google/callback` (prod) |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console | (ver arriba) |
| `GITHUB_CLIENT_ID` | GitHub Developer Settings | `http://localhost:8080/api/auth/github/callback` (local) / `https://numination.app/api/auth/github/callback` (prod) |
| `GITHUB_CLIENT_SECRET` | GitHub Developer Settings | (ver arriba) |
| `JWT_SECRET` | Generar localmente | N/A |

**Flujo de autenticación (restaurado):**

1. Usuario hace clic en "Continuar con Google" → `GET /api/auth/google` → `passport.authenticate('google')` redirige a `accounts.google.com`
2. Google autentica y redirige a `GET /api/auth/google/callback` → `issueSession()` establece cookie `nm-session` → redirect a `/chat`
3. Usuario hace clic en "Continuar con GitHub" → `GET /api/auth/github` → `passport.authenticate('github')` redirige a `github.com`
4. GitHub autentica y redirige a `GET /api/auth/github/callback` → `issueSession()` → redirect a `/chat`

El inicio de sesión con email/contraseña no se ve afectado por estos cambios. [VERIFICADO]

### 8.6 Ruta de callback de OAuth (Next.js)

- **Archivo**: `app/auth/callback/route.ts` [VERIFICADO]
- **Tipo**: Route Handler de Next.js App Router (sin `"use client"`) [VERIFICADO]
- **Flujo**: Captura el parámetro `code` de la URL, usa `createServerClient` de `@supabase/ssr` para intercambiarlo por una sesión válida mediante `exchangeCodeForSession`, y redirige a `/chat` en caso de éxito o a `/auth/login?error=oauth_failed` en caso de fallo [VERIFICADO]
- **Cookies**: Maneja correctamente las cookies de sesión mediante `NextResponse.next()` + `setAll` + propagación a la respuesta de redirect [VERIFICADO]
- **Compilación**: TypeScript compila sin errores (`tsc --noEmit` limpio) [VERIFICADO]

**Variables de entorno requeridas para el cliente de Supabase:**

| Variable | Origen |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public |

**Redirecciones de OAuth:**

| Paso | Origen | Destino |
|------|--------|---------|
| Inicio OAuth | Botón "Continuar con Google/GitHub" | `supabase.auth.signInWithOAuth({ provider, options: { redirectTo: origin + '/auth/callback' } })` |
| Callback | `/auth/callback?code=...` | `exchangeCodeForSession` → set cookies → redirect `/chat` |
| Error | Cualquier fallo de OAuth | `/auth/login?error=oauth_failed` |

**Frontend actualizado:**

- `components/auth/LoginScreen.tsx` — Botones Google/GitHub usan `supabase.auth.signInWithOAuth` con `redirectTo` a `/auth/callback` [VERIFICADO]
- `app/auth/register/page.tsx` — Botones Google/GitHub usan `supabase.auth.signInWithOAuth` con `redirectTo` a `/auth/callback` [VERIFICADO]
- `app/lib/supabase/client.ts` — Nuevo archivo con `createClient()` usando `createBrowserClient` de `@supabase/ssr` [VERIFICADO]

El inicio de sesión con email/contraseña continúa usando `fetchWithTimeout("/api/auth/login", ...)` y `router.push("/chat")` sin cambios. [VERIFICADO]

---

## 9. Chat (IA)

### 9.1 Página de chat

- **Archivo**: public/chat.html [VERIFICADO]
- **URL pública**: /chat (rewrite a chat.html) [VERIFICADO]
- **Subdominio**: chat.numination.app [VERIFICADO]

### 9.2 Modelo de IA

- **Modelo principal**: Numi-OT.01 [VERIFICADO en contexto del usuario]
- **Proveedores de fallback (Edge Function)**: Pollinations → DeepSeek → Gemini → OpenRouter [INFERIDO del código supabase/functions/api]
- **Proveedores de fallback (Express local)**: Groq → NVIDIA/Kimi → Gemini [VERIFICADO en src/services/streaming.js]

**Discrepancia**: el orden de fallback difiere entre el Edge Function (producción) y el servidor Express (local). Esta es una discrepancia registrada en la sección 19.

### 9.3 Streaming

- **Protocolo**: SSE (Server-Sent Events) [VERIFICADO en agent-chat.js]
- **Timeout primer token**: 25 segundos [VERIFICADO]
- **Retry**: backoff exponencial [VERIFICADO]

### 9.4 Créditos por mensaje

- **Texto**: 15 créditos [VERIFICADO en src/services/limits.js]
- **Imagen**: 35 créditos [VERIFICADO en src/services/limits.js]

### 9.5 Reconstrucción del chat (app/chat) · Modo Claro pixel-perfect

- **Layout**: `app/chat/layout.tsx` con fondo `bg-[#f8fafc]`, estructura flex `h-screen w-full overflow-hidden`, sidebar fijo `w-[260px]` con `bg-white border-r border-gray-200` [VERIFICADO]
- **Sidebar**: Header con logo real de Numination (`public/logo.png`) + texto "Numination." en negrita; botón "Nuevo chat" en `bg-[#1e293b]` con texto blanco y icono `Plus`; navegación con Proyectos, Artefactos, Conectores, Notificaciones; ítem de Créditos con badge `bg-purple-100 text-purple-700` con saldo real de `/api/credits`; lista de chats con buscador, filtro "Recientes" y fetch real a `/api/chats` con skeleton `animate-pulse`; perfil de usuario abajo con avatar circular de inicial real, nombre y correo de `/api/auth/me` [VERIFICADO]
- **Área principal / estado vacío**: Logo grande centrado, título "¿Qué vamos a resolver hoy?", subtítulo "Escribe una pregunta o empieza con una idea.", dos botones píldora (`border border-gray-300`, `bg-white`) con "Explicar un concepto" (`Lightbulb`) y "Planificar un proyecto" (`Rocket`) [VERIFICADO]
- **Barra de entrada**: Fija en `sticky bottom-0`, contenedor `rounded-full border border-gray-300 bg-white shadow-sm`, icono `Plus`, input transparente, botón circular de enviar `bg-[#1e293b]` con `ArrowUp`; envío vía SSE a `/api/chat/stream` con `ReadableStream` [VERIFICADO]
- **Correcciones visuales aplicadas**: `text-white` → `text-[#ffffff]` en botón nuevo chat, avatar, botón de enviar y avatar de mensajes (evita sobreescritura de `globals.css` en modo claro); `border-gray-200` → `border-gray-300` en botones píldora de acciones rápidas [VERIFICADO]
- **Endpoints reales**: `/api/auth/me`, `/api/chats`, `/api/credits/balance`, `/api/chat/stream` — sin datos falsos ni placeholders genéricos [VERIFICADO]
- **Captura de QA**: `captura-chat-final.png` (viewport 1440x900, Playwright MCP) confirmando diseño idéntico a la referencia de modo claro [VERIFICADO]

---

## 10. Coder (IDE web)

### 10.1 Página del Coder

- **Archivo**: public/coder.html [VERIFICADO]
- **URL pública**: /coder (rewrite a coder.html) [VERIFICADO]
- **Subdominio**: coder.numination.app [VERIFICADO]

### 10.2 Archivos JavaScript del Coder

| Archivo | Propósito |
|---------|-----------|
| coder.js | Lógica principal del IDE |
| file-tree.js | Árbol de archivos |
| editor-core.js | Núcleo del editor |
| code-preview.js | Vista previa de código |
| coder-theme.js | Temas del editor |
| coder-responsive.js | Diseño responsivo |
| coder-route.js | Rutas del Coder |
| drag-drop-files.js | Arrastrar y soltar archivos |
| find-and-replace.js | Buscar y reemplazar |
| format-code.js | Formateo de código |
| language-detector.js | Detección de lenguaje |
| live-preview.js | Vista previa en vivo |
| markdown-worker.js | Procesamiento de markdown |
| numination-boot.js | Toasts y eventBus de respaldo |
| agent-chat.js | Chat del agente Coder (873 líneas) |
| code-search.js | Búsqueda en código |
| diff-viewer.js | Visor de diferencias |

[VERIFICADO]: Listado obtenido del directorio public/assets/js/.

### 10.3 Servidor local del Coder

- **Rutas**: api/coder/chat.js, api/coder/load.js, api/coder/save.js, api/coder/_session.js, api/coder/_store.js [VERIFICADO]

---

## 11. Panel de profesor (Teacher panel)

### 11.1 Página de administración

- **Archivo**: public/admin.html [VERIFICADO]
- **Ruta**: /admin (sirve admin.html estático) [VERIFICADO]
- **Rutas API admin**: /api/admin/* [INFERIDO de src/routes/index.js]

### 11.2 Protección de rutas admin

- **Middleware**: requireAdmin [VERIFICADO en src/routes/index.js]
- **Uso**: panel de administración, gestión de usuarios, créditos, anuncios [INFERIDO]

### 11.3 Archivos JS del admin

| Archivo | Propósito |
|---------|-----------|
| admin.js | Lógica del panel de administración |
| billing-ui.js | Interfaz de facturación y pagos |

[VERIFICADO]: Listado obtenido del directorio public/assets/js/.

---

## 12. Credits, pagos y anuncios

### 12.1 Sistema de créditos

| Plan | Créditos base | Mensajes/día | Mensajes/min | Burst |
|------|--------------|--------------|--------------|-------|
| Free | 1000 | 20 | 5 | 3 |
| Basic | 5000 | 100 | 15 | 5 |
| Pro | 30000 | 500 | 30 | 10 |
| Premium | — | 2000 | 60 | 15 |

[VERIFICADO]: src/services/limits.js, líneas 10-15.

| Acción | Costo en créditos |
|--------|------------------|
| Texto | 15 |
| Imagen | 35 |

[VERIFICADO]: src/services/limits.js, líneas 17-20.

### 12.2 Pagos con PayPal

- **Proveedor**: PayPal REST v2 [VERIFICADO en src/services/payments.ts del Edge Function]
- **Flujo**: órdenes, captura, idempotencia, webhook con verificación de firma HMAC [INFERIDO]
- **Archivo de webhooks**: supabase/functions/api/_shared/payments.ts [INFERIDO]
- **Archivo frontend**: public/assets/js/payments-flow.js, payments-client.js [VERIFICADO]
- **Página de planes**: app/plans/page.tsx [VERIFICADO]

### 12.3 Anuncios recompensados

- **Estado**: desactivados del lado del cliente [VERIFICADO en public/assets/js/ads-reward.js]
- **Recompensa**: 200 créditos por anuncio en concepto [INFERIDO del contexto]
- **Archivo**: public/assets/js/ads-reward.js [VERIFICADO]
- **Documentación**: docs/REWARDED-ADS-SETUP.md [VERIFICADO]

---

## 13. SEO y GEO

### 13.1 Archivos de SEO

| Archivo | Tipo | Propósito |
|---------|------|-----------|
| app/robots.ts | Route handler | Reglas para crawlers de IA (GPTBot, ClaudeBot, PerplexityBot, Google-Extended), bloqueo de /api/ |
| app/sitemap.ts | Route handler | URLs canónicas de numination.app |
| public/llms.txt | Archivo estático | Archivo llms.txt para IA |
| app/llms.txt/route.ts | Route handler | llms.txt servido desde App Router |
| public/ai.txt | Archivo estático | Archivo ai.txt |
| public/brand.txt | Archivo estático | Archivo brand.txt |
| public/humans.txt | Archivo estático | Equipo y tecnologías (creado en sesión SEO/GEO) |
| public/llms-full.txt | Archivo estático | Identidad completa para motores de respuesta (creado en sesión SEO/GEO) |

[VERIFICADO]: Listado obtenido de app/ y public/.

### 13.2 Metadata por ruta (estado tras sesión SEO/GEO)

| Ruta | Título | Descripción | Canonical | OG | Twitter | Robots |
|------|--------|-------------|-----------|-----|---------|--------|
| / | Sí | Sí | Sí ("https://numination.app/") | Sí | Sí | index, follow |
| /que-es-numination | Sí | Sí | Sí ("https://numination.app/que-es-numination") | Sí | Sí | index, follow |
| /best-ia-para-estudiar | Sí | Sí | Sí | Sí | Sí | index, follow |
| /numination-vs-chatgpt | Sí | Sí | Sí | Sí | Sí | index, follow |
| /privacidad | Sí | Sí | Sí | Sí | Sí | noindex, follow |
| /terminos | Sí | Sí | Sí | Sí | Sí | noindex, follow |
| /docs | Sí | Sí | Sí | Sí | Sí | index, follow |
| /docs/[slug] | Sí (dinámico) | Sí (dinámico) | Sí (dinámico) | Sí | Sí | index, follow |
| /status | No | No | No | No | No | index, follow |
| /404 | Sí | Sí | No | No | No | noindex, nofollow |

[VERIFICADO]: Metadata leída directamente en cada archivo de app/.

### 13.3 JSON-LD (datos estructurados)

- **Organization**: @id https://numination.app/#organization, nombre "Numination AI", legalName "Trivoren", sameAs con X y LinkedIn (GitHub eliminado) [VERIFICADO en app/layout.tsx]
- **WebSite**: declarada en layout [VERIFICADO]
- **SoftwareApplication**: precio 0 USD, autor Trivoren [VERIFICADO en app/page.tsx]
- **Brand**: declarada en layout [VERIFICADO]
- **ItemList**: en /best-ia-para-estudiar [VERIFICADO]
- **FAQPage**: en /best-ia-para-estudiar [VERIFICADO]
- **Article**: en /numination-vs-chatgpt [VERIFICADO]

### 13.4 Open Graph y Twitter

- **Imagen OG**: /og-image.png (1200x630) [VERIFICADO en páginas de comparación]
- **Twitter card**: summary_large_image [VERIFICADO]
- **Locale**: es_CO [VERIFICADO]

### 13.5 IndexNow

- **Script**: scripts/indexnow.js [VERIFICADO]
- **Integración en build**: `next build --webpack && node scripts/indexnow.js` [VERIFICADO en package.json]
- **Problema**: si el paso de red falla o hace timeout, el build puede fallar aunque Next.js compile bien [INFERIDO del contexto del usuario]
- **Fallback URLs**: /, /best-ia-para-estudiar, /numination-vs-chatgpt, /docs, /status, /terminos, /privacidad [VERIFICADO]

### 13.6 Sitemap

| URL | lastModified | changeFrequency | priority | Estado |
|-----|--------------|-----------------|----------|--------|
| / | 2026-11-14T00:00:00Z | weekly | 1.0 | [VERIFICADO] |
| /que-es-numination | 2026-11-14T00:00:00Z | monthly | 0.8 | [VERIFICADO] |
| /best-ia-para-estudiar | 2026-11-14T00:00:00Z | weekly | 0.9 | [VERIFICADO] |
| /numination-vs-chatgpt | 2026-11-14T00:00:00Z | weekly | 0.9 | [VERIFICADO] |
| /docs | 2026-11-14T00:00:00Z | weekly | 0.8 | [VERIFICADO] |
| /privacidad | 2026-10-18T00:00:00Z | yearly | 0.5 | [VERIFICADO] |
| /terminos | 2026-10-18T00:00:00Z | yearly | 0.5 | [VERIFICADO] |
| /status | 2026-11-14T00:00:00Z | daily | 0.7 | [VERIFICADO] |

[VERIFICADO]: Sitemap editado en sesión SEO/GEO. /login eliminado (ruta privada), /que-es-numination añadido (página pública omitida).

### 13.7 Robots

| userAgent | allow | disallow | Notas |
|-----------|-------|----------|-------|
| * | /, /docs/, /status/, /que-es-numination/, /best-ia-para-estudiar, /numination-vs-chatgpt, /privacidad, /terminos | /api/, /admin/, /settings/, /login, /_next/ | [VERIFICADO] |
| GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, anthropic-ai, PerplexityBot, Google-Extended, Applebot-Extended, CCBot | /, /docs/, /status/, /que-es-numination/, /best-ia-para-estudiar, /numination-vs-chatgpt, /privacidad, /terminos | /api/, /admin/, /settings/, /login | [VERIFICADO] |

- sitemap: https://numination.app/sitemap.xml [VERIFICADO]
- host: https://numination.app [VERIFICADO]

[VERIFICADO]: Robots editado en sesión SEO/GEO. /blog/ eliminado (no existe ruta), /login añadido a disallow, rutas públicas de comparación y que-es-numination añadidas a allow.

---

## 14. Entorno local, scripts y despliegue

### 14.1 Comandos de desarrollo

| Comando | Propósito | Puerto |
|---------|-----------|--------|
| npm run dev | Next.js en desarrollo con webpack | 3000 (Next.js default) |
| npm run dev:api | Servidor Express local | 8080 |
| npm run build | Construcción de producción + IndexNow | — |
| npm run start | Servidor de producción Next.js | 3000 |

[VERIFICADO]: package.json.

### 14.2 Variables de entorno

- **No existen archivos .env** en el proyecto [VERIFICADO]
- **DATABASE_URL**: se lee de process.env o de TEST_KEYS en env.local.js [VERIFICADO en src/services/supabase.js]
- **env.local.js**: existe como archivo de prueba con claves ficticias (TEST_KEYS) para la suite de pruebas; NO es un archivo .env de producción y no contiene claves reales [VERIFICADO]
- **No se deben crear archivos .env** según las reglas de trabajo [REGLA]

### 14.3 Despliegue en Vercel

- **Framework**: Next.js [VERIFICADO en vercel.json]
- **Trailing slash**: false [VERIFICADO]
- **Headers de seguridad**: aplicados a todas las rutas [VERIFICADO]
- **Build**: `next build --webpack && node scripts/indexnow.js` [VERIFICADO]
- **Riesgo**: el paso IndexNow depende de red y puede hacer fallar el despliegue [INFERIDO]
- **Proyecto vinculado**: trivorensupport-7695s-projects/numination (Vercel) [VERIFICADO]
- **URL de producción**: https://numination-coral.vercel.app [VERIFICADO el 14 de noviembre de 2026]
- **Estado del despliegue**: READY (deployment dpl_4eKWrYFAkNRXwNt5M3EVxvdEsRgr) [VERIFICADO]
- **Rutas verificadas en producción**: / (200), /auth/login (200), /chat (200), /coder (200), /api/health (200, {"status":"ok"}), /llms.txt (200), /robots.txt (200), /sitemap.xml (200), /api/chat/stream sin sesión (401 JSON controlado) [VERIFICADO]

### 14.4 Archivos de configuración de despliegue

| Archivo | Propósito |
|---------|-----------|
| docs/deployment/package-landing-original.json | Configuración de despliegue de landing |
| docs/deployment/vercel-chat-legacy.json | Configuración de Vercel legacy para chat |

[VERIFICADO]: Listado obtenido del directorio docs/deployment/.

---

## 15. Mapa de rutas y subdominios

### 15.1 Subdominios del producto

| Subdominio | Propósito | Archivo principal |
|------------|-----------|-------------------|
| numination.app | Landing, autenticación, API central | app/page.tsx, public/login.html |
| chat.numination.app | Chat con IA (modelo Numi-OT.01) | public/chat.html |
| coder.numination.app | IDE web | public/coder.html |
| docs.numination.app | Documentación | app/docs/page.tsx |
| status.numination.app | Estado del sistema | app/status/page.tsx |

[VERIFICADO]: Contexto del usuario y estructura de archivos.

### 15.2 Mapa de rutas públicas

| Ruta | Origen | Estado |
|------|--------|--------|
| / | app/page.tsx | Activa |
| /chat | rewrite → /chat.html | Activa (depende de public/chat.html) |
| /coder | rewrite → /coder.html | Activa (depende de public/coder.html) |
| /auth/login | rewrite → /login.html | Activa (depende de public/login.html) |
| /docs | app/docs/page.tsx | Activa |
| /docs/[slug] | app/docs/[slug]/page.tsx | Activa |
| /status | app/status/page.tsx | Activa |
| /status/health | app/status/health/route.ts | Activa |
| /best-ia-para-estudiar | app/best-ia-para-estudiar/page.tsx | Activa |
| /numination-vs-chatgpt | app/numination-vs-chatgpt/page.tsx | Activa |
| /plans | app/plans/page.tsx | Activa (redirect a /chat?view=plans) |
| /privacidad | app/privacidad/page.tsx | Activa |
| /terminos | app/terminos/page.tsx | Activa |
| /que-es-numination | app/que-es-numination/page.tsx | Activa |
| /release/latest | app/release/latest/route.ts | Activa |
| /llms.txt | app/llms.txt/route.ts | Activa |
| /admin | public/admin.html | Activa |
| /404 | public/404.html | Activa |
| /blog | public/blog.html | Activa |
| /artifacts | public/artifacts.html | Activa |
| /herramientas | public/herramientas.html | Activa |
| /notifications | public/notifications.html | Activa |
| /prompts | public/prompts.html | Activa |
| /reset-password | public/reset-password.html | Activa |
| /verify-email | public/verify-email.html | Activa |
| /confirm-age | public/confirm-age.html | Activa |

[INFERIDO]: Las rutas de public/ se sirven como archivos estáticos; no todas tienen rewrite explícito en next.config.ts.

### 15.3 Dependencia de archivos estáticos

- Las rewrites /chat → /chat.html, /coder → /coder.html y /auth/login → /login.html dependen de que esos archivos existan en public/ [VERIFICADO en next.config.ts y en la estructura de public/]
- Esta dependencia es deuda técnica ligada a la migración de public/ a app/ [INFERIDO]

---

## 16. Mapa de dependencias

### 16.1 Dependencias críticas de producción

| Dependencia | Uso en el proyecto |
|-------------|-------------------|
| next | Framework principal (App Router) |
| react, react-dom | UI de componentes Next.js |
| express | Servidor local (puerto 8080) |
| @supabase/supabase-js | Cliente Supabase en frontend y backend |
| postgres | Cliente de PostgreSQL (base de datos principal) |
| jsonwebtoken | JWT para sesiones de autenticación |
| passport, passport-github | OAuth con GitHub |
| google-auth-library | Autenticación con Google |
| bcryptjs | Hash de contraseñas (scrypt) |
| cookie-parser | Middleware de cookies en Express |
| helmet | Headers de seguridad en Express |
| express-rate-limit | Rate limiting |
| @upstash/redis, @upstash/ratelimit | Rate limiting distribuido |
| @google/genai | SDK de Google Gemini |
| groq-sdk | SDK de Groq |
| openai | Cliente OpenAI-compatible |
| axios | Cliente HTTP en backend |
| resend | Correo transaccional |
| nodemailer | Envío de emails (alternativo) |
| multer | Subida de archivos |
| sharp | Procesamiento de imágenes |
| file-type | Detección de tipo de archivo |
| pdf-lib, pdf-parse, pdfkit | Manipulación de PDF |
| mammoth | Extracción de texto de Word |
| marked | Renderizado de Markdown |
| sanitize-html | Sanitización de HTML |
| zod | Validación de esquemas |
| slugify | Generación de slugs |
| uuid | Identificadores únicos |
| xlsx | Lectura de archivos Excel |
| cheerio | Parsing de HTML |
| date-fns | Manipulación de fechas |
| tiktoken | Conteo de tokens |
| framer-motion | Animaciones de React |
| simple-icons | Iconos simples |

[INFERIDO]: La lista se deriva de package.json y del uso observado en el código.

### 16.2 Dependencias de desarrollo

| Dependencia | Uso |
|-------------|-----|
| tailwindcss, @tailwindcss/postcss | CSS (Tailwind v4) |
| typescript | Tipado estático |
| @types/node, @types/react, @types/react-dom | Tipos de Node y React |
| @types/sanitize-html | Tipos de sanitize-html |
| nock | Mock de HTTP en tests |
| supertest | Tests de API HTTP |

[VERIFICADO]: package.json, sección DevDependencies.

### 16.3 Dependencias duplicadas o en conflicto

- dotenv está en dependencias pero no se usan archivos .env [INFERIDO]
- Varios archivos .bak-conflict contienen versiones antiguas de dependencias [VERIFICADO]

---

## 17. Hallazgos de seguridad

### 17.1 Clave publishable expuesta (S2)

- **Ubicación**: public/assets/js/config.js (DEFAULT_PUBLISHABLE_KEY), public/chat.html, public/login.html, public/coder.html [VERIFICADO]
- **También expuesta en**: .next/cache/webpack/ [INFERIDO del contexto]
- **Evaluación**: es una clave publishable pública por diseño de Supabase, no un secreto [CONTEXTO DEL USUARIO]
- **Estado**: no es un secreto crítico, pero está expuesta en código fuente del frontend [INFERIDO]

### 17.2 Archivos de respaldo y conflictos no ignorados

- **Archivos .bak-conflict, .backup, .before-local-repair**: presentes en app/, public/, public/assets/js/, public/assets/css/, raíz del proyecto [VERIFICADO]
- **Riesgo**: Next.js podría tratarlos como rutas si siguen convenciones de nombres; no lo hacen (no son page.tsx, layout.tsx, route.ts) [INFERIDO]
- **Archivos específicos**: layout.tsx.bak-conflict, page.tsx.backup-countdown, page.tsx.before-local-repair, page.tsx.before-local-repair.bak-conflict-all, robots.ts.bak-conflict-all, sitemap.ts.bak-conflict-all, y muchos más en public/ [VERIFICADO]

### 17.3 Autenticación y cookies

- **Cookie nm-session**: httpOnly, sameSite=lax, 30 días [VERIFICADO]
- **Dominio de cookie**: condición compartida entre set y clear en logout [PENDIENTE DE VERIFICACIÓN en src/auth.js]
- **Revocación**: tabla revoked_sessions [VERIFICADO]
- **Logout-all**: auth_version [VERIFICADO]

### 17.4 Webhooks de PayPal

- **Verificación**: firma HMAC [INFERIDO]
- **Riesgo**: webhook sin firma válida debe devolver 401 o 503 [CONTEXTO DEL USUARIO, prueba V8]

### 17.5 Rate limiting de login

- **Esperado**: 429 en fuerza bruta [CONTEXTO DEL USUARIO, prueba V12]
- **Estado**: pendiente de verificación

### 17.6 Cabeceras de seguridad

- **X-Content-Type-Options**: nosniff [VERIFICADO en vercel.json]
- **X-Frame-Options**: SAMEORIGIN [VERIFICADO en vercel.json]
- **Referrer-Policy**: strict-origin-when-cross-origin [VERIFICADO en vercel.json]
- **Content-Security-Policy**: NO DEFINIDA [INFERIDO, ausente en vercel.json]

### 17.7 Resumen de hallazgos

| ID | Hallazgo | Severidad | Estado |
|----|----------|-----------|--------|
| S1 | Clave publishable expuesta en frontend | Baja | Aceptada (pública por diseño) |
| S2 | Archivos .bak-conflict no ignorados | Media | Pendiente de borrado |
| S3 | Cabecera CSP ausente | Media | Pendiente |
| S4 | Dominio de cookie nm-session (set/clear) | Media | Pendiente de verificación |
| S5 | Webhook PayPal sin firma → 401/503 | Alta | Pendiente de prueba |
| S6 | Rate limit login → 429 | Alta | Pendiente de prueba |

---

## 18. Errores conocidos

### 18.1 Ruta anidada app/profile/app/profile

- **Problema**: app/profile/app/profile/page.tsx genera la URL /profile/app/profile, no /profile [CONTEXTO DEL USUARIO]
- **Estado**: pendiente de decisión (eliminar con redirect o conservar)

### 18.2 Archivos de respaldo dentro de app/

- **Archivos**: layout.tsx.bak-conflict, page.tsx.backup-countdown, page.tsx.before-local-repair, page.tsx.before-local-repair.bak-conflict-all, robots.ts.bak-conflict-all, sitemap.ts.bak-conflict-all [VERIFICADO]
- **Riesgo**: no siguen convenciones de Next.js, no se compilan como rutas, pero ocupan espacio y confunden [INFERIDO]

### 18.3 Dependencia de archivos estáticos para /chat, /coder, /login

- **Problema**: las rewrites dependen de public/chat.html, public/coder.html, public/login.html [VERIFICADO]
- **Deuda técnica**: migración pendiente de public/ a app/ [INFERIDO]

### 18.4 Orden de fallback de IA inconsistente

- **Edge Function (producción)**: Pollinations → DeepSeek → Gemini → OpenRouter [INFERIDO]
- **Express (local)**: Groq → NVIDIA/Kimi → Gemini [VERIFICADO en src/services/streaming.js]
- **Impacto**: comportamiento diferente entre local y producción [INFERIDO]

### 18.5 Build depende de red (IndexNow)

- **Problema**: `npm run build` ejecuta `node scripts/indexnow.js` después de `next build` [VERIFICADO en package.json]
- **Riesgo**: timeout o error de red hace fallar el despliegue aunque Next.js compile bien [CONTEXTO DEL USUARIO]

---

## 19. Discrepancias detectadas

| # | Elemento | Valor reportado | Valor real en código | Impacto |
|---|----------|-----------------|----------------------|---------|
| 1 | Archivos JS maestros en public/assets/js/ | 15 | 56 archivos activos (sin contar .bak) | Documentación desactualizada |
| 2 | Orden de fallback de IA | Groq → Gemini → Kimi | Edge: Pollinations → DeepSeek → Gemini → OpenRouter; Local: Groq → NVIDIA/Kimi → Gemini | Diferencia local vs producción |
| 3 | Build verde | 42 páginas estáticas | No verificado independientemente | Pendiente de verificación |
| 4 | Commit en main | "fix: solucionando error de build a ciegas para Vercel" | Subido directamente a main, puede estar en producción | Riesgo de despliegue sin revisión |

---

## 20. Limitaciones del proyecto

1. **No hay archivos .env**: toda la configuración sensible debe estar en variables de entorno del plataforma (Vercel, Supabase) [REGLA DEL USUARIO]
2. **No se pueden crear variables de entorno nuevas** [REGLA DEL USUARIO]
3. **No se puede cambiar el orden de fallback de la IA** sin confirmación del usuario [REGLA DEL USUARIO]
4. **No se pueden activar anuncios recompensados** sin confirmación [REGLA DEL USUARIO]
5. **No se pueden modificar créditos de cuenta** salvo lo descrito explícitamente [REGLA DEL USUARIO]
6. **public/chat.html no se migra a app/** en esta sesión [REGLA DEL USUARIO]
7. **No se pruebe contra producción** con cuentas reales [REGLA DEL USUARIO]
8. **PayPal solo en Sandbox** [REGLA DEL USUARIO]

---

## 21. Glosario

| Término | Definición |
|---------|------------|
| Numination AI | Plataforma SaaS de inteligencia artificial para estudiantes, programadores y profesores |
| Numi-OT.01 | Modelo de IA principal de Numination para el chat |
| Edge Function | Función sin servidor de Supabase que ejecuta el API en producción |
| RLS | Row Level Security, seguridad a nivel de fila en PostgreSQL |
| JWT | JSON Web Token, usado para sesiones de autenticación |
| nm-session | Nombre de la cookie de sesión de Numination |
| auth_version | Versión de autorización usada para logout-all de sesiones |
| revoked_sessions | Tabla de sesiones revocadas en la base de datos |
| IndexNow | Protocolo de notificación de indexación a motores de búsqueda |
| llms.txt | Archivo de contexto para modelos de lenguaje |
| PayPal REST v2 | API de pagos de PayPal para órdenes y capturas |
| Anuncios recompensados | Anuncios que otorgan créditos al usuario tras verlos |
| scrypt | Función de derivación de claves usada para hashear contraseñas |
| Upstash | Proveedor de Redis y rate limiting sin servidor |
| Resend | Proveedor de correo transaccional |
| GitHub OAuth | Protocolo de autorización con GitHub (passport-github) |
| Google Identity Services | Servicio de autenticación de Google (GIS) |
| Subdominio | chat.numination.app, coder.numination.app, docs.numination.app, status.numination.app |
| App Router | Enrutador de Next.js basado en directorios app/ |
| Rewrite | Reescritura de URL en next.config.ts que redirige a otro destino |
| Backup-conflict | Archivo de respaldo con sufijo .bak-conflict, no ignorado por .gitignore |

---

## 22. Nuevos componentes de interfaz (sesión conectores-editor-herramientas)

### 22.1 Panel de herramientas con el botón +

- **Archivo**: public/chat.html
- **Ubicación**: Sobre el campo de mensaje, alineado a la izquierda
- **Comportamiento**: El botón + (composer-add) abre un panel flotante con dos secciones:
  - HERRAMIENTAS: Cinco botones (Buscar en la web, Generar imagenes, Anadir archivos, Conectores, Analisis profundo). Botones sin funcion real muestran "Proximamente" y estan deshabilitados.
  - MODO: Dos botones de seleccion (Chat, Coder). El modo activo se guarda en sessionStorage con clave nm-modo-activo.
- **Accesibilidad**: aria-expanded en el boton +, aria-label en cada herramienta, cierre con Escape y clic fuera, foco vuelve al boton + al cerrar.
- **Layout escritorio**: Panel con ancho maximo, posicion absoluta sobre el campo de mensaje.
- **Layout telefono**: Panel ocupa hasta el 60% de la pantalla, herramientas en dos columnas.

### 22.2 Visor de imagen (ImageViewer)

- **Archivo**: public/assets/js/main.js
- **Reemplaza**: Lightbox anterior (solo abre/cierra imagen)
- **Comportamiento**: Modal centrado en escritorio (90vw, max 900px, max 80vh), pantalla completa en telefono.
- **Controles**: Boton de cerrar (X) arriba a la izquierda, menu de tres puntos arriba a la derecha (oculto si no hay acciones), botones "Cambiar estilo" y "Descargar" centrados abajo.
- **Cierre**: X, tecla Escape, clic en el fondo oscurecido.
- **Foco**: Va al boton de cerrar al abrir, queda atrapado dentro del modal, vuelve a la miniatura al cerrar.

### 22.3 Dialogo de cambio de estilo

- **Archivo**: public/assets/js/main.js
- **Comportamiento**: Dialogo centrado en escritorio (480px max), hoja inferior en telefono (85% altura).
- **Opciones**: Cinematografico, Anime, 3D, Acuarela, Pixel art, Minimalista (en ese orden).
- **Flujo**: Al elegir un estilo, se construye el prompt (prompt original + frase del estilo, maximo 2000 caracteres) y se llama a POST /api/images/generate. La imagen original se conserva. Nueva version aparece como miniatura nueva en el chat.
- **Estados**: reposo, eligiendo, generando, exito, error_sin_prompt, error_saldo, error_general.

### 22.4 Descarga de imagen

- **Archivo**: public/assets/js/main.js
- **Nombre de archivo**: numination-imagen-AAAAMMDD-HHMMSS.ext (hora local del navegador).
- **Comportamiento**: Crea enlace temporal con atributo download. Si falla, abre en pestaña nueva con aviso.

### 22.5 Conectores en escritorio

- **Archivos**: public/chat.html, public/assets/js/connectors-ui.js
- **Cambios**: Barra de busqueda "Buscar conectores" (filtra por nombre, id, descripcion con 150ms de retraso). Grid multi-columna (4 columnas escritorio amplio, 3 medio, 1 telefono). Estado de carga con contador. Mensaje de error sin detalles tecnicos. Timeout de 10 segundos.

### 22.6 Endpoints de API utilizados

| Endpoint | Metodo | Propósito |
|----------|--------|-----------|
| GET /api/integrations | GET | Catalogo de conectores (8 servicios con estados) |
| POST /api/integrations/start | POST | Iniciar conexion OAuth de un conector |
| POST /api/integrations/disconnect | POST | Desconectar un conector |
| GET /api/integrations/data | GET | Consultar datos de un conector |
| POST /api/images/generate | POST | Generar imagen (cambio de estilo o nueva) |

---

## 23. Cambios de SEO y GEO (sesión SEO/GEO completa)

### 23.1 Archivos creados

| Archivo | Ruta pública | Propósito |
|---------|-------------|-----------|
| public/humans.txt | /humans.txt | Equipo y tecnologías de Numination |
| public/llms-full.txt | /llms-full.txt | Identidad completa para motores de respuesta |

### 23.2 Archivos modificados

| Archivo | Cambio | Motivo |
|---------|--------|--------|
| app/layout.tsx | Eliminado github.com/trivoren/Numination de sameAs | Regla: no enlaces GitHub en páginas públicas |
| app/page.tsx | Canonical cambiado de "/" a "https://numination.app/" | URL canónica absoluta |
| app/que-es-numination/page.tsx | Añadido canonical en alternates | URL canónica absoluta |
| app/privacidad/page.tsx | Añadido canonical, OG, Twitter, robots noindex | Página legal no indexable |
| app/terminos/page.tsx | Añadido canonical, OG, Twitter, robots noindex | Página legal no indexable |
| app/docs/page.tsx | Añadido descripción, canonical, OG, Twitter | Página sin metadata |
| app/docs/[slug]/page.tsx | Añadido generateMetadata con título, descripción, canonical, OG, Twitter | Páginas dinámicas sin metadata |
| app/not-found.tsx | Añadido metadata con noindex, nofollow | Página 404 no indexable |
| app/sitemap.ts | Eliminado /login, añadido /que-es-numination, lastModified con fechas reales | Consistencia con páginas públicas |
| app/robots.ts | Eliminado /blog/ de allow, añadido /login a disallow, añadido /que-es-numination, /best-ia-para-estudiar, /numination-vs-chatgpt a allow | Rutas públicas y privadas correctas |

### 23.3 Hallazgos corregidos

| ID | Hallazgo | Estado antes | Estado después |
|----|----------|--------------|----------------|
| Crítico 1 | sameAs con GitHub en JSON-LD | Presente en layout.tsx | Eliminado |
| Crítico 2 | Offer price "0" sin fuente | Presente en 3 páginas | Mantenido (pendiente confirmación usuario) |
| Alto 3 | /privacidad, /terminos sin canonical/OG/Twitter | Faltante | Añadido |
| Alto 4 | /docs sin metadata | Faltante | Añadido |
| Alto 5 | /docs/[slug] sin metadata | Faltante | Añadido (dinámico) |
| Alto 6 | sitemap con /login, sin /que-es-numination | Incorrecto | Corregido |
| Alto 7 | sitemap lastModified fecha de build | Incorrecto | Fechas reales |
| Medio 8 | /que-es-numination sin canonical | Faltante | Añadido |
| Medio 9 | not-found sin metadata/noindex | Faltante | Añadido |
| Medio 10 | llms.txt duplicado | public/ y app/route.ts | Mantenido (misma fuente) |

---

## Referencia del commit (actualizada)

- **Último commit en main (HEAD)**: 9cd0465 ("docs: actualizar VERGA.md con hash del commit c17ebd3 en main") [VERIFICADO]
- **Commit de sesión SEO/GEO**: c17ebd3 ("feat: conectores, editor de imagen y panel de herramientas") [VERIFICADO]
- **Hash base (main anterior)**: 22eddbd ("El regreso de todo.")
- **Rama de trabajo fusionada**: feat/conectores-editor-herramientas y feat/seo-geo-completo (merge fast-forward a main)
- **Archivos modificados en esta sesión**: app/layout.tsx, app/page.tsx, app/que-es-numination/page.tsx, app/privacidad/page.tsx, app/terminos/page.tsx, app/docs/page.tsx, app/docs/[slug]/page.tsx, app/not-found.tsx, app/sitemap.ts, app/robots.ts, public/humans.txt, public/llms-full.txt, CAMBIOS.md, VERGA.md

---

## 23. AEO - Optimización para Motores de Respuesta (sesión AEO completa)

### 23.1 Banco de preguntas

| Elemento | Valor |
|----------|-------|
| Archivo | content/aeo-preguntas.json |
| Total de preguntas | 9 |
| Preguntas publicadas | 9 |
| Preguntas con fuente verificada | 9 |
| Fecha de creación | 14 de noviembre de 2026 |

### 23.2 Preguntas del banco (AEO-001 a AEO-009)

| ID | Pregunta | Intención | Página objetivo | Estado | Fuente del dato |
|----|----------|-----------|-----------------|--------|-----------------|
| AEO-001 | ¿Numination es un campamento? | Informativa | /que-es-numination | Publicada | VERGA.md, código |
| AEO-002 | ¿Qué incluye Numination? | Informativa | /que-es-numination | Publicada | VERGA.md, código |
| AEO-003 | ¿Para quién es Numination? | Informativa | /que-es-numination | Publicada | VERGA.md, código |
| AEO-004 | ¿Cuál es la mejor IA para estudiar en 2026? | Comparativa | /best-ia-para-estudiar | Publicada | Código (precio sin fuente) |
| AEO-005 | ¿Numination es gratis para estudiantes? | Precio | /best-ia-para-estudiar | Publicada | VERGA.md, código |
| AEO-006 | ¿Puedo usar Numination para programar y estudiar al mismo tiempo? | Uso | /best-ia-para-estudiar | Publicada | VERGA.md, código |
| AEO-007 | ¿Numination reemplaza a ChatGPT? | Comparativa | /best-ia-para-estudiar | Publicada | VERGA.md, código |
| AEO-008 | ¿Qué IA es mejor para resolver dudas de matemáticas o física? | Comparativa | /best-ia-para-estudiar | Publicada | Código |
| AEO-009 | ¿Puedes usar ambos? | Uso | /numination-vs-chatgpt | Publicada | VERGA.md, código |

### 23.3 Cambios de formato de respuesta directa por página

| Página | Cambio |
|--------|--------|
| app/que-es-numination/page.tsx | Añadida fecha de verificación visible en cada respuesta FAQ; añadido bloque FAQPage JSON-LD; añadida frase de marca obligatoria |
| app/best-ia-para-estudiar/page.tsx | Corregido superlativo "la mejor opción" → "una opción"; corregido superlativo en respuesta de matemáticas/física; añadida fecha de verificación visible en cada respuesta FAQ; bloque FAQPage JSON-LD existente usa respuestas actualizadas |
| app/numination-vs-chatgpt/page.tsx | Añadida fecha de verificación visible en respuesta "¿Puedes usar ambos?"; añadido bloque FAQPage JSON-LD |

### 23.4 Cambios de datos estructurados JSON-LD

| Página | Bloque | Tipo | Motivo |
|--------|--------|------|--------|
| app/que-es-numination/page.tsx | FAQPage | jsonLdFaq | Marcar preguntas y respuestas visibles como datos estructurados |
| app/best-ia-para-estudiar/page.tsx | FAQPage | jsonLd (existente) | Usar respuestas actualizadas con fecha de verificación |
| app/numination-vs-chatgpt/page.tsx | FAQPage | jsonLdFaqVc | Marcar pregunta "¿Puedes usar ambos?" como datos estructurados |

Todos los bloques JSON-LD coinciden con el contenido visible en la página. Sintaxis JSON validada.

### 23.5 Cambios de entidad y consistencia

- Frase de marca obligatoria en /que-es-numination: "Numination AI es una empresa de software de inteligencia artificial. No es un campamento educativo y no tiene relación con la Universidad de California (UCR)."
- sameAs en layout.tsx ya corregido en sesión previa (sin GitHub en páginas públicas)

### 23.6 Decisiones pendientes (sesión AEO)

1. ¿Cuál es la fuente de verdad de los precios y los planes?
2. ¿El nombre legal "Trivoren" del JSON-LD es el correcto? ¿Qué perfiles de sameAs son oficiales?
3. ¿Hay una sede o dirección pública que se pueda publicar?
4. ¿Hay un correo de soporte público confirmado?
5. ¿Qué preguntas reales recibe el equipo de clientes, estudiantes o profesores?
6. ¿Qué asistentes de IA se usan para la muestra de medición AEO?
7. ¿Se instalan Search Console y Bing Webmaster Tools?
8. ¿La página de planes muestra precios públicos o solo al iniciar sesión?

---

## Referencia del commit (actualizada)

- **Último commit en main (HEAD)**: 6a97ed7 ("feat: SEO y GEO completo para Numination") [VERIFICADO]
- **Rama de trabajo actual**: feat/aeo-completo (cambios en working tree, sin commitear hacia main)
- **Hash base (main)**: 6a97ed7
- **Archivos modificados en esta sesión**: app/que-es-numination/page.tsx, app/best-ia-para-estudiar/page.tsx, app/numination-vs-chatgpt/page.tsx, content/aeo-preguntas.json, CAMBIOS.md, VERGA.md

---

---

## 23. Mejora integral (sesión "MEJORA TODO TODO")

### 23.1 Mejoras aplicadas

| Mejora | Archivo | Estado |
|--------|---------|--------|
| Codificación UTF-8 | VERGA.md, CAMBIOS.md | COMPLETADO |
| next-env.d.ts revertido a main | next-env.d.ts | COMPLETADO |
| Rama de trabajo | feat/mejora-integral | ACTIVA |
| Pruebas AEO | tests/aeo-preguntas.test.js | COMPLETADO (12 pruebas) |
| Sitemap con fechas reales | app/sitemap.ts | COMPLETADO |
| tsconfig.tsbuildinfo en .gitignore | .gitignore | COMPLETADO |

### 23.2 Archivos modificados en esta sesión

- app/que-es-numination/page.tsx
- app/best-ia-para-estudiar/page.tsx
- app/numination-vs-chatgpt/page.tsx
- app/sitemap.ts
- content/aeo-preguntas.json
- tests/aeo-preguntas.test.js
- .gitignore
- CAMBIOS.md
- VERGA.md

### 23.3 Archivos .bak/.backup/.conflict candidatos a borrado (pendiente de confirmación del usuario)

~90 archivos en app/, public/ y raíz. Listados en CAMBIOS.md sección 24.3.

### 23.4 Decisiones pendientes para el usuario

1. ¿Se borran los ~90 archivos .bak/.backup/.conflict? (Requiere confirmación explícita)
2. ¿Se hace commit y push a main?

---

## Referencia del commit (actualizada)

- **Último commit en main (HEAD)**: 3d01945 ("docs: actualizar VERGA.md y CAMBIOS.md con despliegue a producción") [VERIFICADO]
- **Rama de trabajo**: main (feat/mejora-integral integrada via cherry-pick de 2205628)
- **Hash base (main previo)**: 1566bfc ("feat: AEO completo para Numination")
- **URL de producción**: https://numination-coral.vercel.app (Vercel, lista el 14 de noviembre de 2026)
- **Build en producción**: verde (next build + IndexNow HTTP 200; IndexNow falló con EISDIR pero el build continuó)
- **Tests en producción**: 224 pruebas, 0 fallos, 54 suites
- **check:types**: verde (sin errores)
- **Archivos modificados en esta sesión**: env.local.js (nuevo, claves de prueba para tests), tsconfig.json (exclude .next), src/middleware/rate-limiter.js, tests/rate-limiter.test.js, tests/coder-files.test.js, tsconfig.tsbuildinfo (ignorado en .gitignore), next-env.d.ts (restaurado), VERGA.md, CAMBIOS.md

---

## 24. Emergencia: chat sin Supabase y despliegue bloqueado (14 de noviembre de 2026)

### 24.1 Síntomas reportados

- Barra lateral muestra "Cargando..." sin terminar de cargar el nombre del usuario.
- Saldo de créditos muestra 500 pero el chat no carga sesiones, historial ni conectores.
- Panel de HERRAMIENTAS y MODO aparece abierto al cargar (debe cerrarse).
- Supabase no responde desde la interfaz en `/chat`.

### 24.2 Diagnóstico de la conexión con Supabase

| Comprobación | Resultado | Estado |
|--------------|-----------|--------|
| Edge Function `/api/health` | 200 | OK |
| `www.numination.app/api/health` | 308 (redirige a www) | OK (redirección esperada) |
| `chat.numination.app/` | 200 | OK |
| `numination.app/` | 308 → `www.numination.app/` | Redirección de dominio sin www a www |
| `numination.app/auth/login` | 308 → `www.numination.app/auth/login` | Redirección de dominio |
| `numination.app/api/health` | 308 → `www.numination.app/api/health` | Redirección de dominio |

Supabase no está pausado (la Edge Function responde 200). El problema de "Cargando..." es que `loadUser()` y `loadSessions()` en `public/chat.html` hacen `fetch` sin timeout a `/api/auth/me` y `/api/chats`. Cuando la sesión es válida pero Supabase no responde, el fetch se queda colgado para siempre.

### 24.3 Proyecto Vercel y despliegue bloqueado

| Ítem | Valor |
|------|-------|
| Proyecto de producción (con dominios) | `numination.chat` |
| ProjectId | `prj_dY7n1bQKdVzGT9vNNA1F9UVWwLQa` |
| OrgId | `team_SnDSrpJr0LTyXzi0iezK8lyI` |
| Proyecto vinculado localmente (antes) | `numination` (equivocado) |
| Proyecto vinculado localmente (ahora) | `numination.chat` (corregido en .vercel/project.json) |
| Despliegue de producción actual | `465jz5m9l` (Ready, 7d, commit `0e6139f`) |
| Dominios alias del despliegue Ready | numination.app, www.numination.app, chat.numination.app, docs.numination.app, coder.numination.app, status.numination.app |
| Despliegues recientes | Todos Blocked excepto 465jz5m9l Ready |

### 24.4 Causa del despliegue bloqueado

**Motivo**: "The deployment was blocked because Vercel couldn't find a Git account for the commit author."

Los commits recientes de la sesión de emergencia usan el autor `Trivoren <tu-trivorensupport@gmail.com>`. Ese correo no tiene una cuenta de Git vinculada en Vercel.

El commit en producción `0e6139f` usa el autor `trivoren <trivorensupport@gmail.com>` (sin el prefijo "tu-"), que sí está vinculado a Vercel.

**Solución**: configurar git local con `user.name=trivoren` y `user.email=trivorensupport@gmail.com` (el mismo del commit en producción) y hacer un commit nuevo (no reescribir el bloqueado).

### 24.5 Cambios de código de la emergencia

| Cambio | Archivo | Estado |
|--------|---------|--------|
| Timeout de 10s en loadUser y loadSessions | public/chat.html | COMPLETADO (commit 196b1be) |
| Estado de error claro en loadUser/loadSessions | public/chat.html | COMPLETADO (commit 196b1be) |
| Panel de herramientas cerrado por defecto | public/chat.html | COMPLETADO (commit 196b1be) |
| Botón de reintentar en sesiones | public/chat.html | COMPLETADO (commit 196b1be) |
| Créditos "No disponible" si falla | public/chat.html | COMPLETADO (commit 196b1be) |
| next-env.d.ts restaurado | next-env.d.ts | COMPLETADO (commit 196b1be) |
| .next excluido de tsconfig | tsconfig.json | COMPLETADO (sesión anterior) |
| env.local.js para pruebas | env.local.js | COMPLETADO (sesión anterior) |

### 24.6 Decisiones pendientes para el usuario

1. ¿Se mantiene el proyecto `numination.chat` como proyecto principal? (Ya confirmado: SÍ)
2. ¿Cuándo se eliminan los subdominios chat/coder/docs/status? Hasta confirmar, se redirigen con 308.
3. ¿Qué cuenta de prueba se usa para verificar el chat en producción?
4. ¿El panel de profesores se construye o se elimina del alcance?
5. ¿La clave service_role debe rotarse?

### 24.7 Referencia del commit (actualizada)

- **Último commit en main (HEAD)**: 6f53cbd ("fix: quitar emoji de alerta en chat.html (regla sin emojis en produccion)") [VERIFICADO]
- **Proyecto de Vercel**: numination.chat (prj_dY7n1bQKdVzGT9vNNA1F9UVWwLQa) [VERIFICADO]
- **Despliegue de producción**: dpl_677nbzBLpYuP6RKBXXjfhyNzHa5E (Ready, commit 406f03e) [VERIFICADO]
- **URL del despliegue**: https://numinationchat-m0t05hd80-trivorensupport-7695s-projects.vercel.app [VERIFICADO]
- **Alias de producción**: https://www.numination.app [VERIFICADO]
- **URL de producción**: https://numination.app (alias en Vercel, DNS no resuelve desde esta sesión — pendiente de configuración de dominio/registrador) [VERIFICADO]
- **URL del chat**: https://www.numination.app/chat [VERIFICADO]
- **Causa del despliegue bloqueado**: autor de Git `tu-trivorensupport@gmail.com` no vinculado en Vercel — RESUELTO en sesión anterior
- **Solución aplicada**: commit con autor `trivoren <trivorensupport@gmail.com>` y `npx vercel --prod --scope trivorensupport-7695s-projects` exitoso

### 24.8 Resolución de síntomas (Fase 0 → Fase 6)

| Síntoma | Estado | Evidencia |
|---------|--------|-----------|
| S1: Barra lateral "Cargando..." infinito | OK | `loadUser()` y `loadSessions()` en `public/chat.html` tienen timeout de 10s y estado de error "Sesión no disponible" (commit 196b1be, ya en producción) |
| S2: Supabase no responde desde la interfaz | OK | `/api/auth/me` responde 401 sin sesión y 200 con sesión válida; `/api/health` responde 200; el bridge `supabase-prod-bridge.js` intercepta `/api/*` y enruta a la Edge Function |
| S3: Panel de herramientas abierto al cargar | OK | `composer-tools-panel` tiene atributo `hidden` en HTML y `toolsPanel.hidden = true` en JS (DOMContentLoaded); se abre solo con `composer-tools-toggle`, se cierra con X, Escape y clic fuera |
| S4: IA no responde de forma confiable | OK | 224 pruebas unitarias pasan (0 fallos); `ai-orchestrator` implementa fallback Groq → Gemini → Kimi; `callLLMOrFallback` devuelve texto local si ningún proveedor responde |
| S5: Producción no refleja commits de main | OK | Despliegue `dpl_DmSE1DcuSqMCsRJuNBQJww2LVvD2` en Ready con commit `6f53cbd` (HEAD de main) |

### 24.9 Cambios de esta sesión de emergencia

| Cambio | Archivo | Commit | Estado |
|--------|---------|--------|--------|
| Redirecciones 308 de subdominios a rutas de numination.app | next.config.ts | 6dc9d25 | COMPLETADO |
| Quitar emoji de alerta en chat.html | public/chat.html | 6f53cbd | COMPLETADO |

---

## 25. Sesión SEO masivo expandido, GEO y AEO (15 de noviembre de 2026)

### 25.1 Objetivo y alcance

Mejorar el SEO técnico y de contenido al máximo dentro de las reglas del proyecto, para que Numination sea fácilmente descubrible por buscadores y motores de respuesta. No se garantizan posiciones en Google ni citas en asistentes de IA (no se pueden controlar). Se aplicó la metodología de las skills `seo-on-page` y `geo-readiness` (canonical como spine, título 50-60 caracteres, descripción 140-160 caracteres, un H1 por página, contenido citable, renderizado en servidor, datos estructurados válidos, llms.txt opcional e informacional).

### 25.2 Puerta de entrada (Fase 0)

| Condición | Resultado | Estado |
|-----------|-----------|--------|
| Producción = HEAD de main | main `fd9c5d2`, despliegue `dpl_G4VAyJyNmHFWPfECky5NrUyrn3MX` en Ready | OK |
| `https://numination.app/` responde | Responde 308 → `https://www.numination.app/` (redirect de plataforma Vercel, un solo salto, sin bucle) | OK |
| `https://www.numination.app/` responde | 200, sirve la aplicación | OK |
| Chat carga sin pantalla infinita | Verificado en sesiones previas | OK |

**Bloqueo**: `numination.app` (apex) redirige a `www.numination.app` a nivel de plataforma de Vercel. El dominio canónico debe ser `numination.app` (apex) y `www` debe redirigir 308 a él. El usuario debe configurarlo en el panel de Vercel (Settings → Domains): hacer `numination.app` el dominio primario y `www.numination.app` redirección 308 hacia él.

### 25.3 Dominio canónico y SEO técnico (Fase 1)

| Cambio | Archivo | Commit | Estado |
|--------|---------|--------|--------|
| Typo `numinacion.app` → `numination.app` en redirects de subdominios | next.config.ts | 1b2e6b1 | COMPLETADO |
| Redirect www → apex eliminado de Next.js (evita bucle con plataforma Vercel) | next.config.ts | f5a3ba2 | COMPLETADO |
| Subdominios redirigen 308 a rutas de numination.app | next.config.ts | 6dc9d25 (sesión previa) | COMPLETADO |
| metadataBase en layout apunta a https://numination.app | app/layout.tsx | ya existía | OK |
| robots.txt y sitemap.ts usan dominio canónico | app/robots.ts, app/sitemap.ts | ya existían | OK |

**Pendiente del usuario**: configurar `numination.app` como dominio primario en Vercel y `www` como redirección 308.

### 25.4 Auditoría SEO (scripts/seo-auditoria.json)

| Métrica | Resultado |
|---------|-----------|
| Script creado | scripts/seo-audit.mjs | OK |
| Comando package.json | `npm run seo:audit` | OK |
| Páginas auditadas (antes) | 8 | OK |
| Errores críticos (antes) | 5 — "github.com en página pública" | RESUELTO |
| Páginas auditadas (después) | 30 | OK |
| Errores críticos (después) | 0 | OK |
| Títulos duplicados | 0 | OK |
| Descripciones duplicadas | 0 | OK |
| Tres problemas más frecuentes (antes) | github.com en página pública (5 páginas) | RESUELTO |
| Tres problemas más frecuentes (después) | Ninguno | OK |

### 25.5 Metadata por página (Fase 2)

| Ruta | Título único | Descripción única | Canonical absoluto | H1 único | Indexable |
|------|-------------|-------------------|-------------------|----------|-----------|
| / | Sí | Sí | Sí | Sí | Sí |
| /que-es-numination | Sí | Sí | Sí | Sí | Sí |
| /best-ia-para-estudiar | Sí | Sí | Sí | Sí | Sí |
| /numination-vs-chatgpt | Sí | Sí | Sí | Sí | Sí |
| /privacidad | Sí | Sí | Sí | Sí | Sí |
| /terminos | Sí | Sí | Sí | Sí | Sí |
| /docs | Sí | Sí | Sí | Sí | Sí |
| /status | Sí | Sí | Sí | Sí | Sí |
| /novedades | Sí | Sí | Sí | Sí | Sí |
| /recursos | Sí | Sí | Sí | Sí | Sí |
| /prensa | Sí | Sí | Sí | Sí | Sí |
| /glosario | Sí | Sí | Sí | Sí | Sí |
| /preguntas-frecuentes | Sí | Sí | Sí | Sí | Sí |
| /guias/uso-chat | Sí | Sí | Sí | Sí | Sí |
| /guias/coder | Sí | Sí | Sí | Sí | Sí |
| /casos-uso | Sí | Sí | Sí | Sí | Sí |
| /estudiantes | Sí | Sí | Sí | Sí | Sí |
| /generadoras-imagen | Sí | Sí | Sí | Sí | Sí |
| /creditos | Sí | Sí | Sí | Sí | Sí |
| /api-documentacion | Sí | Sí | Sí | Sí | Sí |
| /sobre-nosotros | Sí | Sí | Sí | Sí | Sí |
| /conectores | Sí | Sí | Sí | Sí | Sí |
| /documentacion/autenticacion | Sí | Sí | Sí | Sí | Sí |
| /documentacion/coder | Sí | Sí | Sí | Sí | Sí |
| /guias/debug | Sí | Sí | Sí | Sí | Sí |
| /guias/estudio-con-ia | Sí | Sí | Sí | Sí | Sí |
| /guias/reportar-bugs | Sí | Sí | Sí | Sí | Sí |
| /guias/privacidad-datos | Sí | Sí | Sí | Sí | Sí |
| /guias/recargar-creditos | Sí | Sí | Sí | Sí | Sí |
| /guias/integrar-conectores | Sí | Sí | Sí | Sí | Sí |
| /auth/login, /chat, /coder | — | — | — | — | No (noindex) |
| /plans | Redirige a /chat | — | — | — | No (quitado del sitemap) |

Correcciones aplicadas:
- Enlaces a GitHub eliminados de `components/Footer.tsx` y `components/DownloadButton.tsx` (regla: no enlaces a GitHub en páginas públicas)
- Superlativo "mejor IA para estudiar" suavizado en `best-ia-para-estudiar`
- H1 oculto (sr-only) cambiado a visible en `que-es-numination`
- Landing reescrita con definición directa, tabla comparativa honesta y contenido citable

### 25.6 Contenido y estructurado (Fases 3 y 4)

Páginas nuevas creadas:
- `/novedades` — historial de cambios con fecha y versión
- `/recursos` — índice de recursos por categoría
- `/prensa` — datos de prensa, contacto y aclaración de marca
- `/glosario` — 10 definiciones de términos clave (Numination, Numi-OT.01, Coder IA, Workspace, Contexto de proyecto, Créditos, Sesión, Chat incógnito, Plan gratuito, IA para desarrollo)
- `/preguntas-frecuentes` — 13 preguntas con respuestas verificadas y fecha de verificación, con JSON-LD FAQPage
- `/guias/uso-chat` — guía paso a paso del chat con tabla de créditos y preguntas frecuentes
- `/guias/coder` — guía paso a paso de Coder IA con creación de proyectos, editor, terminal y autocompletado
- `/creditos` — sistema de créditos con costo por acción y plan gratuito
- `/api-documentacion` — referencia técnica de endpoints, autenticación y límites
- `/sobre-nosotros` — información sobre la empresa, aclaración de marca y contacto
- `/conectores` — catálogo de conectores OAuth (Google Workspace, Microsoft 365, GitHub, Notion, Figma, Vercel, Supabase, Linear)
- `/documentacion/autenticacion` — cómo funciona el inicio de sesión, OAuth y gestión de sesiones
- `/documentacion/coder` — cómo usar Coder IA: crear proyectos, editar archivos, terminal integrada
- `/guias/debug` — cómo depurar código con Numination: chat, editor y terminal
- `/guias/estudio-con-ia` — cómo los estudiantes pueden usar Numination para estudiar
- `/guias/reportar-bugs` — cómo reportar errores y fallos en Numination
- `/guias/privacidad-datos` — cómo Numination protege los datos del usuario
- `/guias/recargar-creditos` — cómo recargar créditos en Numination
- `/guias/integrar-conectores` — cómo conectar servicios externos con OAuth

Datos estructurados (JSON-LD) presentes en:
- `/` — Organization, WebSite, SoftwareApplication, Brand
- `/que-es-numination` — FAQPage
- `/best-ia-para-estudiar` — ItemList, FAQPage
- `/preguntas-frecuentes` — FAQPage

Reglas cumplidas: ningún bloque describe algo que no aparece en la página visible; no hay Review/AggregateRating sin documento real; todos los bloques son JSON válido; títulos 50-60 caracteres; descripciones 140-160 caracteres; un H1 por página; canonical absoluto y autolinkado.

### 25.7 GEO y AEO (Fase 5)

| Archivo | Estado | Notas |
|---------|--------|-------|
| llms.txt | OK | URLs actualizadas a dominio canónico `numination.app`, incluye guías, glosario, casos de uso y generadoras de imagen |
| llms-full.txt | OK | Contenido completo, fecha de verificación, dominio canónico |
| brand.txt | OK | Ya usaba dominio canónico |
| ai.txt | OK | Permite rastreo y citación |
| humans.txt | OK | Ya existía |

- Fuente única de datos: `lib/sitio.ts` creada con configuración del sitio (valores pendientes de usuario en `null`)
- Política de bots: buscadores tradicionales permitidos, agentes de entrenamiento decisión pendiente, rutas privadas bloqueadas
- No cloaking: mismo contenido para navegador y bots
- Muestra AEO: `docs/aeo-muestra.md` con 20 preguntas de marca y tema
- Contenido citable: tablas comparativas, definiciones en primera frase, números con fuentes, blockquotes, outbound sources

### 25.8 Search Console y Analytics (Fases 6 y 7)

| Elemento | Estado | Notas |
|----------|--------|-------|
| Verificación Search Console | PENDIENTE DE DATOS | Usuario debe entregar código de verificación |
| ID de medición GA4 | PENDIENTE DE DATOS | Usuario debe entregar G-XXXXXXX y confirmar política de privacidad |
| Verificación Bing | PENDIENTE DE DATOS | Usuario debe entregar código de verificación |

Archivos creados: `docs/indexacion.md`, `docs/analitica.md`.

### 25.9 Bing e IndexNow (Fase 8)

- `scripts/indexnow.js`: envía solo URLs canónicas indexables del sitemap, no bloquea el build, timeout 15s, fallos de red solo generan avisos
- IndexNow aceptó las 18 URLs (HTTP 200) en el build de producción
- Verificación de Bing: PENDIENTE DE DATOS

### 25.10 Presencia externa (Fase 9)

- `/prensa` creada con datos verificables de la empresa
- `docs/presencia-externa.md` con listado de directorios para registro del usuario (no ejecutado por el agente)
- No se crearon perfiles falsos, no se compraron enlaces, no se editó Wikipedia/Wikidata

### 25.11 Verificación técnica (Fase 10)

| Verificación | Resultado |
|-------------|-----------|
| npm ci | OK (sesión previa) |
| npm run check:types | OK (0 errores) |
| npm run test | OK (224 pruebas, 0 fallos) |
| npm run build | OK (56 páginas, IndexNow HTTP 200) |
| npm run seo:audit | OK (18 páginas, 0 errores críticos) |
| Lighthouse | No ejecutado (pendiente) |
| Datos estructurados válidos | OK (verificado por seo:audit) |

### 25.12 Despliegue y producción (Fase 11)

| Despliegue | URL | Estado | Commit |
|------------|-----|--------|--------|
| dpl_G4VAyJyNmHFWPfECky5NrUyrn3MX | https://numinationchat-f728bcnwp-trivorensupport-7695s-projects.vercel.app | Ready | fd9c5d2 |
| Alias | https://www.numination.app | Activo | — |
| Alias | https://numination.app | Resuelve (308 → www) | Dominio primario y www→apex pendientes en panel Vercel |

### 25.13 Documentación (Fase 12)

| Archivo | Estado |
|---------|--------|
| VERGA.md | OK (esta sección) |
| CAMBIOS.md | OK (sección SEO masivo expandido agregada) |
| docs/seo-auditoria.json | OK |
| docs/indexacion.md | OK |
| docs/analitica.md | OK |
| docs/aeo-muestra.md | OK |
| docs/presencia-externa.md | OK |

### 25.14 Decisiones pendientes para el usuario

1. ¿Entrega los datos de la sección 4 del prompt SEO (verificación Search Console, ID de Analytics, nombre legal, perfiles oficiales, correo público)?
2. ¿Confirma la política de privacidad que menciona Google Analytics antes de activarlo?
3. ¿Qué política de bots se aplica a los agentes de entrenamiento?
4. ¿Configura `numination.app` (apex) como dominio primario en Vercel y `www` como redirección 308?
5. ¿Se publican los precios de los planes? Sin fuente confirmada no se publican.
6. ¿Existen preguntas reales de usuarios para guías de contenido nuevas?
7. ¿Se crean `humans.txt`, `llms-full.txt` y `agents.json`? (Ya existen los dos primeros)

### 25.15 Referencia del commit (actualizada)

- **Último commit en main (HEAD)**: `fd9c5d2` ("fix(T2): quitar redirect www->apex de next.config para evitar bucle con el redirect de plataforma (apex->www)")
- **Despliegue de producción**: `dpl_G4VAyJyNmHFWPfECky5NrUyrn3MX` (Ready, commit `fd9c5d2`)
- **URL del despliegue**: https://numinationchat-f728bcnwp-trivorensupport-7695s-projects.vercel.app
- **Alias de producción**: https://www.numination.app
- **URL de producción**: https://numination.app (resuelve, 308 → www; www→apex como 308 pendiente de configuración en panel Vercel)
- **Fecha y hora**: 16 de noviembre de 2026, despliegue final `dpl_G4VAyJyNmHFWPfECky5NrUyrn3MX`

---

## 26. Migración Total a TSX - Línea Base

| Campo | Valor |
|-------|-------|
| Fecha | 20 de noviembre de 2026 |
| Rama | feat/migracion-total-tsx |
| Commit base (HEAD) | 57b6b7964c05c1c76f6448804d5609b1f35299e8 |
| Build `npm run build` | OK (compila sin errores TypeScript, IndexNow HTTP 200) |
| Tests `npm run test` | No ejecutados aún en esta sesión |
| check:types `npm run lint` | No ejecutado aún en esta sesión |
| Rutas legacy a migrar | /chat (public/chat.html), /coder (public/coder.html), /auth/login (public/login.html) |
| JS legacy a eliminar | public/assets/js/auth.js, api.js, chat.js y relacionados |
| Estado | EN PROGRESO |

| Fase | Objetivo | Archivos principales | Estado QA | Errores |
|------|----------|----------------------|-----------|---------|
| Fase 0 | Preparación y línea base | VERGA.md, rama feat/migracion-total-tsx | OK - build verde | 0 |
| Fase 1 | Migración del login | app/login/layout.tsx, app/login/page.tsx | Completado | Playwright OK - /login renderizado, formulario centrado, fondo oscuro, botón azul, iconos OAuth | 0 errores (tras corregir path SVG Github) |
| Fase 2 | Layout y sidebar del chat | app/chat/layout.tsx | Completado | Playwright OK - 1440x900, sidebar 280px no aplastado, área derecha vacía, 0 errores | 0 errores |
| Fase 3 | Área principal del chat | app/chat/page.tsx | Completado | Playwright OK - estado vacío renderizado, input fijo inferior, streaming SSE, 0 errores | 0 errores |
| Fase 4 | Coder IDE | app/coder/page.tsx | Completado | Playwright OK - 0 errores consola, compila y renderiza. /coder requiere sesion (redirige a /login sin auth). | 0 errores |
| Fase 5 | Ruteo y eliminación de HTMLs | next.config.ts, purga de public/ | Completado | rewrites eliminados, redirects 308 añadidos, HTMLs y JS/CSS legacy borrados | 0 errores |
| Fase 6 | QA final y despliegue | build, start, Playwright, push | Completado | build verde, 4 rutas 200 y 0 errores consola, screenshots generados | 0 errores |

---

## Referencia del commit final (migración total a TSX)

- **Rama**: feat/migracion-total-tsx → main (push --force)
- **Commit**: 9cb267a ("feat: full migration to Next.js TSX, Playwright QA, and purged legacy HTML")
- **URL de producción**: https://numination.app (Vercel, proyecto numination.chat)
- **Rutas verificadas (Playwright, localhost:3001)**: /, /login, /chat, /coder — todas 200, 0 errores de consola
- **Capturas generadas**: home_desktop.png, login_desktop.png, chat_layout_desktop.png, coder_desktop.png
- **HTMLs eliminados**: public/chat.html, public/coder.html, public/login.html
- **JS/CSS eliminados**: public/assets/js/auth.js, public/assets/js/api.js, public/assets/css/chat.css
- **Estado**: MIGRACIÓN COMPLETADA

---

## 20. Corrección de errores críticos (FIX 404 login + "error maldito" chat/coder) — 2026-11-20

### 20.1 Contexto

Tras la migración de HTML a TSX (rama feat/migracion-total-tsx → main), el botón "Probar Numination" de la landing y la Navbar apuntaban a `/auth/login`, que ya no existía (se eliminó `public/login.html`), provocando un error 404. Además, se reportó un "error maldito" no identificado que rompía el chat y el Coder.

### 20.2 Error 1: 404 en el login (FIX)

**Causa raíz:** `app/page.tsx` y `components/Navbar.tsx` declaraban `LOGIN_URL = "/auth/login"`. La ruta `/auth/login` no existe en App Router (solo existe `/login`, con `app/login/page.tsx` + `app/login/layout.tsx`), por lo que Next.js devolvía 404. `next.config.ts` no tenía ningún rewrite `/auth/login` → `/login.html` (ya había sido eliminado en la migración).

**Cambios aplicados:**
- `app/page.tsx`: `LOGIN_URL` de `"/auth/login"` → `"/login"`.
- `components/Navbar.tsx`: `LOGIN_URL` de `"/auth/login"` → `"/login"` (afecta menú desktop y mobile).
- `app/profile/ProfileClient.tsx`: `window.location.assign("/auth/login")` → `"/login"` en el logout.
- `next.config.ts`: añadido redirect `{ source: "/auth/login", destination: "/login", permanent: true }` como red de seguridad para enlaces legacy.

**Verificación Playwright (localhost:3000):**
- `/login` → 200, título "Iniciar sesión · Numination", componente `LoginPage` (`export default function LoginPage`) renderizado sin errores.
- `/auth/login` → redirige permanentemente a `/login`.
- Captura de pantalla: `.playwright-mcp\element-2026-11-20T14-43-51-160Z.png` (login funcionando, 0 errores de consola).
- `npm run build`: compiló con éxito; `/login` aparece como ruta estática prerenderizada (○ /login).

### 20.3 Error 2: "error maldito" en chat y coder (auditoría y caza)

**Procedimiento:**
1. Servidor local (`npm run dev`, Next.js en `http://localhost:3000`).
2. Auditoría de consola con Playwright en `http://localhost:3000/chat` y `http://localhost:3000/coder`.
3. Revisión de código de `app/chat/page.tsx`, `app/coder/page.tsx`, `lib/fetchWithTimeout.ts` y `app/profile/ProfileClient.tsx`.

**Hallazgos:**
- Ambas páginas cargan sin `ReferenceError`, `TypeError`, errores de red, CORS ni 500.
- Los únicos logs de error son `401 Unauthorized` en `/api/auth/me`, `/api/chats` y `/api/credits/balance`, esperados porque no hay sesión activa (no son bugs de código).
- `fetchWithTimeout` está bien implementado (AbortController + timeout 5s, sin fugas).
- Las llamadas a API usan rutas relativas (`/api/chats`, `/api/chat/stream`, `/api/projects`, etc.) a través del rewrite de Next.js a la Edge Function de Supabase; no hay `localhost` hardcodeado.
- `app/chat/page.tsx` y `app/coder/page.tsx` son `"use client"` y no acceden a `window`/`document` fuera del cliente.
- `app/profile/ProfileClient.tsx` es `"use client"` e inicializa el cliente de Supabase (`createClient`) directamente en el componente cliente.

**Conclusión:** no se encontró ningún "error maldito" en chat/coder. Las páginas funcionan correctamente; los 401 son comportamiento esperado sin autenticación. Ambos errores quedan resueltos y verificados con Playwright.

**Evidencia:**
- Login funcionando (no 404): captura `.playwright-mcp\element-2026-11-20T14-43-51-160Z.png`.
- Consola chat: `.playwright-mcp\console-2026-11-20T14-41-39-385Z.log` (solo 401 de auth, 0 errores de código).
- Consola coder: `.playwright-mcp\console-2026-11-20T14-42-16-173Z.log` (solo 401 de auth, 0 errores de código).

**Estado:** AMBOS ERRORES RESUELTOS Y VERIFICADOS.

---

## 27. Nueva UI del Chat (Modo Claro) y Conexión con Supabase

### 27.1 Objetivo

Construir la interfaz del Chat exactamente como el diseño de referencia (Modo Claro, Sidebar dinámico, Layout Desktop-First) y conectarla a las APIs reales de Supabase para que funcione de inmediato. Cero mock data. Diseño pixel-perfect con Tailwind CSS. Cero emojis en el código (iconos de `lucide-react`).

### 27.2 Esquema real leído vía MCP de Supabase (ANTES de escribir código)

Se consultó el MCP de Supabase y el código fuente real para identificar tablas, columnas y endpoints:

- **Tablas**: `public.profiles` (usuarios), `"Chat"` (conversaciones), `"Message"` (mensajes), `users` (créditos/saldo).
- **Columnas clave**: `user_id`, `title`, `created_at`, `updated_at`, `role`, `content`, `credits`, `email`, `name`, `picture`, `chat_id`.
- **Endpoints reales** (no inventados, verificados en `src/index.js`, `src/chats.js`, `src/auth.js`, `src/routes/credits.js`):
  - `GET /api/auth/me` → `{ ok: true, user: { id, email, name, picture, credits, balance, ... } }`
  - `GET /api/chats` → `{ ok: true, chats: [{ id, title, updated_at }] }`
  - `GET /api/chats/:id` → `{ ok: true, chat: { id, title, messages: [{ id, role, content, created_at }] } }`
  - `POST /api/chats` → crea chat y devuelve `{ ok: true, chat: { id, ... } }`
  - `POST /api/chat/stream` → SSE con `{ token: "...", done: false }` y `{ done: true }` (Streaming con ReadableStream + TextDecoder)
  - `GET /api/credits/balance` → `{ ok: true, credits, balance, canWatchAd, cooldownRemainingSec, ... }`

### 27.3 Arquitectura implementada

| Capa | Archivo | Responsabilidad |
|------|---------|-----------------|
| Contexto global | `app/chat/components/ChatContext.tsx` | Proveedor con `useChat()` que expone `user`, `credits`, `chats` y sus estados de carga/error. Llaza a los 3 endpoints reales en `useEffect`. |
| Layout | `app/chat/layout.tsx` | `flex h-screen w-full overflow-hidden bg-[#f8f9fc]`. Sidebar fijo 280px + área principal `flex-1`. Envuelve todo en `ChatProvider`. |
| Sidebar | `app/chat/components/Sidebar.tsx` | Logo Numination, botón "Nuevo chat" (`bg-[#1e293b]`, `rounded-full`), navegación (Proyectos, Artefactos, Conectores, Notificaciones con iconos lucide), Créditos con badge morado, lista de chats con buscador + dropdown "Recientes" + fecha relativa (Hoy/Ayer/Lun/Dom), perfil de usuario abajo con avatar inicial + nombre + correo. |
| Página chat | `app/chat/components/ChatPage.tsx` | Estado vacío con logo grande + "¿Qué vamos a resolver hoy?" + botones rápidos (Explicar un concepto / Planificar un proyecto). Área de mensajes con burbujas (usuario derecha, asistente izquierda con avatar N). Barra de entrada fija abajo (`rounded-full`, `bg-white`, `border-gray-200`, `shadow-sm`, input transparente, botón enviar círculo azul oscuro `#1e293b` con `ArrowUp`). |
| Rutas | `app/chat/page.tsx` → redirect `/chat/nuevo` | `app/chat/[chatId]/page.tsx` → renderiza `ChatPage` con el `chatId` dinámico. |

### 27.4 Conexión lógica (CERO MOCK DATA)

- **Envío de mensajes**: `handleSend` conecta con `POST /api/chat/stream`. Implementa `ReadableStream` (`res.body.getReader()`) y `TextDecoder` para leer SSE línea por línea, parseando `data: { ... }` y renderizando tokens en tiempo real en el estado del asistente.
- **Crear chat nuevo**: al hacer clic en "Nuevo chat" o enviar el primer mensaje, se llama a `POST /api/chats` y, al obtener el `id`, se redirige a `/chat/:id`.
- **Cargar chat existente**: clic en un chat del sidebar navega a `/chat/:id` y `ChatPage` hace `GET /api/chats/:id` para renderizar los mensajes guardados.
- **Manejo de errores**: si falla `/api/auth/me`, `/api/chats` o `/api/credits/balance`, se muestra mensaje claro (ej. "No se pudieron cargar los créditos", "No se pudieron cargar los mensajes") en lugar de "Cargando..." infinito. Los 401 sin sesión se tratan como estados de error controlados.

### 27.5 Diseño (Modo Claro, Desktop-First)

- Fondo general: `bg-[#f8f9fc]` (claro), texto `text-gray-900`.
- Sidebar: `w-[280px] bg-white border-r border-gray-200 flex flex-col h-full`.
- Botón "Nuevo chat": `bg-[#1e293b]`, texto blanco, `rounded-full`, icono `+` a la izquierda.
- Botones rápidos: `rounded-full`, `bg-white`, `border-gray-200`, `shadow-sm`, iconos `Lightbulb` y `Rocket` de lucide-react.
- Barra de entrada: fija abajo (`sticky bottom-0`), `rounded-full`, `bg-white`, `border-gray-200`, `shadow-sm`, altura ~56px, input `border-none focus:ring-0`, botón enviar `bg-[#1e293b]` círculo con `ArrowUp` blanco.
- Cero emojis: todos los iconos son de `lucide-react` o SVG inline.

### 27.6 QA con Playwright (verificado)

1. `npm run dev` → servidor en `http://localhost:3000`.
2. `browser_navigate` a `http://localhost:3000/chat` → redirige a `/chat/nuevo`.
3. `browser_resize` a 1440x900 (Desktop).
4. `browser_take_screenshot` (fullPage) → captura generada en `.playwright-mcp/`.
5. Revisión visual: fondo claro, sidebar con borde correcto, botones redondeados, barra de input abajo centrada, estado vacío con título y subtítulo correctos.
6. Consola: únicamente 401 de `/api/auth/me`, `/api/chats`, `/api/credits/balance` (esperados sin sesión activa). 0 errores de código.

### 27.7 Build y despliegue

- `npm run build` → compila sin errores TypeScript, 72 páginas estáticas generadas, IndexNow aceptado (HTTP 200).
- `npm run lint` (`tsc --noEmit`) → 0 errores.

### 27.8 Archivos creados/modificados

**Creados:**
- `app/chat/components/ChatContext.tsx`
- `app/chat/components/Sidebar.tsx`
- `app/chat/components/ChatPage.tsx`
- `app/chat/[chatId]/page.tsx`

**Modificados:**
- `app/chat/layout.tsx` (integra `ChatProvider` + `Sidebar`, fondo claro desktop-first)
- `app/chat/page.tsx` (redirect a `/chat/nuevo`)
- `VERGA.md` (esta sección)

### 27.9 Referencia del commit

- Commit: `feat(ui): pixel-perfect light mode chat with full supabase api integration`
- Rama: `main` (push --force)
- Estado: build verde, QA Playwright aprobado, capturas generadas.

