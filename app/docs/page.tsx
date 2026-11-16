import fs from "node:fs/promises";
import Link from "next/link";
import path from "node:path";
import { rutaCanonica } from "@/lib/sitio";

export const metadata = {
  title: "Documentación — Numination",
  description:
    "Documentación técnica de Numination: arquitectura, API, seguridad, infraestructura y desarrollo.",
  alternates: {
    canonical: rutaCanonica("/docs"),
  },
  openGraph: {
    title: "Documentación — Numination",
    description:
      "Documentación técnica de Numination: arquitectura, API, seguridad, infraestructura y desarrollo.",
    url: rutaCanonica("/docs"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Documentación Numination",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Documentación — Numination",
    description:
      "Documentación técnica de Numination: arquitectura, API, seguridad, infraestructura y desarrollo.",
    images: ["/og-image.png"],
  },
};

export default async function DocsPage() {
  const directory = path.join(process.cwd(), "docs");
  const files = await fs.readdir(directory, { withFileTypes: true });

  const documents = files
    .filter((f) => f.isFile() && f.name.endsWith(".md"))
    .map((f) => ({
      slug: f.name.replace(/\.md$/i, ""),
      title: f.name.replace(/\.md$/i, "").replace(/[-_]/g, " "),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <main className="docs-page">
      <header className="docs-topbar">
        <Link href="/" className="docs-brand">Numination</Link>
        <span>Documentación técnica</span>
      </header>

      <section className="docs-main">
        <p className="docs-eyebrow">RECURSOS</p>
        <h1>Documentación</h1>
        <p className="docs-description">
          Arquitectura, API, seguridad, infraestructura y desarrollo.
        </p>

        <div className="docs-grid">
          {documents.map((doc) => (
            <Link href={`/docs/${doc.slug}`} className="docs-card" key={doc.slug}>
              <span>DOCUMENTO</span>
              <strong>{doc.title}</strong>
              <small>Leer documentación →</small>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
