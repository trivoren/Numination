import type { Metadata } from "next";
import CategorySidebar from "./components/CategorySidebar";
import DocCard from "./components/DocCard";
import DraftsSection from "./components/DraftsSection";
import SearchField from "./components/SearchField";
import styles from "./docs.module.css";
import {
  PUBLIC_DOC_COUNT,
  TOTAL_DOC_COUNT,
  getCategorySummaries,
  getDraftDocuments,
  getPublicDocuments,
} from "./lib/docs";
import SiteFooter from "../shared/components/SiteFooter";
import SiteHeader from "../shared/components/SiteHeader";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Arquitectura", item: "https://numination.app/docs/architecture" },
    { "@type": "ListItem", position: 2, name: "API", item: "https://numination.app/docs/api" },
    { "@type": "ListItem", position: 3, name: "Seguridad", item: "https://numination.app/docs/security" },
    { "@type": "ListItem", position: 4, name: "Infraestructura", item: "https://numination.app/docs/deployment" },
    { "@type": "ListItem", position: 5, name: "Desarrollo", item: "https://numination.app/docs/frontend-guide" },
  ],
};

export const metadata: Metadata = {
  title: "Documentación",
  description: "Documentación de IA para programar: arquitectura, API, seguridad, infraestructura y desarrollo. Guías técnicas completas.",
  alternates: { canonical: "https://numination.app/docs" },
  openGraph: {
    title: "Documentación | Numination",
    description: "Documentación de IA para programar: arquitectura, API, seguridad, infraestructura y desarrollo.",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination" }],
    type: "website",
    locale: "es_CO",
  },
  twitter: {
    card: "summary_large_image",
    title: "Documentación | Numination",
    description: "Documentación de IA para programar: arquitectura, API, seguridad, infraestructura y desarrollo.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
};

export default function DocsPage() {
  const publicDocs = getPublicDocuments();
  const drafts = getDraftDocuments();
  const categorySummaries = getCategorySummaries();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={styles.page}>
        <SiteHeader search={<SearchField />} />

        <main className={styles.main}>
          <section className={styles.hero} aria-labelledby="docs-title">
            <div>
              <p className={styles.eyebrow}>Recursos</p>
              <h1 id="docs-title" className={styles.title}>
                Documentación
              </h1>
              <p className={styles.subtitle}>
                Arquitectura, API, seguridad, infraestructura y desarrollo.
              </p>
            </div>
            <p className={styles.docCount}>{TOTAL_DOC_COUNT} documentos</p>
          </section>

          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <CategorySidebar
                categories={categorySummaries}
                total={PUBLIC_DOC_COUNT}
              />
            </aside>

            <section
              className={styles.content}
              aria-label="Documentos de la documentación"
            >
              <div className={styles.resultsRow}>
                <p
                  className={styles.results}
                  data-docs-count
                  aria-live="polite"
                >
                  {PUBLIC_DOC_COUNT} documentos
                </p>
              </div>

              <div
                id="docs-grid"
                className={styles.grid}
                data-docs-grid
                data-docs-total={PUBLIC_DOC_COUNT}
              >
                {publicDocs.map((doc, index) => (
                  <DocCard key={doc.slug} doc={doc} index={index} />
                ))}
              </div>

              <div className={styles.empty} data-docs-empty hidden>
                <span className={styles.emptyIcon} aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <circle cx="10.8" cy="10.8" r="6.4" />
                    <path d="m15.6 15.6 4.1 4.1" />
                  </svg>
                </span>
                <p className={styles.emptyTitle}>No se encontraron documentos</p>
                <p className={styles.emptyText}>
                  Prueba con otro término de búsqueda o selecciona otra categoría.
                </p>
              </div>

              <DraftsSection drafts={drafts} />
            </section>
          </div>
        </main>

        <SiteFooter />
      </div>
    </>
  );
}