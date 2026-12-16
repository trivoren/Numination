import Link from "next/link";
import { urls } from "@/app/shared/lib/urls";
import styles from "./seo.module.css";

interface SeoCtaProps {
  title?: string;
  description?: string;
  buttonText?: string;
  href?: string;
  className?: string;
}

export function SeoCta({
  title = "¿Listo para empezar?",
  description = "Crea tu cuenta y recibe 2.000 créditos para usar Numination gratis.",
  buttonText = "Empezar gratis",
  href = `${urls.chat}/auth/register`,
  className,
}: SeoCtaProps) {
  return (
    <section className={`${styles.ctaSection} ${className || ""}`} aria-labelledby="cta-title">
      <div className={styles.ctaInner}>
        <div className={styles.ctaContent}>
          <h2 id="cta-title" className={styles.ctaTitle}>
            {title}
          </h2>
          <p className={styles.ctaDescription}>
            {description}
          </p>
        </div>
        <Link href={href} className={styles.ctaButton}>
          {buttonText}
        </Link>
      </div>
    </section>
  );
}