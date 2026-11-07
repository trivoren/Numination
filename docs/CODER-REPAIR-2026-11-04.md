# Numination Coder repair — 2026-11-07

Este documento reemplaza el informe del 4 de noviembre.

## Estado actual

- Coder ya no incluye una consola integrada ni carga xterm.
- Se retiraron los scripts de la consola, su historial de comandos y el endpoint `/api/coder/execute`.
- El panel lateral contiene únicamente el chat IA, selector de conversaciones anteriores y botón Nuevo chat.
- Los chats de Coder se almacenan en Supabase como `Chat` (`mode = coder`, `projectId`) y `Message`.
- El frontend restaura el chat más reciente o el último chat seleccionado y permite cambiar entre conversaciones.
- El puente de producción devuelve `chatId` y `projectId` en el evento SSE `done`; las solicitudes siguientes reutilizan ese `chatId`.
- CSS y JS principales se sincronizan entre `public`, `apps/coder/public` y `apps/coder/dist`.

## Validaciones

- Auditoría de cableado de Coder.
- `node --check` para los módulos JavaScript modificados.
- Parseo PostCSS de los estilos en las tres distribuciones.
- Comprobación de que el HTML no referencia terminal/xterm ni el endpoint de ejecución.

## Límites

No se hizo una llamada autenticada en vivo a Supabase ni un E2E en navegador. La integridad del historial remoto debe comprobarse en el entorno de desarrollo con una sesión válida. No se desplegó nada.
