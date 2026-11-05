# Parches de Numination

Los dos parches se aplican sobre bases diferentes. **No los apiles.**

## 1. Integración completa (recomendado)

Aplica `01-full-integration.patch` sobre el repositorio original de la **landing** (la versión del ZIP `numination-landing.zip`). Este único patch añade el chat, el backend Express y las rutas del dominio unificado.

```bash
git -c core.whitespace=cr-at-eol apply --check /ruta/Numination-integrated/patches/01-full-integration.patch
git -c core.whitespace=cr-at-eol apply /ruta/Numination-integrated/patches/01-full-integration.patch
```

## 2. Compatibilidad del chat independiente (alternativa)

Aplica `02-chat-standalone-compat.patch` sobre el repositorio original del **chat** (la versión del ZIP `numination-chat.zip`). Mantiene el proyecto independiente y habilita `/chat` y `/auth/login`; no incorpora la landing Next.js.

```bash
git -c core.whitespace=cr-at-eol apply --check /ruta/Numination-integrated/patches/02-chat-standalone-compat.patch
git -c core.whitespace=cr-at-eol apply /ruta/Numination-integrated/patches/02-chat-standalone-compat.patch
```

## Importante

- Ambos `git apply --check` y `git apply` se verificaron sobre copias limpias de sus ZIP originales.
- Los archivos importados conservan algunos finales de línea CRLF. Se usa `-c core.whitespace=cr-at-eol` solo para esa ejecución; no cambia la configuración global y evita avisos falsos de whitespace.
- Si tu repositorio ya tiene cambios propios, crea un commit o una copia de respaldo antes de aplicarlos.
- Los patches no incluyen `.env.local`, tokens, logs ni carpetas `.vercel/` con identificadores de proyecto/equipo.
- Para el resultado integrado final, utiliza solo el patch 01 o extrae directamente la carpeta del ZIP principal.

## 3. Corrección de la pantalla en blanco de `/chat`

Si ya aplicaste la integración y el parche de tema (`03-chat-no-theme-and-local-dev.patch`), puedes aplicar este parche adicional para corregir el cierre HTML que dejaba el `<main>` fuera de `.app-container`:

```bash
git apply --check /ruta/Numination-integrated/patches/04-chat-layout-blank-screen.patch
git apply /ruta/Numination-integrated/patches/04-chat-layout-blank-screen.patch
```

El parche solo modifica `public/chat.html`. El tema del chat se mantiene blanco y el selector de tema permanece exclusivamente en la landing `/`.
