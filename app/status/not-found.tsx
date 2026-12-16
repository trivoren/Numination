import type { Metadata } from "next";
import Link from "next/link";
import styles from "./status.module.css";
import { urls } from "@/app/shared/lib/urls";

export const metadata: Metadata = {
  title: "No encontrado · Estado",
};

export default function StatusNotFound() {
  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link href={urls.status} className={styles.brand}>
          <span className={styles.brandMark} aria-hidden />
          Numination Status
        </Link>
        <Link href={urls.landing} className={styles.subscribe}>
          Inicio
        </Link>
      </header>

      <main className={styles.main}>
        <div className={`${styles.banner} ${styles.bannerDown}`}>
          Página no encontrada
        </div>
        <h2 className={styles.sectionTitle}>404</h2>
        <p className={styles.sectionMeta}>
          Esta ruta de estado no existe.
        </p>
        <p>
          <Link href={urls.status} style={{ color: "#3d8b40", fontWeight: 600 }}>
            Volver al estado de servicios →
          </Link>
        </p>
      </main>

      <footer className={styles.footer}>
        <Link href={urls.landing}>Numination</Link>
        <Link href={urls.docs}>Docs</Link>
        <Link href={urls.status}>Status</Link>
      </footer>
    </div>
  );
}
