import type { ReactNode } from "react";
import styles from "./SeoHero.module.css";

interface SeoHeroProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function SeoHero({ title, description, children }: SeoHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroInner}>
        <h1 id="hero-title" className={styles.title}>
          {title}
        </h1>
        <p className={styles.description}>
          {description}
        </p>
        {children && <div className={styles.extra}>{children}</div>}
      </div>
    </section>
  );
}