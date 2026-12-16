import Image from "next/image";
import Link from "next/link";
import numinationLogo from "../../assets/numination.webp";
import styles from "./StatusTopbar.module.css";
import { urls } from "@/app/shared/lib/urls";

type StatusTopbarProps = {
  active?: "status";
};

export default function StatusTopbar({ active }: StatusTopbarProps) {
  const statusActive = active === "status";

  return (
    <header className={styles.topbar}>
      <div className={styles.brand}>
        <Image
          className={styles.brandLogo}
          src={numinationLogo}
          alt="Logo de Numination"
          width={1254}
          height={1254}
          sizes="28px"
          priority
        />
        <span className={styles.brandName}>Numination</span>
        <span className={styles.brandTag}>STATUS</span>
      </div>

      <nav className={styles.nav} aria-label="Navegación de estado">
        <Link
          href={urls.status}
          className={`${styles.navLink} ${statusActive ? styles.navLinkActive : ""}`}
          aria-current={statusActive ? "page" : undefined}
        >
          Estado del servicio
        </Link>
        <span className={styles.navLinkMuted}>Historial</span>
      </nav>

      <details className={styles.mobileMenu}>
        <summary className={styles.menuButton} aria-label="Abrir menú de navegación">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </summary>
        <nav className={styles.menuPanel} aria-label="Navegación de estado móvil">
          <Link
            href={urls.status}
            className={`${styles.menuItem} ${statusActive ? styles.menuItemActive : ""}`}
            aria-current={statusActive ? "page" : undefined}
          >
            Estado del servicio
          </Link>
          <span className={styles.menuItemMuted}>Historial</span>
        </nav>
      </details>
    </header>
  );
}
