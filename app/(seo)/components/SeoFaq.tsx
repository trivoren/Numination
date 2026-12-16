import type { ReactNode } from "react";
import styles from "./SeoFaq.module.css";

interface FaqItem {
  question: string;
  answer: string;
}

interface SeoFaqProps {
  items: FaqItem[];
  className?: string;
}

export function SeoFaq({ items, className }: SeoFaqProps) {
  return (
    <section className={`${styles.faq} ${className || ""}`} aria-labelledby="faq-heading">
      <div className={styles.faqInner}>
        <h2 id="faq-heading" className={styles.faqTitle}>
          Preguntas frecuentes
        </h2>
        <dl className={styles.faqList}>
          {items.map((item, index) => (
            <div key={index} className={styles.faqItem}>
              <dt className={styles.faqQuestion}>
                {item.question}
              </dt>
              <dd className={styles.faqAnswer}>
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function generateFaqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}