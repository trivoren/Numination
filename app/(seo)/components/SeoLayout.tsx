import type { Metadata } from "next";
import { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { urls } from "@/app/shared/lib/urls";
import numinationLogo from "@/app/assets/numination.webp";
import styles from "./seo.module.css";

interface SeoLayoutProps {
  children: ReactNode;
  metadata: Metadata;
  jsonLd?: object;
}

function getTitleString(title: Metadata["title"]): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object" && "default" in title) return title.default;
  return "Numination";
}

function getDescriptionString(description: Metadata["description"]): string {
  if (typeof description === "string") return description;
  return "";
}

export default function SeoLayout({ children, metadata, jsonLd }: SeoLayoutProps) {
  const title = getTitleString(metadata.title);
  const description = getDescriptionString(metadata.description);

  return (
    <html lang="es">
      <head>
        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        )}
      </head>
      <body className={styles.pageWrapper}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link className={styles.brand} href={urls.landing} aria-label="Numination">
              <Image
                className={styles.logo}
                src={numinationLogo}
                alt="Numination"
                width={1254}
                height={1254}
                sizes="28px"
                priority
              />
              <span className={styles.brandName}>Numination</span>
            </Link>
            <nav className={styles.nav} aria-label="Navegación principal">
              <Link className={styles.navLink} href={urls.chat}>
                Funciones
              </Link>
              <Link className={styles.navLink} href={urls.chatCoder}>
                Planes
              </Link>
              <Link className={styles.navLink} href={urls.docs}>
                Preguntas
              </Link>
              <Link className={styles.navLink} href={urls.downloads}>
                Docs
              </Link>
            </nav>
            <Link
              className={styles.cta}
              href={`${urls.chat}/auth/register`}
            >
              Entrar
            </Link>
          </div>
        </header>

        <main className={styles.main}>
          {children}
        </main>

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <Image
                src={numinationLogo}
                alt="Numination"
                className={styles.footerLogo}
                width={1254}
                height={1254}
                sizes="28px"
              />
              <p className={styles.footerTagline}>La IA para quienes resuelven problemas.</p>
            </div>

            <nav className={styles.footerNav} aria-label="Enlaces del pie de página">
              <div className={styles.footerSection}>
                <h3 className={styles.footerSectionTitle}>Producto</h3>
                <ul className={styles.footerList}>
                  <li><Link href={urls.chat} className={styles.footerLink}>Chat con IA</Link></li>
                  <li><Link href={urls.chatCoder} className={styles.footerLink}>Coder</Link></li>
                  <li><Link href={urls.downloads} className={styles.footerLink}>Descargas</Link></li>
                  <li><Link href={urls.docs} className={styles.footerLink}>Documentación</Link></li>
                </ul>
              </div>

              <div className={styles.footerSection}>
                <h3 className={styles.footerSectionTitle}>Legal</h3>
                <ul className={styles.footerList}>
                  <li><Link href={`${urls.landing}/legal/privacy`} className={styles.footerLink}>Privacidad</Link></li>
                  <li><Link href={`${urls.landing}/legal/terms`} className={styles.footerLink}>Términos</Link></li>
                </ul>
              </div>

              <div className={styles.footerSection}>
                <h3 className={styles.footerSectionTitle}>Estado</h3>
                <ul className={styles.footerList}>
                  <li><Link href={urls.status} className={styles.footerLink}>Estado del servicio</Link></li>
                </ul>
              </div>

              <div className={styles.footerSection}>
                <h3 className={styles.footerSectionTitle}>Recursos SEO</h3>
                <ul className={styles.footerList} id="seo-resources-list">
                  {/* Se llena dinámicamente desde el cliente si se desea */}
                </ul>
              </div>
            </nav>

            <div className={styles.copyright}>
              © 2026 Numination AI.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}