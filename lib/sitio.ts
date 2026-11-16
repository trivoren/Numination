/**
 * Numination · Configuración única del sitio (SEO, GEO, AEO, analítica).
 *
 * Todos los valores públicos de identidad del sitio viven aquí. Los campos que
 * dependan de datos que el usuario aún no haya entregado quedan en `null` y el
 * código que lee esta constante debe tolerar `null` sin romper la página.
 *
 * No incluir claves secretas, tokens, IDs privados ni correos de usuarios.
 * Solo identificadores públicos de verificación y analítica.
 */

export const SITIO = {
  /** Dominio canónico del sitio (sin www, sin barra final salvo consistencia). */
  url: "https://numination.app",

  /** Dominio canónico del sitio (única fuente de verdad para canonicales y og:url). */
  dominioCanonico: "https://numination.app",

  /** Nombre comercial de la marca. */
  nombre: "Numination AI",

  /** Nombre comercial de la marca (alias público para datos estructurados y metadatos). */
  nombreComercial: "Numination AI",

  /** Nombre legal de la empresa. PENDIENTE DE DATOS del usuario. */
  nombreLegal: null,

  /** Descripción corta de la marca (una frase). */
  descripcion:
    "Plataforma de IA y workspace de desarrollo para construir, depurar y entender software con Chat y Coder integrado.",

  /** Eslogan oficial. No cambiar. */
  eslogan: "La IA que habla el idioma de tu educación",

  /** Correo de contacto público. PENDIENTE DE DATOS del usuario. */
  correoContacto: null,

  /** Logotipo en ruta pública. */
  logoUrl: "https://numination.app/logo.png",
  logoAncho: 512,
  logoAlto: 512,

  /** Imagen Open Graph por defecto (1200x630). */
  ogImagenUrl: "https://numination.app/og-image.png",
  ogImagenAncho: 1200,
  ogImagenAlto: 630,

  /** Perfiles oficiales confirmados para sameAs. PENDIENTE DE DATOS del usuario. */
  perfilesOficiales: [],

  /** Identificador de medición de Google Analytics 4 (G-XXXXXXX). PENDIENTE DE DATOS. */
  analyticsId: null,

  /** Identificador de analítica (alias de analyticsId). PENDIENTE DE DATOS. */
  idAnalitica: null,

  /** ¿Están confirmados y publicados los precios de los planes? PENDIENTE DE DATOS del usuario. */
  preciosConfirmados: false,

  /** Código de verificación de Google Search Console (meta tag). PENDIENTE DE DATOS. */
  searchConsoleVerification: null,

  /** Identificador de verificación de Search Console (alias de searchConsoleVerification). PENDIENTE DE DATOS. */
  idVerificacionSearchConsole: null,

  /** Código de verificación de Bing Webmaster Tools (opcional). PENDIENTE DE DATOS. */
  bingVerification: null,

  /** Identificador de verificación de Bing (alias de bingVerification). PENDIENTE DE DATOS. */
  idVerificacionBing: null,

  /** Fecha de última actualización del contenido de identidad. */
  fechaUltimaActualizacion: "15 de noviembre de 2026",

  /** Páginas clave para llms.txt y sitemap. */
  paginasClave: [
    { url: "/", nombre: "Inicio", descripcion: "Landing de Numination AI" },
    { url: "/que-es-numination", nombre: "¿Qué es Numination?", descripcion: "Definición de la marca y sus herramientas" },
    { url: "/best-ia-para-estudiar", nombre: "Mejores IAs para estudiar", descripcion: "Comparativa de IAs para estudiantes en 2026" },
    { url: "/numination-vs-chatgpt", nombre: "Numination vs ChatGPT", descripcion: "Comparativa honesta con criterios explícitos" },
    { url: "/plans", nombre: "Planes", descripcion: "Planes y precios de Numination" },
    { url: "/privacidad", nombre: "Privacidad", descripcion: "Política de privacidad" },
    { url: "/terminos", nombre: "Términos", descripcion: "Términos de uso" },
    { url: "/novedades", nombre: "Novedades", descripcion: "Historial de cambios del producto" },
    { url: "/recursos", nombre: "Recursos", descripcion: "Índice de recursos y guías públicas" },
    { url: "/prensa", nombre: "Prensa", descripcion: "Datos de prensa y contacto de la empresa" },
    { url: "/docs", nombre: "Documentación", descripcion: "Documentación técnica y guías de uso" },
    { url: "/status", nombre: "Estado", descripcion: "Estado del servicio" },
  ],

  /** Rutas públicas permitidas para rastreadores y agentes de IA. */
  rutasPublicas: [
    "/",
    "/docs/",
    "/status/",
    "/que-es-numination/",
    "/best-ia-para-estudiar",
    "/numination-vs-chatgpt",
    "/privacidad",
    "/terminos",
  ],

  /** Rutas privadas bloqueadas para todos los rastreadores. */
  rutasPrivadas: ["/api/", "/admin/", "/settings/", "/login", "/_next/"],

  /** Agentes de entrenamiento de IA. Decisión pendiente del usuario (ver robots.ts). */
  agentesEntrenamiento: [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "anthropic-ai",
    "PerplexityBot",
    "Google-Extended",
    "Applebot-Extended",
    "CCBot",
  ],

  /** Idioma principal del sitio. */
  idioma: "es_CO",

  /** Zona horaria de referencia. */
  zonaHoraria: "America/Bogota",
};

/**
 * Construye una URL canónica absoluta a partir de una ruta interna.
 * Todas las páginas públicas deben usar esta función (o SITIO.dominioCanonico)
 * en lugar de escribir el dominio directamente.
 */
export function rutaCanonica(path: string): string {
  return `${SITIO.dominioCanonico}${path}`;
}

export type SitioConfig = typeof SITIO;
