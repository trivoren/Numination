import { urls } from "../lib/urls";
import styles from "./SiteFooter.module.css";

export default function SiteFooter({
  followColorScheme = false,
}: {
  followColorScheme?: boolean;
}) {
  return (
    <footer
      className={`${styles.footer} ${followColorScheme ? styles.adaptive : ""}`}
    >
      <div className={styles.inner}>
        <p className={styles.copy}>
          © Numination. Todos los derechos reservados.
        </p>
        <nav className={styles.links} aria-label="Enlaces legales y de soporte">
          <a href={`${urls.landing}/legal/terms`}>Términos</a>
          <a href={`${urls.landing}/legal/privacy`}>Privacidad</a>
          <a href="mailto:soporte@numination.app">Soporte</a>
        </nav>
      </div>
    </footer>
  );
}
