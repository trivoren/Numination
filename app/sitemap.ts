import type { MetadataRoute } from "next";
import { statSync } from "node:fs";
import { join } from "node:path";
import { SITIO } from "@/lib/sitio";

const BASE_URL = SITIO.dominioCanonico;
const APP_DIR = join(process.cwd(), "app");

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
 *
 * lastModified usa la fecha real de modificación del archivo fuente, no la
 * fecha de build, para que los motores de búsqueda sepan cuándo cambió el
 * contenido por última vez.
 */

function lastModifiedDeArchivo(rutaRelativa: string): string {
  try {
    const stats = statSync(join(APP_DIR, rutaRelativa));
    return stats.mtime.toISOString();
  } catch {
    // Si el archivo no existe, usar fecha de build como fallback
    return new Date().toISOString();
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${BASE_URL}/`,
      lastModified: lastModifiedDeArchivo("page.tsx"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/que-es-numination`,
      lastModified: lastModifiedDeArchivo("que-es-numination/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/best-ia-para-estudiar`,
      lastModified: lastModifiedDeArchivo("best-ia-para-estudiar/page.tsx"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/numination-vs-chatgpt`,
      lastModified: lastModifiedDeArchivo("numination-vs-chatgpt/page.tsx"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/docs`,
      lastModified: lastModifiedDeArchivo("docs/page.tsx"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/privacidad`,
      lastModified: lastModifiedDeArchivo("privacidad/page.tsx"),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/terminos`,
      lastModified: lastModifiedDeArchivo("terminos/page.tsx"),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/novedades`,
      lastModified: lastModifiedDeArchivo("novedades/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/recursos`,
      lastModified: lastModifiedDeArchivo("recursos/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/prensa`,
      lastModified: lastModifiedDeArchivo("prensa/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/glosario`,
      lastModified: lastModifiedDeArchivo("glosario/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/preguntas-frecuentes`,
      lastModified: lastModifiedDeArchivo("preguntas-frecuentes/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/uso-chat`,
      lastModified: lastModifiedDeArchivo("guias/uso-chat/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/coder`,
      lastModified: lastModifiedDeArchivo("guias/coder/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/casos-uso`,
      lastModified: lastModifiedDeArchivo("casos-uso/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/estudiantes`,
      lastModified: lastModifiedDeArchivo("estudiantes/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/generadoras-imagen`,
      lastModified: lastModifiedDeArchivo("generadoras-imagen/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/creditos`,
      lastModified: lastModifiedDeArchivo("creditos/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/api-documentacion`,
      lastModified: lastModifiedDeArchivo("api-documentacion/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/sobre-nosotros`,
      lastModified: lastModifiedDeArchivo("sobre-nosotros/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/conectores`,
      lastModified: lastModifiedDeArchivo("conectores/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/documentacion/autenticacion`,
      lastModified: lastModifiedDeArchivo("documentacion/autenticacion/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/documentacion/coder`,
      lastModified: lastModifiedDeArchivo("documentacion/coder/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/debug`,
      lastModified: lastModifiedDeArchivo("guias/debug/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/estudio-con-ia`,
      lastModified: lastModifiedDeArchivo("guias/estudio-con-ia/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/reportar-bugs`,
      lastModified: lastModifiedDeArchivo("guias/reportar-bugs/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/privacidad-datos`,
      lastModified: lastModifiedDeArchivo("guias/privacidad-datos/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/recargar-creditos`,
      lastModified: lastModifiedDeArchivo("guias/recargar-creditos/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/guias/integrar-conectores`,
      lastModified: lastModifiedDeArchivo("guias/integrar-conectores/page.tsx"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/status`,
      lastModified: lastModifiedDeArchivo("status/page.tsx"),
      changeFrequency: "daily",
      priority: 0.7,
    },
  ];
}
