import type { ReactNode, ElementType } from "react";
import styles from "./SeoSection.module.css";

interface SeoSectionProps {
  id?: string;
  heading: string;
  level?: 2 | 3;
  children: ReactNode;
  className?: string;
}

function getHeadingTag(level: 2 | 3): ElementType {
  return level === 2 ? "h2" : "h3";
}

export function SeoSection({ id, heading, level = 2, children, className }: SeoSectionProps) {
  const HeadingTag = getHeadingTag(level);
  return (
    <section id={id} className={`${styles.section} ${className || ""}`} aria-labelledby={id ? `${id}-heading` : undefined}>
      <div className={styles.sectionInner}>
        <HeadingTag id={`${id}-heading`} className={styles.heading}>
          {heading}
        </HeadingTag>
        <div className={styles.content}>
          {children}
        </div>
      </div>
    </section>
  );
}

export function SeoParagraph({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={`${styles.paragraph} ${className || ""}`}>
      {children}
    </p>
  );
}

export function SeoStepList({ steps }: { steps: string[] }) {
  return (
    <ol className={styles.stepList}>
      {steps.map((step, index) => (
        <li key={index} className={styles.stepItem}>
          <span className={styles.stepNumber}>{index + 1}</span>
          <span className={styles.stepText}>{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function SeoBulletList({ items }: { items: string[] }) {
  return (
    <ul className={styles.bulletList}>
      {items.map((item, index) => (
        <li key={index} className={styles.bulletItem}>{item}</li>
      ))}
    </ul>
  );
}

export function SeoCodeBlock({ code, language = "text" }: { code: string; language?: string }) {
  return (
    <pre className={styles.codeBlock}>
      <code className={`language-${language}`}>{code}</code>
    </pre>
  );
}