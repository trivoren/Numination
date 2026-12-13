import { readFileSync } from "node:fs";
import path from "node:path";

export type CategoryId =
  | "arquitectura"
  | "api"
  | "seguridad"
  | "infraestructura"
  | "configuracion"
  | "desarrollo"
  | "producto"
  | "general"
  | "legal";

export interface DocMeta {
  slug: string;
  title: string;
  category: CategoryId;
  date?: string;
  draft?: boolean;
}

export interface DocEntry extends DocMeta {
  categoryLabel: string;
  description?: string;
}

export interface CategorySummary {
  id: CategoryId;
  label: string;
  count: number;
}

export const categories: ReadonlyArray<{ id: CategoryId; label: string }> = [
  { id: "arquitectura", label: "Arquitectura" },
  { id: "api", label: "API" },
  { id: "seguridad", label: "Seguridad" },
  { id: "infraestructura", label: "Infraestructura" },
  { id: "configuracion", label: "Configuración" },
  { id: "desarrollo", label: "Desarrollo" },
  { id: "producto", label: "Producto" },
  { id: "general", label: "General" },
  { id: "legal", label: "Legal" },
];

export const documents: ReadonlyArray<DocMeta> = [
  { slug: "architecture", title: "Arquitectura", category: "arquitectura" },
  {
    slug: "ai-orchestration",
    title: "Orquestación de IA",
    category: "arquitectura",
  },
  {
    slug: "memory-system",
    title: "Sistema de memoria",
    category: "arquitectura",
  },
  {
    slug: "database-schema",
    title: "Esquema de base de datos",
    category: "arquitectura",
  },
  { slug: "coder-module", title: "Módulo Coder", category: "arquitectura" },
  { slug: "api-reference", title: "Referencia de API", category: "api" },
  { slug: "api", title: "API", category: "api" },
  { slug: "payment-flow", title: "Pagos y flujo de pago", category: "api" },
  { slug: "security", title: "Seguridad", category: "seguridad" },
  { slug: "deployment", title: "Despliegue", category: "infraestructura" },
  { slug: "installation", title: "Instalación", category: "infraestructura" },
  { slug: "local-dev", title: "Desarrollo local", category: "infraestructura" },
  { slug: "indexacion", title: "Indexación", category: "infraestructura" },
  { slug: "connectors-setup", title: "Conectores", category: "configuracion" },
  {
    slug: "payments-setup",
    title: "Configuración de pagos",
    category: "configuracion",
  },
  {
    slug: "rewarded-ads-setup",
    title: "Anuncios con recompensa",
    category: "configuracion",
  },
  { slug: "skills", title: "Skills", category: "configuracion" },
  { slug: "frontend-guide", title: "Guía de frontend", category: "desarrollo" },
  { slug: "contributing", title: "Contribuir", category: "desarrollo" },
  {
    slug: "troubleshooting",
    title: "Solución de problemas",
    category: "desarrollo",
  },
  { slug: "roadmap", title: "Hoja de ruta", category: "producto" },
  {
    slug: "implementation-status-2026-11-04",
    title: "Estado de implementación",
    category: "producto",
    date: "2026-11-04",
  },
  {
    slug: "coder-repair-2026-11-04",
    title: "Reparación del Coder",
    category: "producto",
    date: "2026-11-04",
  },
  { slug: "readme", title: "README", category: "general" },
  { slug: "license", title: "Licencia", category: "legal" },
];

export const draftDocuments: ReadonlyArray<DocMeta> = [
  {
    slug: "aeo-muestra",
    title: "AEO muestra",
    category: "general",
    draft: true,
  },
  {
    slug: "analitica",
    title: "Analítica",
    category: "general",
    draft: true,
  },
  {
    slug: "presencia-externa",
    title: "Presencia externa",
    category: "general",
    draft: true,
  },
];

export const allDocuments: ReadonlyArray<DocMeta> = [
  ...documents,
  ...draftDocuments,
];

export const PUBLIC_DOC_COUNT = documents.length;
export const TOTAL_DOC_COUNT = allDocuments.length;

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const KNOWN_SLUGS = new Set(allDocuments.map((doc) => doc.slug));

const CONTENT_DIR = path.join(process.cwd(), "app", "docs", "content");

export function getDocument(slug: string): DocMeta | undefined {
  return allDocuments.find((doc) => doc.slug === slug);
}

export function readDocument(slug: string): string {
  if (!SLUG_PATTERN.test(slug) || !KNOWN_SLUGS.has(slug)) {
    throw new Error(`Documento desconocido: ${slug}`);
  }
  return readFileSync(path.join(CONTENT_DIR, `${slug}.md`), "utf8");
}

export function stripDocumentTitle(content: string): string {
  const match = content.match(/^\uFEFF?\s*#\s+[^\n]*(?:\r?\n|$)/);
  if (!match) {
    return content.trimStart();
  }
  return content.slice(match[0].length).replace(/^\s+/, "");
}

export function documentsByCategory(category: CategoryId): DocMeta[] {
  return documents.filter((doc) => doc.category === category);
}

export function categoryCount(category: CategoryId): number {
  return documentsByCategory(category).length;
}

export function getCategoryLabel(category: CategoryId): string {
  return (
    categories.find((item) => item.id === category)?.label ?? category
  );
}

export function getCategorySummaries(): ReadonlyArray<CategorySummary> {
  return categories.map((category) => ({
    ...category,
    count: categoryCount(category.id),
  }));
}

const DESCRIPTION_META =
  /^(audiencia|base|formato|envelope|versión|version|licencia|alcance|filosofía|filosofia|plataformas|archivos|naturaleza|tiempo estimado|verificado|horizonte|regla|uso|si nada|estado|fecha|fecha de creación|fuente|despliegue|stack|obra|titular|jurisdicción|jurisdiccion|autor|última verificación|ultima verificacion)\s*[:：]/i;

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractDescription(content: string): string | undefined {
  const lines = content.split(/\r?\n/);
  let paragraph: string[] = [];
  let inFence = false;
  let h2Count = 0;

  const finish = (): string | null | undefined => {
    if (paragraph.length === 0) {
      return undefined;
    }

    const text = stripInlineMarkdown(paragraph.join(" "));
    paragraph = [];

    if (text.length < 30) {
      return undefined;
    }
    if (DESCRIPTION_META.test(text) || /^copyright\b/i.test(text)) {
      return undefined;
    }
    if (text.endsWith(":") && text.length < 50) {
      return undefined;
    }

    const clean = text.replace(/[:：]\s*$/, ".");
    return clean.length > 160
      ? `${clean.slice(0, 159).trimEnd()}…`
      : clean;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (/^(```|~~~)/.test(line)) {
      const description = finish();
      if (description) {
        return description;
      }
      inFence = !inFence;
      continue;
    }

    if (inFence) {
      continue;
    }

    if (line === "") {
      const description = finish();
      if (description) {
        return description;
      }
      continue;
    }

    if (/^#\s/.test(line)) {
      const description = finish();
      if (description) {
        return description;
      }
      continue;
    }

    if (/^##\s/.test(line)) {
      const description = finish();
      if (description) {
        return description;
      }
      h2Count += 1;
      if (h2Count > 1) {
        return undefined;
      }
      continue;
    }

    if (/^###\s/.test(line)) {
      return undefined;
    }

    if (
      /^(>\s|[-*+]\s|\d+\.\s|\||<|<<<<<<<|=======|>>>>>>>|---\s*$)/.test(line)
    ) {
      const description = finish();
      if (description) {
        return description;
      }
      continue;
    }

    paragraph.push(line);
  }

  return finish() ?? undefined;
}

let publicDocumentsCache: ReadonlyArray<DocEntry> | null = null;

export function getPublicDocuments(): ReadonlyArray<DocEntry> {
  if (publicDocumentsCache === null) {
    publicDocumentsCache = documents.map((doc) => ({
      ...doc,
      categoryLabel: getCategoryLabel(doc.category),
      description: extractDescription(readDocument(doc.slug)),
    }));
  }
  return publicDocumentsCache;
}

export function getDraftDocuments(): ReadonlyArray<DocEntry> {
  return draftDocuments.map((doc) => ({
    ...doc,
    categoryLabel: getCategoryLabel(doc.category),
    description: extractDescription(readDocument(doc.slug)),
  }));
}

export function getReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

const DATE_FORMAT = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDocDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}
