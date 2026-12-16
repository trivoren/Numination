"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CategorySummary } from "../lib/docs";
import styles from "../docs.module.css";
import {
  applyDocsFilter,
  ensureFilterState,
  setCategoryFilter,
} from "./docs-filter";
import { urls } from "@/app/shared/lib/urls";

interface CategorySidebarProps {
  categories: ReadonlyArray<CategorySummary>;
  total: number;
  mode?: "filter" | "nav";
  activeCategory?: string;
}

export default function CategorySidebar({
  categories,
  total,
  mode = "filter",
  activeCategory,
}: CategorySidebarProps) {
  const [selected, setSelected] = useState<string | null>(
    mode === "nav" ? (activeCategory ?? null) : null,
  );

  useEffect(() => {
    if (mode !== "filter") {
      return;
    }

    const initial = ensureFilterState();
    const validCategory =
      initial.category &&
      categories.some((category) => category.id === initial.category)
        ? initial.category
        : null;

    setSelected(validCategory);
    applyDocsFilter();
  }, [categories, mode]);

  const choose = (category: string | null) => {
    setSelected(category);
    setCategoryFilter(category);
  };

  const className = (active: boolean) =>
    `${styles.categoryItem} ${active ? styles.categoryItemActive : ""}`.trim();

  return (
    <nav className={styles.sidebarNav} aria-label="Categorías de documentación">
      {mode === "filter" ? (
        <button
          className={className(selected === null)}
          type="button"
          aria-pressed={selected === null}
          onClick={() => choose(null)}
        >
          <span>Todas</span>
          <span className={styles.categoryCount}>{total}</span>
        </button>
      ) : (
        <Link className={className(selected === null)} href={urls.docs}>
          <span>Todas</span>
          <span className={styles.categoryCount}>{total}</span>
        </Link>
      )}

      {categories.map((category) => {
        const active = selected === category.id;
        const content = (
          <>
            <span>{category.label}</span>
            <span className={styles.categoryCount}>{category.count}</span>
          </>
        );

        return mode === "filter" ? (
          <button
            key={category.id}
            className={className(active)}
            type="button"
            aria-pressed={active}
            onClick={() => choose(category.id)}
          >
            {content}
          </button>
        ) : (
          <Link
            key={category.id}
            className={className(active)}
            href={`${urls.docs}?categoria=${category.id}`}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
