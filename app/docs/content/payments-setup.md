# Checkout de Numination

La web usa el contrato vigente de la Edge Function `api` y no un SDK PayPal ejecutado en el navegador. Las credenciales privadas permanecen en Supabase.

## Secretos de la Edge Function `api`

- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `PAYPAL_ENV`: `sandbox` mientras se prueban órdenes; `live` únicamente al activar el comercio real.
- `PAYPAL_WEBHOOK_ID`: ID del webhook creado en PayPal.
- `NUMINATION_APP_URL`: `https://www.numination.app` (opcional; ese dominio es el fallback del código).

El endpoint webhook es:

`https://whxqciwphwgzcshejpty.supabase.co/functions/v1/api/payments/paypal/webhook`

PayPal procesa los importes en USD. La cantidad COP es una referencia fija mostrada en la ficha del plan y no se presenta como conversión en tiempo real. Nequi y Airtm aparecen como no disponibles hasta que exista una integración operativa; no se simulan botones de pago.

## Prueba del flujo

1. Configura primero credenciales Sandbox.
2. Inicia sesión en Numination y abre Chat → Suscripciones.
3. El frontend solicita los planes al backend y luego crea la orden con `POST /payments/paypal/create-order`.
4. El usuario aprueba en PayPal; el retorno abre `/chat?payment=paypal&status=approved&paymentId=...`.
5. La aplicación llama `POST /payments/paypal/capture-order`. El backend vuelve a consultar la orden/captura en PayPal y solo acredita créditos cuando la verificación y `fulfill_verified_payment` terminan correctamente.
6. Comprueba el estado en `/payments/status` o el historial en `/payments/history`.

No se debe acreditar saldo por el parámetro `status=approved` del navegador. Ese parámetro solo inicia el proceso de verificación en el servidor.

La titularidad de las cuentas de comerciante, la aceptación de términos y la configuración de cobros deben gestionarse por el propietario legal autorizado y cumplir los requisitos de edad y del proveedor. No se deben falsificar datos ni saltar verificaciones.
