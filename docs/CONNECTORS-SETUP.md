# Configuración de conectores de Numination

La interfaz usa exclusivamente la Edge Function `api` del proyecto Supabase. Los tokens OAuth se guardan cifrados en `connector_integrations`; el navegador nunca recibe client secrets ni access tokens de terceros.

## Callback OAuth

Configura la URI de callback en cada proveedor como:

`https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/integrations/callback`

Configura como secretos de la Edge Function `api` (nunca como variables `NEXT_PUBLIC_`):

- `INTEGRATION_TOKEN_ENCRYPTION_KEY`: 32 bytes aleatorios codificados en Base64.
- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`.
- `MICROSOFT_OAUTH_CLIENT_ID`, `MICROSOFT_OAUTH_CLIENT_SECRET`.
- `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`.
- `NOTION_OAUTH_CLIENT_ID`, `NOTION_OAUTH_CLIENT_SECRET`.
- `FIGMA_OAUTH_CLIENT_ID`, `FIGMA_OAUTH_CLIENT_SECRET`.
- `VERCEL_OAUTH_CLIENT_ID`, `VERCEL_OAUTH_CLIENT_SECRET`, `VERCEL_INTEGRATION_SLUG`.
- `SUPABASE_OAUTH_CLIENT_ID`, `SUPABASE_OAUTH_CLIENT_SECRET`.
- `LINEAR_OAUTH_CLIENT_ID`, `LINEAR_OAUTH_CLIENT_SECRET`.

Los botones Connect solo se habilitan cuando la API informa que un proveedor está configurado. Tras configurar secretos, abre Chat → Conectores y conecta cada servicio.

## Recursos

La interfaz consulta los recursos de solo lectura que publica `/integrations/data`. Los permisos efectivos dependen de los scopes concedidos al autorizar cada servicio. Para Vercel, Supabase y Figma algunos recursos requieren un team ID, project ID, deployment ID, project reference o file key, que la interfaz solicita al usuario.
