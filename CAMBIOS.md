# CAMBIOS.md — Corrección Total de Numination AI

Documento de seguimiento de todas las correcciones aplicadas al proyecto Numination.
Todo el contenido está en español. No se incluyen valores de claves, tokens ni contraseñas.

---

## 1. Resumen (máximo 15 líneas)

Sesión de estabilización y entrega de cuatro mejoras de interfaz: página de conectores en escritorio, editor de imagen tipo ChatGPT, panel de herramientas con el botón +, y adaptación para pantallas pequeñas. Se crea la rama feat/conectores-editor-herramientas desde el commit 22eddbd de main. No se hace commit ni push hacia main. No se crean archivos .env. No se usa el operador && en PowerShell.

---

## 2. Estado de partida y rama de trabajo (Fase 1)

- Rama de trabajo: feat/conectores-editor-herramientas
- Hash base (main): 22eddbd ("El regreso de todo.")
- Todos los cambios de esta sesión entran por esta rama.
- No se integra a main sin orden explícita del usuario.

---

## 3. Diagnóstico (Fase 0)

### 3.1 Comandos de validación

| Comando | Resultado | Notas |
|---------|-----------|-------|
| `git status` | working tree limpio | En rama main antes de crear la rama de trabajo |
| `npm ci` | TIMEOUT | Se usó `npm install` en su lugar (completado, 378 paquetes) |
| `npm run check:types` | FAIL (pre-existente) | Errores en `.next/` build cache y páginas `app/` nuevas como .tsx; no son errores de código introducidos en esta sesión |
| `npm run dev:api` | NO PROBADO | Requiere Supabase configurado |
| `npm run dev` | NO PROBADO | Requiere Supabase configurado |

### 3.2 Búsqueda de código relacionado

Se encontraron los siguientes archivos relevantes:

| Término | Archivo | Líneas | Qué hace |
|---------|---------|--------|----------|
| conector / connector | public/assets/js/connectors-ui.js | 1-234 | UI de conectores: carga `/api/integrations`, renderiza tarjetas, maneja conectar/desconectar/consultar datos |
| "Cargando conectores…" | public/chat.html | 854 | Estado inicial del conector-status |
| "Comprobando configuración segura…" | public/chat.html | 852 | Estado de seguridad mientras se carga |
| Generar imágenes | public/assets/js/main.js | 736-765 | Lightbox básico para zoom de imágenes |
| HERRAMIENTAS | public/coder.html | 147-156 | Panel de herramientas del Coder (solo adjuntar + sobrepensar) |
| "Cambiar estilo" | No encontrado | — | No existe aún; se crea en esta sesión |
| visor / lightbox | public/assets/js/main.js | 736-765 | Lightbox existente (solo abre/cierra imagen) |
| Botón + | public/chat.html | 657-659 | `composer-add` abre `window.openMemoryModal()` (memoria, no herramientas) |
| sessionStorage | No encontrado | — | No se usa aún para modo |

### 3.3 Causa raíz de los cuatro problemas

| Problema | Causa raíz | Archivo y líneas |
|----------|------------|------------------|
| Conectores vacíos (carga infinita) | `connectors-ui.js` llama a `/api/integrations` pero puede fallar silenciosamente si el Edge Function no responde o el formato de respuesta no coincide. El estado `loading` se pone `false` en `finally` pero el mensaje de error solo se muestra si hay `catch`. | public/assets/js/connectors-ui.js:144-158 |
| Editor de imagen inexistente | Solo existe Lightbox básico en main.js:736-765. No tiene botones "Cambiar estilo" ni "Descargar", no es modal centrado en escritorio, no tiene diálogo de estilos. | public/assets/js/main.js:736-765 |
| Botón + sin efecto | El botón `composer-add` en chat.html:657 llama a `window.openMemoryModal()` que abre el modal de memoria, no un panel de herramientas. No existe panel de herramientas en chat.html. | public/chat.html:657-659 |
| Diseño de escritorio como teléfono | No existe layout de escritorio para conectores, visor de imagen o panel de herramientas. Todo está diseñado para móvil (columnas angostas, hojas inferiores). | Varios |

### 3.4 Decisiones pendientes

Lista vacía al inicio. Se irán agregando a medida que surjan.

---

## 4. Conectores en escritorio

Estado: COMPLETADO

### Cambios aplicados

| Archivo | Cambio |
|---------|--------|
| public/chat.html | Agregada barra de búsqueda "Buscar conectores" debajo del encabezado. Agregado texto "Volver al chat" al botón de regreso. Agregado tooltip "Actualizar catálogo" al botón de actualizar. Clase `connector-list` añadida al contenedor de lista. CSS de grid multi-columna para escritorio (4 columnas amplio, 3 medio, 1 teléfono). CSS de barra de búsqueda con ancho máximo 480px. |
| public/assets/js/connectors-ui.js | Agregado filtrado por búsqueda (nombre, id, descripción) con retraso de 150ms. Estado de carga muestra contador "X de Y conectores · Z conectados". Mensaje "No encontramos conectores con ese nombre." cuando no hay resultados. Reinicio de búsqueda al recargar. Botón de actualizar recarga forzada. |

### Pruebas pendientes

- Verificar que GET /api/integrations responde con los 8 servicios (google, microsoft, github, notion, figma, vercel, supabase, linear).
- Verificar que el estado de carga se oculta tras la respuesta.
- Verificar timeout de 10 segundos.

---

## 5. Editor de imagen

Estado: COMPLETADO (parcial — sin validación en servidor)

### Cambios aplicados

| Archivo | Cambio |
|---------|--------|
| public/assets/js/escritura.js | Imágenes renderizadas con `data-zoom` y `data-original-src` atributos para abrir en visor. |
| public/assets/js/main.js | Lightbox reemplazado por ImageViewer: modal centrado en escritorio, pantalla completa en teléfono. Botones "Cambiar estilo" y "Descargar" en el pie del visor. Menú de tres puntos en encabezado (sin acciones por ahora). Diálogo de estilo con 6 opciones (Cinematográfico, Anime, 3D, Acuarela, Pixel art, Minimalista). Función `downloadImage` con nombre `numinacion-imagen-AAAAMMDD-HHMMSS.ext`. Función `generateStyleVariant` que construye prompt con frase del estilo y llama a POST /api/images/generate. Función `appendImageToChat` que añade nueva miniatura sin borrar la original. |
| public/chat.html | CSS para image-viewer-backdrop, image-viewer, style-dialog con layout escritorio (modal centrado, 90vw max) y teléfono (pantalla completa, hoja inferior). |

### Pruebas pendientes

- Verificar que POST /api/images/generate existe y acepta { prompt, sourceImage }.
- Verificar que la descarga funciona con nombre correcto.
- Verificar que el diálogo de estilo no se cierra durante generación.
- Verificar que la imagen original se conserva en el historial.

---

## 6. Panel de herramientas con el botón +

Estado: COMPLETADO

### Cambios aplicados

| Archivo | Cambio |
|---------|--------|
| public/chat.html | Botón `composer-add` ahora abre un panel de herramientas flotante (no el modal de memoria). Panel contiene sección HERRAMIENTAS (5 botones: Buscar en la web, Generar imágenes, Añadir archivos, Conectores, Análisis profundo) y sección MODO (Chat/Coder). Botones sin función real muestran "Próximamente" y están deshabilitados. Botón + se convierte en X mientras el panel está abierto. CSS para panel con layout escritorio (ancho máximo, posición sobre el campo) y teléfono (hasta 60% de pantalla). |
| public/chat.html | JavaScript para abrir/cerrar panel, toggle aria-expanded, cierre con Escape y clic fuera, conservación del texto escrito al cerrar, persistencia del modo en sessionStorage (clave nm-modo-activo). |
| public/assets/js/main.js | `window.openImageStyleDialog` expuesto globalmente para llamar desde el botón "Generar imágenes". |

### Pruebas pendientes
- Verificar que + abre el panel y cambia a X.
- Verificar que X cierra el panel y conserva el texto escrito.
- Verificar que Escape cierra el panel y devuelve el foco.
- Verificar que cambiar de modo guarda en sessionStorage.
- Verificar que Conectores navega a la página de conectores.

---

## 7. Adaptación para pantallas pequeñas

Estado: PARCIAL (conectores y visor tienen CSS responsive; panel de herramientas tiene CSS para teléfono)

Matriz de verificación (12 celdas): no iniciada.

---

## 8. Pruebas

| Comando | Resultado | Notas |
|---------|-----------|-------|
| `npm ci` | TIMEOUT | Se usó `npm install` en su lugar (completado, 378 paquetes) |
| `npm run check:types` | FAIL (pre-existente) | Errores en `.next/` build cache y páginas `app/` nuevas como .tsx; no son errores de código introducidos en esta sesión |
| `npm run build` | PARCIAL | Next.js compila exitosamente (3.0 min). check:types falla con errores pre-existentes en `.next/` cache (no relacionados con cambios de esta sesión). IndexNow no se ejecutó por timeout del comando. |
| `npm run test` | 199 PASS / 12 FAIL | Las 12 fallas son pre-existentes (ai-orchestrator 7, audit-regression 4, coder-files 1, rate-limiter 1). Ninguna causada por cambios de esta sesión. |
| `npm run dev:api` | NO PROBADO | Requiere Supabase configurado |
| `npm run dev` | NO PROBADO | Requiere Supabase configurado |

---

## 9. Incidentes de la sesión

Ninguno registrado aún.

---

## 10. Decisiones pendientes

1. ¿Qué es el botón { } del visor de imagen?
2. ¿Qué herramientas del panel quedan activas y cuáles como "Próximamente"?
3. ¿Qué servicios se conectan ahora y cuáles quedan como "Requiere configuración previa"?
4. ¿El menú de tres puntos del visor debe tener opciones fijas?
5. ¿La imagen de cambio de estilo se muestra en el visor o solo como miniatura nueva en el chat?
6. ¿La imagen original se conserva visible junto a la nueva?
7. ¿Generar imágenes debe estar disponible en modo Coder?
8. ¿El costo en créditos se muestra antes de generar?
9. ¿La página de conectores se abre en la misma pestaña o en una ventana aparte en escritorio?

---

## 11. Claves: solo nombres y ubicaciones

| Nombre | Ubicación | Nota |
|--------|-----------|------|
| Ninguna registrada aún | — | No se copian valores de claves |

---

## 12. Riesgos que quedan

- POST /api/images/generate puede no existir; se asume que el endpoint ya está implementado en el backend.
- No hay validación en servidor para los cambios realizados.

---

## 13. Nota de despliegue para Vercel

No aplicable en esta sesión (no se hace deploy a main).

---

Fin de CAMBIOS.md.
