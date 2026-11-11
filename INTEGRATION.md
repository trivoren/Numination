# Numination — web integrada

## Rutas públicas

- `/` — landing Next.js.
- `/chat` — chat existente (`public/chat.html`) servido mediante rewrite interno.
- `/auth/login` — login Supabase (`public/login.html`) servido mediante rewrite interno.
- `/coder` — entrada web del Coder (`public/coder.html`); los subdominios de Coder, Docs y Status se mantienen como alias de servicio cuando estén configurados.

Las rutas `/chat` y `/auth/login` permanecen en `https://numination.app`; no deben redirigirse a `chat.numination.app` ni a otro host. Los archivos estáticos del chat siguen usando `/assets/...`.

## Arquitectura API

La web integrada utiliza Supabase como backend principal:

- API: `https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api`.
- Auth: Supabase Auth; los callbacks vuelven al mismo origen en `/chat`.
- `public/assets/js/config.js` define la URL de Supabase y su publishable key pública.
- `public/assets/js/supabase-prod-bridge.js` adapta las llamadas antiguas `/api/*` de la interfaz a las rutas de la Edge Function y añade el access token de la sesión.
- `next.config.ts` conserva un rewrite de respaldo para `/api/*` hacia la Edge Function.

`src/` y `api/index.js` son el backend Express anterior y se conservan como legado; no deben recibir el tráfico principal de esta web. Por eso `vercel.json` no debe redirigir `/api/*` al handler Express.

## Desarrollo local

Requisitos: Node.js 22.20 o superior (según `package.json`).

```bash
npm ci
npm run dev
```

Abre `http://localhost:3000`. La landing y las rutas internas se sirven desde Next.js; las peticiones de chat usan la Edge Function de Supabase. `npm run dev:api` solo inicia el backend Express legado y no es necesario para la web integrada.

## Autenticación

En Supabase Auth, la allow-list de Redirect URLs debe incluir al menos:

```text
https://numination.app/chat
http://localhost:3000/chat
```

Añade también las URLs de preview que realmente utilices. No se deben colocar `service_role`, claves privadas de proveedores ni secretos de servidor en `public/`, `NEXT_PUBLIC_*`, el APK o el navegador.

## Vercel

- Framework: Next.js.
- Raíz del proyecto: esta carpeta.
- Build: `npm run build`.
- No configurar `outputDirectory: public`.
- No añadir un rewrite Vercel `/api/(.*) -> /api`, porque interceptaría el namespace que la web integrada reserva para Supabase.

## Comprobaciones pendientes de producción

Un build local valida el proyecto, pero OAuth, la sesión real y los proveedores externos deben probarse con las variables y la allow-list configuradas en los paneles correspondientes.
