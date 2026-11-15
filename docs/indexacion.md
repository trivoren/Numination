# docs/indexacion.md — Google Search Console y Bing Webmaster Tools

Estado: PENDIENTE DE DATOS del usuario.
Fecha: 15 de noviembre de 2026.
Despliegue: dpl_4o1FomXKBbLRkrt411HkC2tigWZu (commit 7de3ce5).

## URLs indexables (11 páginas en sitemap.xml)

| # | URL | Intención |
|---|-----|-----------|
| 1 | https://numination.app/ | Landing / marca |
| 2 | https://numination.app/que-es-numination | Definición de marca |
| 3 | https://numination.app/best-ia-para-estudiar | Comparativa IAs para estudiar |
| 4 | https://numination.app/numination-vs-chatgpt | Comparativa vs ChatGPT |
| 5 | https://numination.app/docs | Documentación |
| 6 | https://numination.app/privacidad | Política de privacidad |
| 7 | https://numination.app/terminos | Términos y condiciones |
| 8 | https://numination.app/novedades | Historial de cambios |
| 9 | https://numination.app/recursos | Índice de recursos |
| 10 | https://numination.app/prensa | Prensa y contacto |
| 11 | https://numination.app/status | Estado del servicio |

No indexables (aplicación / privadas):
- /auth/login, /chat, /coder (HTML estático, aplicación)
- /api/*, /admin/*, /settings/ (rutas internas)
- /plans (redirige a /chat, sin precios confirmados)

## Pasos para el usuario en Google Search Console

1. Verificar la propiedad del dominio `numination.app` (método DNS recomendado para cubrir todos los subdominios).
   - El código de verificación se entrega en la sección 4 del prompt de SEO y se registra en `lib/sitio.ts`.
2. Enviar el sitemap: `https://numination.app/sitemap.xml`.
3. Usar la herramienta de inspección de URL para las 10 páginas indexables principales (máximo 10 solicitudes al día) y solicitar indexación.
4. Revisar el informe de cobertura cada semana durante el primer mes y registrar errores.
5. Revisar el informe de experiencia de página y de Core Web Vitals.
6. Revisar el informe de rendimiento para ver consultas y páginas con impresiones.

## Pasos para el usuario en Bing Webmaster Tools

1. Verificar la propiedad del dominio `numination.app`.
2. Enviar el sitemap: `https://numination.app/sitemap.xml`.
3. El script `scripts/indexnow.js` notifica automáticamente a Bing tras cada `next build` (IndexNow).

## Métricas a registrar (semanalmente, primer mes)

| Semana | Páginas indexadas | Páginas excluidas | Motivo exclusiones | Impresiones | Clics | Consultas de marca |
|--------|-------------------|-------------------|--------------------|-------------|-------|--------------------|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |

Resultado esperado: las impresiones y clics de marca deberían subir. Si no suben en dos meses, reportar el resultado sin buscar métricas alternativas.

## Estado actual

- `sitemap.xml`: responde 200, contiene 11 URLs canónicas indexables.
- `robots.txt`: responde 200, permite Googlebot y agentes de IA en rutas públicas, bloquea /api/, /admin/, /settings/, /login, /_next/.
- IndexNow: configurado en `scripts/indexnow.js`, no bloquea el build, fallos de red solo generan avisos.
- Verificación de Search Console: PENDIENTE DE DATOS (usuario no entregó el código de verificación).
- Verificación de Bing: PENDIENTE DE DATOS (usuario no entregó el código de verificación).
