# Backend activo de Numination Web

- API principal: `https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api`
- Auth: Supabase Auth (`/auth/v1`) con publishable key pública y access token de sesión.
- Cliente web: `public/assets/js/config.js`, `api.js`, `auth.js` y `supabase-prod-bridge.js`.
- El bridge adapta las rutas antiguas `/api/*` del chat a las rutas actuales de Supabase Edge Functions.
- La función `api` valida la identidad de la sesión en el backend; `verify_jwt=false` en el gateway no elimina la validación de usuario de la función.

## Backend Express anterior

`src/` y `api/index.js` conservan la implementación Express anterior para referencia y desarrollo aislado. No es el backend principal al que debe apuntar la web integrada. Los secretos de servicio no deben incluirse en el frontend ni en el APK.
