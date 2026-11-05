# Numination — estado de integración (4 de noviembre de 2026)

Este paquete contiene cambios locales sobre el archivo de proyecto recibido. No se desplegó ninguna Edge Function, no se modificó el proyecto remoto de Supabase y no se hizo commit ni push.

## Cambios incluidos

- Retiradas las rutas y componentes independientes de Lesson, Grades y Classroom, junto con su showcase, menú y referencias de producto en metadatos/índice LLM. Se conserva contenido editorial y prompts generales que mencionan educación.
- Conectores de la web conectados a las rutas existentes de Supabase Edge Function: consulta de configuración/estado, inicio OAuth, desconexión y consulta de recursos para Google, Microsoft, GitHub, Notion, Figma, Vercel, Supabase y Linear.
- Pantalla de planes conectada a `/payments/plans`, inicio de orden PayPal, retorno/captura validada por servidor e historial de pagos. No se ofrece Nequi ni Airtm como métodos operativos porque no existe una integración habilitada para ellos en el backend actual.
- Perfil: lecturas y escrituras de `user_settings` se trasladan a `/profile/settings` en la Edge Function. El cliente de navegador conserva Supabase Auth para la sesión, pero deja de consultar directamente esa tabla.
- Favicon configurado para Next.js y páginas HTML estáticas; se incluye icono Apple de 180×180.
- Recompensas por anuncios quedan deshabilitadas de forma segura. Una señal del navegador no es prueba verificable de que el anuncio se completó; el backend no acredita créditos hasta implementar y validar una notificación servidor-a-servidor (SSV).

## Requisitos externos pendientes

### OAuth de conectores

Configurar en los secretos de la Edge Function `api` los Client ID/Secret de los proveedores que se quieran activar y `INTEGRATION_TOKEN_ENCRYPTION_KEY`. Cada proveedor debe tener registrado el callback:

`https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/integrations/callback`

La UI muestra cada conector como pendiente cuando faltan secretos; no finge que está conectado.

### PayPal

Configurar `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV` y `PAYPAL_WEBHOOK_ID` en la Edge Function `api`. Puede definirse `NUMINATION_APP_URL` para fijar el origen de retorno; el fallback es `https://www.numination.app`.

Webhook:

`https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/payments/paypal/webhook`

El backend verifica la orden/captura y liquida créditos; el retorno del navegador no acredita por sí solo el saldo.

### Anuncios recompensados

La UI y la ruta de estado permanecen cerradas hasta añadir callback SSV firmado, validación de firma, protección contra repetición/idempotencia y asociación segura a una sesión/usuario. No activar la concesión de créditos desde `rewardedSlotGranted` del navegador.

## Verificación realizada

- `node --check` pasó para los scripts JS nuevos y el bridge de Supabase.
- TypeScript `transpileModule` pasó para los módulos TS/TSX modificados.
- No se pudo completar `npm ci` ni el build: el entorno de preparación tiene Node 22.16.0 y el proyecto declara Node `>=22.20.0`.
- La suite ejecutada reportó 53 pruebas correctas y 13 fallidas. Varias fallas se deben a marcadores de conflicto Git que ya estaban dentro del archivo recibido (entre ellos `src/services/supabase.js`, `src/middleware/errors.js`, `src/middleware/ban-manager.js`, `src/payments/database.js` y `api/coder/_store.js`); también faltaba la dependencia instalada `express` en el entorno parcial. No se eliminaron esos bloques de forma automática porque el archivo ZIP no contiene `.git`, por lo que no se puede distinguir de forma segura qué lado del conflicto es el correcto.

Antes de desplegar, resolver los conflictos heredados en una copia con el historial Git disponible, ejecutar `npm ci` con Node 22.20 o superior y volver a correr tests/build. No desplegar la Edge Function desde este paquete sin revisar y aplicar el código local de forma deliberada.
