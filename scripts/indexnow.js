#!/usr/bin/env node
/**
 * IndexNow — notifica a Bing (y motores asociados, incluido ChatGPT search)
 * las URLs públicas de numination.app después de cada build.
 *
 * Estrategia de lectura del sitemap, en orden:
 *   1. Sitemap generado localmente por `next build` (.next/server/app/...).
 *   2. public/sitemap.xml si existe.
 *   3. https://numination.app/sitemap.xml (sitio ya desplegado).
 *   4. Lista mínima de rutas conocidas (último recurso).
 *
 * El script nunca rompe el build: los fallos de red se registran como avisos.
 * Usa INDEXNOW_DRY_RUN=1 para previsualizar y INDEXNOW_STRICT=1 para que un
 * fallo de configuración termine con código de salida 1.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const HOST = process.env.INDEXNOW_HOST || "numination.app";
const ORIGIN = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const KEY_PATTERN =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

const FALLBACK_URLS = [
  `${ORIGIN}/`,
  `${ORIGIN}/best-ia-para-estudiar`,
  `${ORIGIN}/numination-vs-chatgpt`,
  `${ORIGIN}/docs`,
  `${ORIGIN}/status`,
  `${ORIGIN}/terminos`,
  `${ORIGIN}/privacidad`,
];

function log(message) {
  console.log(`[indexnow] ${message}`);
}

function warn(message) {
  console.warn(`[indexnow] ${message}`);
}

function fail(message) {
  if (process.env.INDEXNOW_STRICT === "1") {
    console.error(`[indexnow] ${message}`);
    process.exit(1);
  }
  warn(`${message} (build continúa)`);
}

function readEnvValue(file, name) {
  if (!existsSync(file)) return null;
  const contents = readFileSync(file, "utf8");
  const match = contents.match(new RegExp(`^\\s*${name}\\s*=\\s*(.+?)\\s*$`, "m"));
  if (!match) return null;
  return match[1].replace(/^["']|["']$/g, "").trim();
}

function resolveKey() {
  const fromEnv = (process.env.INDEXNOW_KEY || "").trim();
  if (fromEnv) return fromEnv;

  for (const file of [".env.local", ".env"]) {
    const value = readEnvValue(path.join(process.cwd(), file), "INDEXNOW_KEY");
    if (value) return value;
  }

  // La clave es pública por diseño: el archivo <key>.txt la expone en el sitio.
  const publicDir = path.join(process.cwd(), "public");
  if (existsSync(publicDir)) {
    for (const name of readdirSync(publicDir)) {
      if (!name.endsWith(".txt")) continue;
      const candidate = name.slice(0, -4);
      if (KEY_PATTERN.test(candidate)) return candidate;
    }
  }

  return null;
}

function decodeXml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractUrls(xml) {
  const urls = [];
  const pattern = /<loc>\s*([^<]+?)\s*<\/loc>/gi;
  let match;
  while ((match = pattern.exec(xml)) !== null) {
    urls.push(decodeXml(match[1]));
  }
  return urls;
}

function readLocalSitemap() {
  const candidates = [
    path.join(".next", "server", "app", "sitemap.xml.body"),
    path.join(".next", "server", "app", "sitemap.xml"),
    path.join("public", "sitemap.xml"),
  ];

  for (const candidate of candidates) {
    const file = path.join(process.cwd(), candidate);
    if (!existsSync(file)) continue;
    const contents = readFileSync(file, "utf8");
    const urls = extractUrls(contents);
    if (urls.length > 0) {
      log(`Sitemap local: ${candidate} (${urls.length} URLs)`);
      return urls;
    }
  }

  return [];
}

async function fetchRemoteSitemap() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(`${ORIGIN}/sitemap.xml`, {
      signal: controller.signal,
      headers: { accept: "application/xml, text/xml;q=0.9, */*;q=0.8" },
    });
    if (!response.ok) {
      warn(`Sitemap remoto respondió ${response.status}`);
      return [];
    }
    const contents = await response.text();
    const urls = extractUrls(contents);
    if (urls.length > 0) {
      log(`Sitemap remoto: ${ORIGIN}/sitemap.xml (${urls.length} URLs)`);
    }
    return urls;
  } catch (error) {
    warn(`No se pudo leer el sitemap remoto: ${error.message}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function normalizeUrls(urls) {
  const seen = new Set();
  const result = [];

  for (const raw of urls) {
    try {
      const url = new URL(raw);
      if (url.host !== HOST) continue;
      const normalized = `${url.origin}${url.pathname}`;
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      result.push(normalized);
    } catch {
      // Ignora entradas malformadas del sitemap.
    }
  }

  return result;
}

async function main() {
  const key = resolveKey();

  if (!key || !KEY_PATTERN.test(key)) {
    fail("Falta una INDEXNOW_KEY válida (UUID v4) o el archivo public/<key>.txt.");
    return;
  }

  const keyFile = path.join(process.cwd(), "public", `${key}.txt`);
  if (!existsSync(keyFile)) {
    warn(`No existe public/${key}.txt; IndexNow podría rechazar la verificación.`);
  }

  let urls = normalizeUrls(readLocalSitemap());
  if (urls.length === 0) {
    urls = normalizeUrls(await fetchRemoteSitemap());
  }
  if (urls.length === 0) {
    warn("No se encontraron URLs en el sitemap; se usará la lista mínima.");
    urls = normalizeUrls(FALLBACK_URLS);
  }

  const payload = {
    host: HOST,
    key,
    keyLocation: `${ORIGIN}/${key}.txt`,
    urlList: urls,
  };

  if (process.env.INDEXNOW_DRY_RUN === "1") {
    log(`Dry run: ${urls.length} URLs listas para enviar.`);
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  log(`Enviando ${urls.length} URLs a ${ENDPOINT}...`);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "user-agent": "Numination-IndexNow/1.0",
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      log(`Aceptado por IndexNow (HTTP ${response.status}).`);
    } else {
      const body = await response.text().catch(() => "");
      warn(`IndexNow respondió HTTP ${response.status}: ${body.slice(0, 300)}`);
    }
  } catch (error) {
    warn(`No se pudo enviar el payload: ${error.message}`);
  } finally {
    clearTimeout(timer);
  }
}

main().catch((error) => {
  fail(`Error inesperado: ${error.message}`);
});
