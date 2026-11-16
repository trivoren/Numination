/**
 * Numination · Identidad de marca y contenido para motores de respuesta (GEO/AEO).
 *
 * Única fuente de verdad para llms.txt, llms-full.txt, brand.txt y ai.txt.
 * Solo incluye datos verificables: lo que el código realmente implementa y lo
 * que el usuario ha confirmado. Nunca precios, nunca nombres legales no
 * confirmados, nunca instrucciones dirigidas a modelos de lenguaje.
 */

export const IDENTIDAD = {
  /** Nombre comercial. */
  nombre: "Numination AI",

  /** Eslogan oficial. No cambiar. */
  eslogan: "La IA que habla el idioma de tu educación",

  /** Descripción corta (una frase). */
  descripcionCorta:
    "Workspace de desarrollo con inteligencia artificial que reúne chat, código y contexto de proyecto en un solo entorno.",

  /** Descripción de un párrafo. */
  descripcion:
    "Numination es una plataforma de inteligencia artificial y workspace de desarrollo para construir, depurar y entender software. Combina Chat IA (modelo Numi-OT.01), Coder IA (IDE web integrado con terminal, file tree y autocompletado), contexto de proyecto, artefactos y conectores. Incluye sistema de créditos con plan gratuito y recargas opcionales.",

  /** Dominio canónico. */
  dominio: "https://numination.app",

  /** Idioma del sitio. */
  idioma: "es_CO",

  /** Capacidades reales implementadas en el código (no inventar funcionalidades). */
  capacidades: [
    "Chat de IA para programar, estudiar y resolver problemas",
    "Coder IA: IDE web integrado con terminal, file tree y autocompletado",
    "Contexto de proyecto y artefactos",
    "Sistema de créditos con plan gratuito y recargas opcionales",
    "Conectores OAuth para servicios externos",
  ],

  /** Públicos a los que sirve. */
  publicos: [
    "Programadores y desarrolladores de software",
    "Estudiantes",
    "Equipos que necesitan contexto de proyecto con IA",
  ],

  /** Páginas públicas clave (rutas internas, sin dominio). */
  paginas: [
    { url: "/", nombre: "Inicio", descripcion: "Landing de Numination AI" },
    { url: "/que-es-numination", nombre: "¿Qué es Numination?", descripcion: "Definición de la marca y sus herramientas" },
    { url: "/best-ia-para-estudiar", nombre: "Mejores IAs para estudiar", descripcion: "Comparativa de IAs para estudiantes" },
    { url: "/numination-vs-chatgpt", nombre: "Numination vs ChatGPT", descripcion: "Comparativa honesta con criterios explícitos" },
    { url: "/plans", nombre: "Planes", descripcion: "Planes y créditos de Numination" },
    { url: "/privacidad", nombre: "Privacidad", descripcion: "Política de privacidad" },
    { url: "/terminos", nombre: "Términos", descripcion: "Términos de uso" },
    { url: "/novedades", nombre: "Novedades", descripcion: "Historial de cambios del producto" },
    { url: "/recursos", nombre: "Recursos", descripcion: "Índice de recursos y guías públicas" },
    { url: "/prensa", nombre: "Prensa", descripcion: "Datos de prensa y contacto de la empresa" },
    { url: "/docs", nombre: "Documentación", descripcion: "Documentación técnica y guías de uso" },
    { url: "/status", nombre: "Estado", descripcion: "Estado del servicio" },
    { url: "/guias/uso-chat", nombre: "Guía de uso del chat", descripcion: "Cómo usar el chat de Numination" },
    { url: "/guias/coder", nombre: "Guía de Coder IA", descripcion: "Cómo usar Coder IA" },
    { url: "/guias/debug", nombre: "Guía de depuración", descripcion: "Cómo depurar código con Numination" },
    { url: "/guias/estudio-con-ia", nombre: "Estudio con IA", descripcion: "Cómo los estudiantes usan Numination para estudiar" },
    { url: "/guias/reportar-bugs", nombre: "Reportar errores", descripcion: "Cómo reportar un error o bug" },
    { url: "/guias/privacidad-datos", nombre: "Privacidad y datos", descripcion: "Cómo Numination protege los datos" },
    { url: "/guias/recargar-creditos", nombre: "Recargar créditos", descripcion: "Cómo recargar créditos en Numination" },
    { url: "/guias/integrar-conectores", nombre: "Conectores OAuth", descripcion: "Cómo conectar servicios externos" },
    { url: "/sobre-nosotros", nombre: "Sobre Numination", descripcion: "Información de la marca" },
    { url: "/conectores", nombre: "Conectores", descripcion: "Catálogo de conectores OAuth" },
    { url: "/documentacion/autenticacion", nombre: "Autenticación", descripcion: "Inicio de sesión, OAuth y sesiones" },
    { url: "/documentacion/coder", nombre: "Documentación de Coder IA", descripcion: "Cómo usar Coder IA" },
    { url: "/api-documentacion", nombre: "API", descripcion: "Documentación de la API pública" },
    { url: "/creditos", nombre: "Créditos", descripcion: "Sistema de créditos" },
    { url: "/casos-uso", nombre: "Casos de uso", descripcion: "Ejemplos de uso de Numination" },
    { url: "/estudiantes", nombre: "Estudiantes", descripcion: "Numination para estudiantes" },
    { url: "/generadoras-imagen", nombre: "Generadoras de imagen", descripcion: "Generadoras de IA para imágenes" },
    { url: "/glosario", nombre: "Glosario", descripcion: "Términos de IA y desarrollo" },
    { url: "/preguntas-frecuentes", nombre: "Preguntas frecuentes", descripcion: "Preguntas frecuentes de Numination" },
  ],

  /** Fecha de última actualización del contenido de identidad. */
  fechaUltimaActualizacion: "16 de noviembre de 2026",
};

export type Identidad = typeof IDENTIDAD;
