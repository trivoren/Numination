# Numination Web — reporte de corrección

## Cambios incluidos

- `/chat` permanece bajo `https://numination.app/chat`; ya no redirige al subdominio `chat.numination.app`.
- `/auth/login` continúa sirviéndose desde `public/login.html` en el mismo dominio.
- Se conserva el rewrite de Next.js para `/api/*` hacia la Edge Function de Supabase.
- Se eliminó el rewrite legado de `vercel.json` que reenviaba todas las rutas `/api/*` al handler Express antiguo.
- Se excluyó únicamente el directorio raíz `/api/` del bundle de Vercel. El backend Express permanece en el repositorio y las fuentes de Supabase bajo `supabase/functions/` no se excluyen.
- Se eliminaron los marcadores de conflicto de `BACKEND.md` y se actualizaron las instrucciones de integración.
- `.gitignore` protege secretos `.env*` y el vínculo local `.vercel`, sin eliminar archivos existentes.

## Validación realizada

- Sintaxis JavaScript: 56 archivos activos revisados, 0 errores.
- Sintaxis TypeScript/TSX: `proxy.ts`, `next.config.ts`, `app/page.tsx` y `app/layout.tsx` transpilan sin errores de sintaxis.
- Comprobaciones estáticas: rutas `/`, `/chat`, `/auth/login`, el rewrite de API y el puente de streaming detectados correctamente.
- `git diff --check`: correcto.

## Validación pendiente

No se completó `npm ci`: el entorno no pudo resolver dominios externos y el proceso expiró. El runtime disponible es Node 22.16.0, por debajo del requisito declarado `>=22.20.0`. Por eso no se pudo ejecutar `next build` con dependencias completas ni confirmar un despliegue real. Las pruebas Node del backend Express tampoco son concluyentes con el `node_modules` incompleto.

Para validar en un equipo con Node 22.20 o superior:

```bash
npm ci
npm run build
npm test
```

No se hizo push ni despliegue. No se modificaron credenciales ni se creó ningún `.env`.
