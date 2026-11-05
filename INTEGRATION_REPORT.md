# Numination — informe de integración y auditoría

**Resultado:** landing y chat reunidos en un único proyecto raíz. **No se hizo push ni despliegue.**

## 1. Arquitectura final

| URL | Implementación |
|---|---|
| `/` | Landing existente de Next.js / App Router |
| `/chat` | Página HTML existente `public/chat.html`, servida mediante rewrite interno |
| `/auth/login` | Login existente `public/login.html`, servido mediante rewrite interno |
| `/api/*` | Backend Express existente a través de `api/index.js` |
| `/release/latest` | Route Handler Next.js de descarga de la landing |
| `/assets/*` | Recursos estáticos existentes del chat, dentro de `public/assets/` |

Next.js es el frontend principal. Se conservaron los módulos Express, los routers, las migraciones, los servicios, las pruebas y el entry point serverless. La carpeta no depende de dos dominios para navegar entre landing, login y chat.

## 2. Cambios relevantes

- Se combinaron las dependencias de ambos proyectos y sus scripts en un `package.json` y `package-lock.json` raíz.
- Se conservó la landing Next.js y se integró el backend Express sin reemplazar los routers existentes.
- Se añadieron rewrites internos para `/chat` y `/auth/login`; se mantuvieron los archivos `.html` originales y sus rutas estáticas.
- Se conservaron los recursos `public/assets/*`, las páginas auxiliares del chat y las rutas API actuales.
- Se conservaron los flujos de Supabase; los callbacks y el destino post-login usan `/chat` en el mismo origen. No se añadió autenticación simulada.
- Se trasladó el endpoint de la landing de `app/api/latest-release` a `app/release/latest`: el prefijo `/api/*` está reservado al handler Express. El cliente de descarga ahora consulta `/release/latest`.
- La landing inicia en tema claro; el modo oscuro usa variables explícitas. Se ajustaron estados del selector, CTAs azules y acentos violetas restantes en editor/voz.
- Se conservaron los archivos `vercel.json`, `.github`, scripts y configuración versionable. Se excluyó `.vercel/` porque contiene identificadores locales de proyecto/equipo, no configuración compartible.
- Se excluyó `app/.env.local` del ZIP porque contenía un token de vinculación de Vercel. No se copiaron secretos ni logs locales.

## 3. Archivos y carpetas modificados

La lista completa está en `FILES_CHANGED.txt`. Los cambios de integración se concentran en:

- `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `next.config.ts`, `vercel.json`.
- `app/`, `components/` y `public/` (landing, tema, login y recursos del chat).
- `api/`, `src/`, `services/`, `migrations/`, `tests/`, `scripts/` (backend existente preservado e integrado).
- `docs/`, `INTEGRATION.md`, `README.md` y este informe.

## 4. Comprobaciones realizadas

| Comprobación | Resultado |
|---|---|
| Integridad de los dos ZIP de entrada | Correcta (`unzip -t`) |
| Parseo de archivos JavaScript | 188 correctos; 0 errores. Se excluyó del chequeo un backup legacy UTF-16 LE (`public/assets/js/coder-legacy.bak.js`) |
| Transpilación sintáctica TypeScript/TSX | 26 archivos; 0 errores de sintaxis. Esto no equivale a un type-check |
| Parseo de `package.json`, lockfile, `vercel.json` y configuración TypeScript | Correcto |
| Consistencia offline de dependencias declaradas en el lockfile | Correcta (`npm ls --package-lock-only --depth=0 --offline`) |
| Rutas internas y archivos destino | Se verificaron `/chat` → `public/chat.html`, `/auth/login` → `public/login.html`, handler `/api` y route `/release/latest` |
| Referencias locales a recursos del chat | 30 referencias locales HTML revisadas; 0 archivos faltantes (incluidos los favicons) |
| Renderizado de `/chat` en Chromium | Corregido cierre HTML que dejaba `<main>` fuera de `.app-container`; verificado a 390×844, 768×1024 y 1366×768; menú móvil OK; sin excepciones JavaScript |
| Aplicación de los parches | Ambos parches pasaron `git apply --check` y `git apply` en copias limpias de sus ZIP originales (con tratamiento CRLF local, sin cambiar la configuración global) |
| Archivos de entorno, logs y metadata de enlace Vercel en el ZIP | Excluidos; `.env.example` no contiene credenciales |

### Pruebas que no se pudieron ejecutar

La instalación limpia (`npm ci`) no terminó: la descarga de paquetes del registro npm agotó el tiempo de espera en este entorno. Además, este entorno de validación usa Node `22.16.0`, por debajo del engine declarado (`>=22.20.0`). Por esas dos limitaciones **no se pudo ejecutar una compilación real de Next (`npm run build`), el type-check completo ni la suite `npm test`**. El lockfile sí pasó la comprobación offline de resolución, pero eso no reemplaza la instalación ni la compilación.

Tampoco se probaron inicios de sesión OAuth reales ni llamadas de producción: requieren credenciales válidas, el allow-list de Supabase actualizado y el proyecto desplegado. No afirmo que esas comprobaciones estén terminadas.

## 5. Pendientes antes de producción

1. En Supabase → Authentication → URL Configuration, establecer `https://numination.app` como Site URL y añadir al Redirect URLs `https://numination.app/chat` (y los dominios de preview que realmente se usen). Mantener los callbacks anteriores hasta confirmar Google/GitHub OAuth en el nuevo dominio.
2. En Vercel, vincular el proyecto integrado correcto y comprobar que la Root Directory apunta a esta carpeta, que el framework es Next.js y que el runtime Node cumple `>=22.20.0`.
3. Trasladar a Vercel las variables ya existentes para landing/backend. Revisar `APP_URL`, los orígenes CORS y las credenciales de integraciones desde el panel; no se incluyen valores secretos en esta entrega.
4. Ejecutar `npm ci`, `npm run build` y `npm test` desde un entorno con acceso al registro npm.
5. Hacer pruebas manuales de login Google/GitHub, persistencia de sesión, chat, adjuntos, streaming y peticiones `/api/*` en preview antes del dominio principal.
6. Confirmar la configuración de dominio `www` y su redirección canónica en Vercel.

## 6. Desarrollo local

Requiere Node.js **22.20.0 o superior**. Instala con `npm ci`; después ejecuta el backend y Next en dos terminales:

```bash
npm run dev:api
npm run dev
```

Next sirve la landing en el puerto 3000 y las peticiones `/api/*` se envían al Express local (por defecto puerto 8080). Para cambiar el destino del proxy local, configura `NEXT_DEV_API_ORIGIN`.

## 7. Parches

- `patches/01-full-integration.patch`: aplicar sobre el repositorio original de la **landing**. Incluye la integración completa y el backend del chat.
- `patches/02-chat-standalone-compat.patch`: alternativa para aplicar sobre el repositorio original del **chat** si se desea conservarlo independiente con rutas `/chat` y `/auth/login`.

Son alternativas sobre dos bases distintas; **no se aplican uno encima del otro**. Ver `patches/README.md`.
