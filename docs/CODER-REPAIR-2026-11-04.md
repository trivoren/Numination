# Numination Coder repair — 2026-11-04

## Reparaciones

- La entrada standalone de `apps/coder` ahora incluye el IDE completo: explorador, Monaco, chat de IA, pestaña de terminal, toolbar, historial y módulos de interacción. La entrada compilada `dist/index.html` carga los mismos módulos y el bundle Vite de rutas.
- El explorador Coder usa el backend autenticado de proyectos: lista y abre archivos mediante `GET /projects/:id/files`, guarda existentes mediante `PUT /projects/files?projectId=...` y crea nuevos mediante `POST /projects/:id/files`.
- La sesión expone `authenticated` al explorador.
- La terminal vuelve a tener sus dos filas de layout (toolbar y viewport), y el montaje de xterm tiene altura calculable. Si el proveedor de xterm no carga, se muestra una terminal de respaldo.
- La ejecución de terminal en este proyecto es un **sandbox simulado**, no una shell real del servidor. En los despliegues donde `/api/coder/execute` no está disponible, el usuario sigue viendo el sandbox local.
- Coder conserva los cinco temas de perfil (`blanco`, `oscuro`, `medianoche`, `gris`, `morado`). Monaco, xterm y la interfaz cambian según el tema guardado. La preferencia se comparte entre `numination.app` y `coder.numination.app` mediante una cookie de tema no sensible, además de localStorage y la preferencia autenticada del perfil.
- Los estilos y scripts activos de Coder están sincronizados en `public`, `apps/coder/public` y `apps/coder/dist`.

## Validaciones completadas

- Auditoría de cableado del IDE y las cuatro rutas de Coder.
- Smoke test del repositorio.
- `node --check` de los archivos JavaScript activos incluidos en el alcance.
- TypeScript de la entrada Vite de Coder.
- Parseo de CSS de los estilos globales y de Coder.
- Comparación byte a byte de CSS/JS críticos entre las tres copias.
- Inspección de marcadores de conflicto en el alcance de Coder; no quedan marcadores en esos archivos.

## Límites de la validación

No se ejecutó un build Vite completo ni una prueba E2E en navegador porque las dependencias del proyecto no están completamente instaladas en este entorno. Las llamadas a la API de proyectos se comprobaron contra respuestas simuladas; no se hicieron cambios remotos en Supabase. No se desplegó nada.
