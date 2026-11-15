# docs/analitica.md — Google Analytics 4

Estado: PENDIENTE DE DATOS del usuario.
Fecha: 15 de noviembre de 2026.

## Condición previa (no cumplida)

No se ha entregado el ID de medición de Google Analytics 4 (formato G-XXXXXXX).
Hasta que el usuario lo entregue y confirme que la política de privacidad menciona el uso de Google Analytics, esta fase permanece como PENDIENTE DE DATOS.

## Pasos pendientes del usuario

1. Entregar el ID de medición GA4 (G-XXXXXXX).
2. Confirmar que la política de privacidad (`/privacidad`) menciona el uso de Google Analytics y qué datos se recopilan.
3. El ID se registrará en `lib/sitio.ts` bajo `analyticsId`.
4. El script de Analytics solo se carga si `analyticsId` tiene formato válido y no es `null`.
5. Se carga de forma diferida (afterInteractive) y no bloquea el render.
6. No se usan cookies de publicidad.
7. Las páginas de aplicación (`/chat`, `/coder`, `/auth/login`) no cargan Analytics.

## Eventos a implementar (cuando se active)

| Evento | Cuándo se dispara | Parámetros |
|--------|-------------------|------------|
| view_landing | Visita a la landing | (cubre página vista) |
| click_cta_principal | Clic en botón principal de la landing | texto del botón |
| view_planes | Visita a la página de planes | — |
| iniciar_registro | Clic en botón de registro | — |
| abrir_chat | Clic en botón que lleva al chat desde la landing | — |

No se envían textos escritos por el usuario, correos, nombres ni contenido de conversaciones.

## Verificación (pendiente)

1. En localhost: confirmar en la pestaña de red que se envía la petición de Analytics solo cuando el ID está configurado.
2. En producción: tras un despliegue, abrir la landing y confirmar en el informe en tiempo real de GA4 que llega la visita.

## Registro de activación (pendiente)

| Campo | Valor |
|-------|-------|
| ID de medición GA4 | PENDIENTE DE DATOS |
| Fecha de activación | — |
| Eventos implementados | — |
| Política de privacidad confirmada | — |
