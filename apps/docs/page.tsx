import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";

export const metadata = {
  title: "Documentación — Numination",
  description: "Documentación técnica oficial de Numination.",
};

const docsDirectory = path.join(process.cwd(), "docs");

function formatTitle(filename: string) {
  return filename
    .replace(/\.md$/i, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function DocsPage() {
  const files = await fs.readdir(docsDirectory, {
    withFileTypes: true,
  });

  const documents = files
    .filter((file) => file.isFile() && file.name.endsWith(".md"))
    .map((file) => ({
      slug: file.name.replace(/\.md$/i, ""),
      title: formatTitle(file.name),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <main className="docs-shell">
      <header className="docs-header">
        <Link href="/" className="docs-brand">Numination</Link>
        <span>Documentación técnica</span>
      </header>

      <section className="docs-content">
        <p className="docs-eyebrow">RECURSOS</p>
        <h1>Documentación</h1>
        <p className="docs-description">
          Arquitectura, API, seguridad, infraestructura y guías
          de desarrollo de Numination.
        </p>

        <div className="docs-grid">
          {documents.map((doc) => (
            <Link
              href={`/docs/${doc.slug}`}
              className="docs-card"
              key={doc.slug}
            >
              <span className="docs-card-label">DOCUMENTO</span>
              <strong>{doc.title}</strong>
              <span className="docs-card-link">Leer documentación →</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}