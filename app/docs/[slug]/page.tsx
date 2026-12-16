import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CategorySidebar from "../components/CategorySidebar";
import MarkdownContent from "../components/MarkdownContent";
import SearchField from "../components/SearchField";
import layoutStyles from "../docs.module.css";
import {
  PUBLIC_DOC_COUNT,
  allDocuments,
  formatDocDate,
  getCategoryLabel,
  getCategorySummaries,
  getDocument,
  getReadingTime,
  readDocument,
  stripDocumentTitle,
} from "../lib/docs";
import SiteFooter from "../../shared/components/SiteFooter";
import SiteHeader from "../../shared/components/SiteHeader";
import styles from "./reader.module.css";
import type { CategoryId } from "../lib/docs";
import { urls } from "@/app/shared/lib/urls";

interface DocPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return allDocuments.map((doc) => ({ slug: doc.slug }));
}

function buildBreadcrumbJsonLd(slug: string, title: string, category: CategoryId) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://numination.app/" },
      { "@type": "ListItem", position: 2, name: "Documentación", item: "https://numination.app/docs" },
      { "@type": "ListItem", position: 3, name: getCategoryLabel(category), item: `https://numination.app/docs?category=${category}` },
      { "@type": "ListItem", position: 4, name: title, item: `https://numination.app/docs/${slug}` },
    ],
  };
}

export async function generateMetadata({
  params,
}: DocPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocument(slug);

  if (!doc) {
    return { title: "Documento no encontrado · Numination" };
  }

  return {
    title: `${doc.title} · Documentación de Numination`,
    description: `Documentación técnica de Numination: ${doc.title}.`,
    alternates: { canonical: `https://numination.app/docs/${doc.slug}` },
    robots: doc.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${doc.title} · Documentación de Numination`,
      description: `Documentación técnica de Numination: ${doc.title}.`,
      images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination" }],
      type: "article",
      locale: "es_CO",
    },
    twitter: {
      card: "summary_large_image",
      title: `${doc.title} · Documentación de Numination`,
      description: `Documentación técnica de Numination: ${doc.title}.`,
      images: ["/assets/img/imagen-desktop-linux.webp"],
    },
  };
}

export default async function DocPage({ params }: DocPageProps) {
  const { slug } = await params;
  const doc = getDocument(slug);

  if (!doc) {
    notFound();
  }

  const content = stripDocumentTitle(readDocument(slug));
  const readingMinutes = getReadingTime(content);
  const categorySummaries = getCategorySummaries();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(slug, doc.title, doc.category);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className={layoutStyles.page}>
        <SiteHeader search={<SearchField mode="navigate" />} />

        <main className={styles.main}>
          <Link className={styles.backLink} href={urls.docs}>
            <span aria-hidden="true">←</span>
            <span>Volver a documentación</span>
          </Link>

          <div className={styles.readerLayout}>
            <aside className={layoutStyles.sidebar}>
              <CategorySidebar
                categories={categorySummaries}
                total={PUBLIC_DOC_COUNT}
                mode="nav"
                activeCategory={doc.category}
              />
            </aside>

            <article className={styles.article} aria-labelledby="doc-title">
              <header className={styles.articleHeader}>
                <div className={styles.categoryRow}>
                  <span className={styles.category}>
                    {getCategoryLabel(doc.category)}
                  </span>
                  {doc.draft ? (
                    <span className={styles.draftBadge}>Borrador</span>
                  ) : null}
                </div>
                <h1 id="doc-title" className={styles.articleTitle}>
                  {doc.title}
                </h1>
                <div className={styles.meta}>
                  {doc.date ? (
                    <span className={styles.metaItem}>
                      <time className={styles.date} dateTime={doc.date}>
                        {formatDocDate(doc.date)}
                      </time>
                    </span>
                  ) : null}
                  <span className={styles.metaItem}>
                    {readingMinutes} min de lectura
                  </span>
                </div>
              </header>

              <MarkdownContent content={content} />

              <footer className={styles.articleFooter}>
                <Link className={styles.backLink} href={urls.docs}>
                  <span aria-hidden="true">←</span>
                  <span>Volver a documentación</span>
                </Link>
              </footer>
            </article>
          </div>
        </main>

        <SiteFooter />
      </div>
    </>
  );
}