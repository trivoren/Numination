/**
 * Numination · Auditoría SEO técnica (scripts/seo-audit.mjs).
 *
 * Ejecución: node scripts/seo-audit.mjs <URL>
 * Ejemplo:   node scripts/seo-audit.mjs https://numination.app
 *
 * No depende de paquetes externos. Solo usa fetch del runtime de Node.
 *
 * Descarga sitemap.xml, extrae todas las URLs y por cada una verifica:
 *   - código HTTP final y cadena de redirecciones (máximo 3 saltos)
 *   - <title> (30-60 caracteres)
 *   - <meta name="description"> (120-160 caracteres)
 *   - único <link rel="canonical"> apuntando al mismo dominio
 *   - atributo lang en <html>
 *   - exactamente un <h1>
 *   - imágenes sin atributo alt
 *   - bloques JSON-LD válidos
 *   - presencia de github.com en HTML público
 *   - presencia de emojis en texto visible
 *   - enlaces internos rotos (solo de la página)
 * Detecta títulos y descripciones duplicados entre páginas.
 * Imprime informe en texto plano y escribe docs/seo-auditoria.json.
 * Termina con código 0 si no hay errores críticos, 1 si los hay.
 */

import { URL } from "node:url";

const ORIGEN = process.argv[2];
if (!ORIGEN) {
  console.error("Uso: node scripts/seo-audit.mjs <URL>");
  process.exit(2);
}

const BASE = ORIGEN.replace(/\/$/, "");

const agente = "Mozilla/5.0 (compatible; NuminacionSEOAudit/1.0; +https://numination.app)";

async function fetchTexto(url, maxRedirects = 3) {
  const redirectChain = [];
  let actual = url;
  let saltos = 0;

  while (saltos <= maxRedirects) {
    redirectChain.push(actual);
    const respuesta = await fetch(actual, {
      headers: { "User-Agent": agente },
      redirect: "manual",
    });

    if (respuesta.status >= 300 && respuesta.status < 400) {
      const loc = respuesta.headers.get("location");
      if (!loc) break;
      const siguiente = new URL(loc, actual).href;
      if (siguiente === actual) break;
      actual = siguiente;
      saltos++;
      continue;
    }

    return { respuesta, redirectChain, saltos };
  }

  return {
    respuesta: await fetch(actual, { headers: { "User-Agent": agente } }),
    redirectChain,
    saltos,
  };
}

async function extraerSitemap() {
  const sitemapUrl = `${BASE}/sitemap.xml`;
  const { respuesta } = await fetchTexto(sitemapUrl);
  if (!respuesta.ok) return [];
  const xml = await respuesta.text();
  const urls = [];
  const regex = /<loc>([^<]+)<\/loc>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    urls.push(match[1]);
  }
  return urls;
}

function extraerTitulo(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, " ").trim() : null;
}

function extraerDescripcion(html) {
  const m = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
  return m ? m[1].trim() : null;
}

function extraerCanonicals(html) {
  const canonicals = [];
  const regex = /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    canonicals.push(m[1]);
  }
  return canonicals;
}

function extraerLang(html) {
  const m = html.match(/<html[^>]*lang=["']([^"']*)["']/i);
  return m ? m[1] : null;
}

function contarH1(html) {
  const matches = html.match(/<h1[^>]*>/gi);
  return matches ? matches.length : 0;
}

function imagenesSinAlt(html) {
  const faltan = [];
  const regex = /<img[^>]*>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    const tag = m[0];
    if (!/\salt\s*=/i.test(tag)) {
      const srcM = tag.match(/\ssrc=["']([^"']*)["']/i);
      faltan.push(srcM ? srcM[1] : "sin src");
    }
  }
  return faltan;
}

function extraerJsonLd(html) {
  const bloques = [];
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    const contenido = m[1].trim();
    try {
      JSON.parse(contenido);
      bloques.push({ valido: true });
    } catch {
      bloques.push({ valido: false, error: "JSON inválido" });
    }
  }
  return bloques;
}

function contieneGithub(html) {
  return /github\.com/i.test(html);
}

function contieneEmojis(html) {
  // Remover tags HTML y atributos para analizar solo texto visible
  const texto = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  // Rangos de emoji Unicode
  const emojiRegex = /[\u{1F300}-\u{1F9FF}]|\u{2600}-\u{26FF}|\u{2700}-\u{27BF}|\u{2B50}|\u{2B55}|\u{3030}|\u{303D}|\u{2190}-\u{21FF}/u;
  let count = 0;
  for (const ch of texto) {
    if (emojiRegex.test(ch)) count++;
  }
  return count;
}

function extraerEnlacesInternos(html, baseUrl) {
  const enlaces = [];
  const regex = /<a[^>]*href=["']([^"']*)["'][^>]*>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    let href = m[1];
    try {
      const absoluto = new URL(href, baseUrl).href;
      const baseParsed = new URL(baseUrl);
      const absParsed = new URL(absoluto);
      if (absParsed.hostname === baseParsed.hostname) {
        enlaces.push(absoluto);
      }
    } catch {
      // ignorar href inválidos
    }
  }
  return [...new Set(enlaces)];
}

async function auditarPagina(url, resultadosPrevios) {
  const resultado = {
    url,
    httpFinal: null,
    redirectChain: [],
    saltosRedirect: 0,
    titulo: null,
    longitudTitulo: 0,
    descripcion: null,
    longitudDescripcion: 0,
    canonical: null,
    canonicales: [],
    lang: null,
    h1Count: 0,
    imagenesSinAlt: [],
    jsonLdValido: true,
    jsonLdBloques: 0,
    tieneGithub: false,
    emojis: 0,
    enlacesInternos: 0,
    enlacesRotos: 0,
    erroresCriticos: [],
    advertencias: [],
  };

  try {
    const { respuesta, redirectChain, saltos } = await fetchTexto(url);
    resultado.httpFinal = respuesta.status;
    resultado.redirectChain = redirectChain;
    resultado.saltosRedirect = saltos;

    if (respuesta.status !== 200) {
      resultado.erroresCriticos.push(`HTTP ${respuesta.status}`);
      return resultado;
    }

    const html = await respuesta.text();

    // Título
    const titulo = extraerTitulo(html);
    resultado.titulo = titulo;
    resultado.longitudTitulo = titulo ? titulo.length : 0;
    if (!titulo) resultado.erroresCriticos.push("título ausente");
    else if (titulo.length < 30 || titulo.length > 60)
      resultado.advertencias.push(`título ${resultado.longitudTitulo} caracteres (rango 30-60)`);

    // Descripción
    const descripcion = extraerDescripcion(html);
    resultado.descripcion = descripcion;
    resultado.longitudDescripcion = descripcion ? descripcion.length : 0;
    if (!descripcion) resultado.erroresCriticos.push("descripción ausente");
    else if (descripcion.length < 120 || descripcion.length > 160)
      resultado.advertencias.push(`descripción ${resultado.longitudDescripcion} caracteres (rango 120-160)`);

    // Canonical
    const canonicales = extraerCanonicals(html);
    resultado.canonicales = canonicales;
    resultado.canonical = canonicales[0] || null;
    if (!canonicales.length) {
      resultado.erroresCriticos.push("canonical ausente");
    } else if (canonicales.length > 1) {
      resultado.erroresCriticos.push("múltiples canonicales");
    } else {
      const canonParsed = new URL(canonicales[0]);
      const paginaParsed = new URL(url);
      if (canonParsed.hostname !== paginaParsed.hostname) {
        resultado.erroresCriticos.push("canonical apunta a otro dominio");
      }
    }

    // Lang
    resultado.lang = extraerLang(html);
    if (!resultado.lang) resultado.advertencias.push("lang ausente en <html>");

    // H1
    resultado.h1Count = contarH1(html);
    if (resultado.h1Count !== 1) resultado.erroresCriticos.push(`H1 count ${resultado.h1Count}`);

    // Imágenes sin alt
    resultado.imagenesSinAlt = imagenesSinAlt(html);
    if (resultado.imagenesSinAlt.length > 0)
      resultado.advertencias.push(`${resultado.imagenesSinAlt.length} imagen(es) sin alt`);

    // JSON-LD
    const jsonLd = extraerJsonLd(html);
    resultado.jsonLdBloques = jsonLd.length;
    resultado.jsonLdValido = jsonLd.every((b) => b.valido);
    if (!resultado.jsonLdValido) resultado.erroresCriticos.push("JSON-LD inválido");

    // github.com
    resultado.tieneGithub = contieneGithub(html);
    if (resultado.tieneGithub) resultado.erroresCriticos.push("github.com en página pública");

    // Emojis
    resultado.emojis = contieneEmojis(html);
    if (resultado.emojis > 0) resultado.erroresCriticos.push(`${resultado.emojis} emoji(s) en texto visible`);

    // Enlaces internos
    const enlaces = extraerEnlacesInternos(html, url);
    resultado.enlacesInternos = enlaces.length;

    // Verificar enlaces rotos (solo un puñado, no recorrer todo el sitio)
    let rotos = 0;
    const paraProbar = enlaces.slice(0, 10);
    for (const enlace of paraProbar) {
      try {
        const { respuesta: r2 } = await fetchTexto(enlace);
        if (r2.status >= 400) rotos++;
      } catch {
        rotos++;
      }
    }
    resultado.enlacesRotos = rotos;

  } catch (err) {
    resultado.httpFinal = null;
    resultado.erroresCriticos.push(`error de red: ${err.message}`);
  }

  return resultado;
}

async function main() {
  console.log(`=== Auditoria SEO de ${BASE} ===\n`);

  const urls = await extraerSitemap();
  console.log(`URLs encontradas en sitemap.xml: ${urls.length}\n`);

  const resultados = [];
  let erroresCriticosTotales = 0;

  for (const url of urls) {
    const r = await auditarPagina(url, resultados);
    resultados.push(r);
    erroresCriticosTotales += r.erroresCriticos.length;

    const estado = r.erroresCriticos.length > 0 ? "ERROR" : "ok";
    console.log(`[${estado}] ${url}`);
    if (r.erroresCriticos.length > 0) {
      for (const e of r.erroresCriticos) console.log(`      - ${e}`);
    }
  }

  // Duplicados de título y descripción
  const titulos = {};
  const descripciones = {};
  for (const r of resultados) {
    if (r.titulo) titulos[r.titulo] = (titulos[r.titulo] || 0) + 1;
    if (r.descripcion) descripciones[r.descripcion] = (descripciones[r.descripcion] || 0) + 1;
  }

  const titulosDuplicados = Object.entries(titulos).filter(([, c]) => c > 1);
  const descDuplicadas = Object.entries(descripciones).filter(([, c]) => c > 1);

  // Problemas más frecuentes
  const frecuencia = {};
  for (const r of resultados) {
    for (const e of r.erroresCriticos) {
      frecuencia[e] = (frecuencia[e] || 0) + 1;
    }
  }
  const topProblemas = Object.entries(frecuencia)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const informe = {
    fecha: new Date().toISOString(),
    origen: BASE,
    urlsAudited: resultados.length,
    erroresCriticosTotales,
    titulosDuplicados,
    descripcionesDuplicadas: descDuplicadas,
    topProblemas: topProblemas.map(([problema, count]) => ({ problema, count })),
    paginas: resultados,
  };

  // Escribir JSON
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "docs");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "seo-auditoria.json"), JSON.stringify(informe, null, 2));

  console.log(`\n=== Resumen ===`);
  console.log(`Páginas auditadas: ${resultados.length}`);
  console.log(`Errores críticos totales: ${erroresCriticosTotales}`);
  console.log(`Títulos duplicados: ${titulosDuplicados.length}`);
  console.log(`Descripciones duplicadas: ${descDuplicadas.length}`);
  if (topProblemas.length > 0) {
    console.log(`\nTres problemas más frecuentes:`);
    for (const [problema, count] of topProblemas) {
      console.log(`  - ${problema}: ${count} página(s)`);
    }
  }

  const hayCriticos = resultados.some((r) => r.erroresCriticos.length > 0);
  process.exit(hayCriticos ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
