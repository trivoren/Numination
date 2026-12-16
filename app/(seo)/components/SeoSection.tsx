import type { ReactNode, ElementType } from "react";
import { CopyCodeButton } from "./CopyCodeButton";
import styles from "./seo.module.css";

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

export function SeoIntro({ children }: { children: ReactNode }) {
  return <p className={styles.intro}>{children}</p>;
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
    <div className={styles.codeBlockWrapper}>
      <CopyCodeButton code={code} />
      <pre className={styles.codeBlock}>
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
}

export function SeoPrerequisites({ title = "Antes de empezar", items }: { title?: string; items: string[] }) {
  return (
    <div className={styles.prerequisites}>
      <h3 className={styles.prerequisitesTitle}>{title}</h3>
      <ul className={styles.prerequisitesList}>
        {items.map((item, index) => (
          <li key={index} className={styles.prerequisitesItem}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function SeoExample({ title = "Ejemplo concreto", prompt }: { title?: string; prompt: string }) {
  return (
    <div className={styles.example}>
      <h3 className={styles.exampleTitle}>{title}</h3>
      <pre className={styles.examplePrompt}>{prompt}</pre>
    </div>
  );
}

interface MistakeItem {
  title: string;
  description: string;
}

export function SeoMistakes({ title = "Errores comunes y cómo evitarlos", mistakes }: { title?: string; mistakes: MistakeItem[] }) {
  return (
    <div className={styles.mistakes}>
      <h3 className={styles.mistakesTitle}>{title}</h3>
      {mistakes.map((mistake, index) => (
        <div key={index} className={styles.mistakeItem}>
          <h4 className={styles.mistakeTitle}>{mistake.title}</h4>
          <p className={styles.mistakeDescription}>{mistake.description}</p>
        </div>
      ))}
    </div>
  );
}

export function SeoNuminationHelp({ title = "Cómo ayuda Numination", text }: { title?: string; text: string }) {
  return (
    <div className={styles.numinationHelp}>
      <h3 className={styles.numinationHelpTitle}>{title}</h3>
      <p className={styles.numinationHelpText}>{text}</p>
    </div>
  );
}