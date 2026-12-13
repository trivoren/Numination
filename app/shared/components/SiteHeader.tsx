import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import numinationLogo from "../../assets/numination.webp";
import MobileSearchToggle from "./MobileSearchToggle";
import styles from "./SiteHeader.module.css";

interface SiteHeaderProps {
  search?: ReactNode;
  sectionLabel?: string;
  sectionHref?: string;
  homeHref?: string;
}

export default function SiteHeader({
  search,
  sectionLabel = "Documentación técnica",
  sectionHref = "/docs",
  homeHref = "/",
}: SiteHeaderProps) {
  return (
    <header className={styles.topbar}>
      <div className={styles.topbarInner}>
        <Link className={styles.brand} href={homeHref} aria-label="Numination">
          <Image
            className={styles.brandLogo}
            src={numinationLogo}
            alt="Numination"
            width={1254}
            height={1254}
            sizes="28px"
            priority
          />
          <span className={styles.brandName}>Numination</span>
        </Link>

        <Link className={styles.docsButton} href={sectionHref}>
          {sectionLabel}
        </Link>

        <div className={styles.topbarActions}>
          {search ? <MobileSearchToggle>{search}</MobileSearchToggle> : null}
          <Link
            className={styles.userButton}
            href="/auth/login"
            aria-label="Cuenta de usuario"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="3.4" />
              <path d="M5 20c.6-3.5 3.2-5.6 7-5.6s6.4 2.1 7 5.6" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
