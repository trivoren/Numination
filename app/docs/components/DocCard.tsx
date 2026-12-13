import Link from "next/link";
import type { DocEntry } from "../lib/docs";
import { formatDocDate } from "../lib/docs";
import styles from "../docs.module.css";

interface DocCardProps {
  doc: DocEntry;
  index: number;
}

export default function DocCard({ doc, index }: DocCardProps) {
  return (
    <Link
      className={styles.card}
      href={`/docs/${doc.slug}`}
      data-doc-card
      data-doc-category={doc.category}
      data-doc-search={`${doc.title} ${doc.categoryLabel}`}
      style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
    >
      <span className={styles.cardCategory}>{doc.categoryLabel}</span>
      <h2 className={styles.cardTitle}>{doc.title}</h2>
      {doc.description ? (
        <p className={styles.cardDescription}>{doc.description}</p>
      ) : null}
      <span className={styles.cardFooter}>
        {doc.date ? (
          <time className={styles.cardDate} dateTime={doc.date}>
            {formatDocDate(doc.date)}
          </time>
        ) : null}
        <span className={styles.cardCta}>
          Leer documentación <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
