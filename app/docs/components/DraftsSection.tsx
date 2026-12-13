"use client";

import Link from "next/link";
import { useState } from "react";
import type { DocEntry } from "../lib/docs";
import styles from "../docs.module.css";

interface DraftsSectionProps {
  drafts: ReadonlyArray<DocEntry>;
}

export default function DraftsSection({ drafts }: DraftsSectionProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className={styles.drafts}>
      <button
        className={styles.draftsToggle}
        type="button"
        aria-expanded={open}
        aria-controls="docs-drafts-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <span className={styles.draftsTitle}>
          Borradores <span>({drafts.length})</span>
        </span>
        <svg
          className={styles.draftsChevron}
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 5 7 7-7 7" />
        </svg>
      </button>

      <div
        id="docs-drafts-panel"
        className={styles.draftsPanel}
        hidden={!open}
      >
        {drafts.map((draft) => (
          <Link
            key={draft.slug}
            className={styles.draftItem}
            href={`/docs/${draft.slug}`}
          >
            <span className={styles.draftInfo}>
              <span className={styles.draftTitle}>{draft.title}</span>
              <span className={styles.draftMeta}>{draft.categoryLabel}</span>
            </span>
            <span className={styles.draftCta}>
              Abrir borrador <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
