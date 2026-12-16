import type { Metadata } from "next";
import Link from "next/link";
import DocChips from "./components/DocChips";
import SearchField from "./components/SearchField";
import RequestedPath from "../shared/components/RequestedPath";
import SiteFooter from "../shared/components/SiteFooter";
import { urls } from "../shared/lib/urls";
import SiteHeader from "../shared/components/SiteHeader";
import styles from "./docs.module.css";

export const metadata: Metadata = {
  title: "Documento no encontrado · Numination",
  robots: { index: false },
};

export default function DocsNotFound() {
  return (
    <div className={styles.notFoundPage}>
      <SiteHeader search={<SearchField mode="navigate" />} />

      <main className={styles.notFoundMain}>
        <section
          className={styles.notFoundCard}
          aria-labelledby="docs-not-found-title"
        >
          <p className={styles.notFoundEyebrow}>Error 404</p>
          <h1 id="docs-not-found-title" className={styles.notFoundTitle}>
            Este documento no existe
          </h1>
          <p className={styles.notFoundSubtitle}>
            Puede que el enlace esté mal escrito o que el documento se haya
            movido.
          </p>

          <p className={styles.notFoundPath}>
            <span className={styles.notFoundPathIcon} aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9.4 14.6 14.6 9.4" />
                <path d="M8 17.8H6.2a4 4 0 0 1 0-8H9" />
                <path d="M16 6.2h1.8a4 4 0 1 1 0 8H15" />
                <path d="m4 4 16 16" />
              </svg>
            </span>
            <RequestedPath
              className={styles.notFoundPathText}
              basePath="/docs"
            />
          </p>

          <div className={styles.notFoundActions}>
            <Link className={styles.notFoundPrimary} href={urls.docs}>
              Ver toda la documentación
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <a className={styles.notFoundSecondary} href={urls.landing}>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m4 10.5 8-6.5 8 6.5" />
                <path d="M6 9.8V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.8" />
                <path d="M10 20v-5h4v5" />
              </svg>
              Volver al inicio
            </a>
          </div>

          <div className={styles.notFoundPanel}>
            <SearchField
              mode="navigate"
              id="docs-404-search"
              label="Busca un documento por nombre"
              placeholder="Busca un documento por nombre"
              className={styles.notFoundSearch}
            />
            <DocChips />
          </div>

          <p className={styles.notFoundNote}>
            Si crees que esto es un error, escríbenos desde{" "}
            <a href="mailto:soporte@numination.app">Soporte</a>.
          </p>
        </section>
      </main>

      <SiteFooter followColorScheme />
    </div>
  );
}
