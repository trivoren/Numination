import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export async function generateStaticParams() {
  const directory = path.join(process.cwd(), "docs");
  const files = await fs.readdir(directory, { withFileTypes: true });

  return files
    .filter((f) => f.isFile() && f.name.endsWith(".md"))
    .map((f) => ({ slug: f.name.replace(/\.md$/i, "") }));
}

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!/^[a-z0-9_-]+$/i.test(slug)) notFound();

  let markdown: string;

  try {
    markdown = await fs.readFile(
      path.join(process.cwd(), "docs", `${slug}.md`),
      "utf8"
    );
  } catch {
    notFound();
  }

  let html = await marked.parse(markdown, { gfm: true });

  // Los enlaces relativos .md se convierten en rutas de Docs.
  html = html.replace(
    /href="(?:\.\/)?([A-Za-z0-9_-]+)\.md"/g,
    'href="/docs/$1"'
  );

  const safeHtml = sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "h1", "h2", "h3", "h4", "pre", "code",
      "table", "thead", "tbody", "tr", "th", "td", "hr",
    ],
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
      code: ["class"],
      th: ["align"],
      td: ["align"],
    },
  });

  return (
    <main className="docs-page">
      <header className="docs-topbar">
        <Link href="/" className="docs-brand">Numination</Link>
        <Link href="/docs">← Documentación</Link>
      </header>

      <article
        className="docs-article"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    </main>
  );
}
