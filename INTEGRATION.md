# Numination — proyecto integrado

## Arquitectura

- Next.js App Router sirve la landing desde `/`.
- El frontend HTML existente del chat se conserva en `public/chat.html` y se publica como `/chat` mediante un rewrite interno.
- El login real de Supabase se conserva en `public/login.html` y se publica como `/auth/login`.
- El backend Express sigue en `src/` y el entry point serverless sigue en `api/index.js`.
- Los endpoints `/api/*` siguen entrando al handler Express de Vercel. El endpoint de descargas de la landing se movió a `/release/latest` para que no colisione con el namespace `/api/*` del backend.

## Desarrollo local

Requiere Node.js 22.20.0 o superior (engine declarado en package.json).

```bash
npm ci
# Terminal 1
npm run dev:api
# Terminal 2
npm run dev
```

Next.js escucha en el puerto 3000 y Express conserva el puerto 8080. Next reenvía `/api/*` a Express durante desarrollo.

## Rutas

- `/` — landing Next.js.
- `/chat` — chat HTML existente.
- `/auth/login` — login HTML existente.
- `/privacidad` y `/terminos` — páginas Next.js existentes.

Los recursos del chat siguen usando `/assets/...` y se sirven desde `public/assets`. Las rutas `.html` antiguas se conservan como compatibilidad.

## Autenticación / Supabase

No se sustituyó Supabase, no se simuló el login y no se cambió el backend de autenticación. El cliente ahora usa `/chat` como callback y destino post-login en el mismo origen. Antes de producción, añade `https://numination.app/chat` a la allow-list de Redirect URLs de Supabase Auth (y añade los dominios de preview que uses). La consola de Supabase no forma parte de este repositorio, por lo que esa allow-list no se puede confirmar ni cambiar desde aquí.

## Variables y secretos

Se conservaron los nombres de variables que consume el backend y sus configuraciones de código. No se incluyó el `.env.local` del ZIP de landing porque contenía `VERCEL_OIDC_TOKEN`; configura los secretos existentes desde Vercel Environment Variables o desde un `.env` local no versionado. No se imprimió ni se copió ningún valor secreto. El archivo `.env.example` solo recuerda dónde configurar los valores.

## Vercel

El proyecto raíz ahora se detecta como Next.js. Se excluyó `.vercel/` del ZIP porque contiene identificadores de vinculación local de proyectos/equipos; el `vercel.json` versionable sí se conserva. Vincula esta carpeta al proyecto correcto con `vercel link` cuando corresponda. Se quitó `outputDirectory: public` y el redirect antiguo de `/` a `/login`, ya que ambos impedían que Next sirviera la landing. Se mantuvo el rewrite `/api/*` al handler Express, las cabeceras de seguridad y `maxDuration: 60` para `api/index.js`.

## Limitaciones verificables

- No se hizo push ni despliegue.
- No se pudieron validar sesiones OAuth reales sin ejecutar la app con credenciales y sin actualizar la allow-list de Supabase.
- La disponibilidad de APIs externas depende de las variables de entorno que ya debe tener el proyecto en Vercel.
