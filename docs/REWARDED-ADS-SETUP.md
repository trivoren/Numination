# Anuncios recompensados en Numination

La UI está preparada para consultar el inventario de Google Publisher Tag, pero la entrega de créditos permanece **desactivada**. El evento `rewardedSlotGranted` ocurre en el navegador y no es, por sí solo, una prueba criptográfica. El endpoint de créditos devuelve 503 mientras no exista un callback SSV del proveedor validado en el servidor.

Google Ad Manager documenta el evento GPT `rewardedSlotGranted` para indicar cuándo se concede una recompensa y, desde el 29 de octubre de 2026, documenta Server-Side Verification para inventario web recompensado. La implementación de callback firmada para ese flujo aún no forma parte de este proyecto.

## Para habilitarlo de forma segura

1. Un propietario/editor adulto autorizado debe configurar inventario y cuenta de publicación conforme a las condiciones del proveedor. No se deben falsificar datos de edad ni saltarse verificaciones.
2. Crear un ad unit de tipo rewarded web en Google Ad Manager y configurar el callback SSV admitido por la cuenta.
3. Implementar y probar la validación de firma del callback y el enlace entre una sesión de anuncio y el usuario de Numination.
4. Hacer que la acreditación use únicamente el identificador de transacción validado por SSV, con idempotencia y cooldown atómico en base de datos.
5. Solo después de superar pruebas de firmas inválidas, replay, transacción duplicada, usuario inexistente y saldo concurrente, habilitar el endpoint.

No se debe acreditar saldo a partir de una petición `POST` enviada por el navegador. La migración SQL de recompensa no se aplica automáticamente y no se ha desplegado.
