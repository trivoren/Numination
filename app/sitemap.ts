import type { MetadataRoute } from "next";

const BASE_URL = "https://numination.app";

/**
 * Sitemap del dominio canónico.
 *
 * Solo se incluyen URLs del host principal (numination.app). Los subdominios
 * `chat.` y `coder.` son aplicaciones independientes con su propio ciclo de
 * indexación y no deben declararse desde este sitemap para evitar contenido
 * duplicado y señales cruzadas de canonicalización.
 *
 * Las páginas de comparación son "citation magnets" para motores de respuesta
 * (GEO/AEO): se listan con prioridad alta para que IndexNow y los crawlers de
 * IA las descubran junto con el resto del sitio.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date().toISOString();

  return [
    {
      url: `${BASE_URL}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/best-ia-para-estudiar`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/numination-vs-chatgpt`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/docs`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/status`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/login`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/terminos`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/privacidad`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];
}
