import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

const BASE_URL = SITIO.dominioCanonico;

/**
 * Robots del host canónico.
 *
 * Las reglas de este archivo solo aplican a numination.app. Cada subdominio
 * (`chat.`, `coder.`) debe servir su propio /robots.txt si necesita reglas
 * distintas, de modo que este archivo nunca exponga rutas internas de ellos.
 *
 * Los agentes de IA (GEO/AEO) reciben reglas explícitas: pueden leer el
 * contenido público pensado para ser citado, pero no las rutas internas.
 *
 * Se permite explícitamente a todos los rastreadores tradicionales y de IA:
 * Googlebot, Bingbot, DuckDuckGo, Brave Search, Startpage, Baidu, Yandex,
 * Yahoo, Ecosia, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
 * anthropic-ai, PerplexityBot, Google-Extended, Applebot-Extended, CCBot.
 *
 * No se usa NOARCHIVE ni NOCACHE: Bing Copilot y otros motores de respuesta
 * necesitan poder citar el contenido.
 */
const AI_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "DuckDuckGo",
  "Brave Search",
  "Startpage",
  "Baiduspider",
  "YandexBot",
  "Yahoo",
  "Ecosia",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

const PUBLIC_PATHS = [
  "/",
  "/docs/",
  "/status/",
  "/que-es-numination/",
  "/best-ia-para-estudiar",
  "/numination-vs-chatgpt",
  "/privacidad",
  "/terminos",
  "/novedades",
  "/recursos",
  "/prensa",
  "/glosario",
  "/preguntas-frecuentes",
  "/guias/uso-chat",
  "/guias/coder",
  "/guias/debug",
  "/guias/estudio-con-ia",
  "/casos-uso",
  "/estudiantes",
  "/generadoras-imagen",
  "/creditos",
  "/api-documentacion",
  "/sobre-nosotros",
  "/conectores",
];
const PRIVATE_PATHS = ["/api/", "/admin/", "/settings/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_PATHS,
        disallow: [...PRIVATE_PATHS, "/_next/", "/login"],
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_PATHS,
        disallow: PRIVATE_PATHS,
      })),
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
