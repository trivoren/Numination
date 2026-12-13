"use client";

import { useEffect, useState, type ReactNode } from "react";
import styles from "./SiteHeader.module.css";

export default function MobileSearchToggle({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <div className={styles.searchDisclosure} data-open={open ? "true" : "false"}>
      <button
        className={styles.searchToggle}
        type="button"
        aria-expanded={open}
        aria-controls="site-search-panel"
        aria-label={open ? "Cerrar búsqueda" : "Buscar en la documentación"}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          >
            <circle cx="10.8" cy="10.8" r="6.4" />
            <path d="m15.6 15.6 4.1 4.1" />
          </svg>
        )}
      </button>
      <div id="site-search-panel" className={styles.searchPanel}>
        {children}
      </div>
    </div>
  );
}
