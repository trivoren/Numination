"use client";

import { useEffect, useRef, useState } from "react";
import styles from "../docs.module.css";
import {
  applyDocsFilter,
  ensureFilterState,
  setQueryFilter,
} from "./docs-filter";

interface SearchFieldProps {
  mode?: "filter" | "navigate";
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  id?: string;
  className?: string;
}

export default function SearchField({
  mode = "filter",
  defaultValue = "",
  placeholder = "Buscar en la documentación",
  label,
  id,
  className,
}: SearchFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode !== "filter") {
      return;
    }
    const initial = ensureFilterState();
    setValue(initial.query);
    applyDocsFilter();
  }, [mode]);

  const clear = () => {
    setValue("");
    setQueryFilter("");
    inputRef.current?.focus();
  };

  const field = (
    <>
      <span className={styles.searchIcon} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        >
          <circle cx="10.8" cy="10.8" r="6.4" />
          <path d="m15.6 15.6 4.1 4.1" />
        </svg>
      </span>
      {label ? (
        <label className={styles.visuallyHidden} htmlFor={id}>
          {label}
        </label>
      ) : null}
      <input
        ref={inputRef}
        className={styles.searchInput}
        type="search"
        id={id}
        value={mode === "filter" ? value : undefined}
        defaultValue={mode === "navigate" ? defaultValue : undefined}
        name={mode === "navigate" ? "q" : undefined}
        placeholder={placeholder}
        aria-label={label ? undefined : placeholder}
        aria-controls={mode === "filter" ? "docs-grid" : undefined}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        onChange={
          mode === "filter"
            ? (event) => {
                const next = event.target.value;
                setValue(next);
                setQueryFilter(next);
              }
            : undefined
        }
      />
      {mode === "filter" && value.length > 0 ? (
        <button
          className={styles.searchClear}
          type="button"
          onClick={clear}
          aria-label="Limpiar búsqueda"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="m7 7 10 10M17 7 7 17" />
          </svg>
        </button>
      ) : null}
    </>
  );

  if (mode === "navigate") {
    return (
      <form
        className={`${styles.search} ${className ?? ""}`.trim()}
        action="/docs"
        method="get"
        role="search"
      >
        {field}
      </form>
    );
  }

  return (
    <div className={`${styles.search} ${className ?? ""}`.trim()} role="search">
      {field}
    </div>
  );
}
