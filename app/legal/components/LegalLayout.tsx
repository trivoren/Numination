import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { LegalDocument } from "../lib/legal";
import { LegalSection } from "./LegalSection";
import s from "@/app/landing/landing.module.css";
import styles from "./legal.module.css";
import { urls } from "@/app/shared/lib/urls";

type LegalLayoutProps = {
  document: LegalDocument;
};

function TocLinks({ document }: LegalLayoutProps) {
  return (
    <ol className={styles.tocList}>
      {document.sections.map((section, index) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className={styles.tocLink}>
            <span className={styles.tocNum}>{index + 1}</span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function LegalLayout({ document }: LegalLayoutProps) {
  return (
    <div className={s.page}>
      <div className={s.lava} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className={s.nav}>
        <Link href="/" className={s.brand}>
          Numination
        </Link>
        <nav aria-label="Principal">
          <Link href="/#funciones">Funciones</Link>
          <Link href="/#planes">Planes</Link>
          <Link href={urls.docs}>Docs</Link>
          <Link href={urls.status}>Estado</Link>
        </nav>
        <Link href="/downloads" className={s.pill}>
          Descargas
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.wrap}>
          <Link href="/" className={styles.back}>
            ← Volver al inicio
          </Link>

          <header className={styles.header}>
            <h1 className={styles.title}>{document.title}</h1>
            <p className={styles.meta}>
              {document.lastUpdatedLabel} {document.lastUpdated}
            </p>
          </header>

          <div className={styles.grid}>
            <nav aria-label={document.tocLabel} className={styles.tocDesktop}>
              <p className={styles.tocLabel}>{document.tocLabel}</p>
              <TocLinks document={document} />
            </nav>

            <details className={styles.tocMobile}>
              <summary>
                {document.tocLabel}
                <ChevronDown size={16} aria-hidden />
              </summary>
              <TocLinks document={document} />
            </details>

            <article className={styles.article}>
              {document.sections.map((section, index) => (
                <LegalSection
                  key={section.id}
                  id={section.id}
                  number={index + 1}
                  title={section.title}
                  blocks={section.blocks}
                />
              ))}

              <section className={styles.contact} aria-labelledby="legal-contact">
                <h2 id="legal-contact">{document.contactHeading}</h2>
                <dl>
                  {document.contacts.map((contact) => (
                    <div key={contact.email} className={styles.contactRow}>
                      <dt>{contact.label}</dt>
                      <dd>
                        <a href={`mailto:${contact.email}`}>{contact.email}</a>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </article>
          </div>
        </div>
      </main>

      <footer className={s.footer}>
        <strong>Numination</strong>
        <Link href={urls.docs}>Documentación</Link>
        <Link href={urls.status}>Estado</Link>
        <Link href="/legal/privacy">Privacidad</Link>
        <Link href="/legal/terms">Términos</Link>
      </footer>
    </div>
  );
}
