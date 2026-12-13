"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import styles from "../status.module.css";

export default function RefreshButton({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const busy = pending || disabled;

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      disabled={busy}
      aria-busy={pending}
    >
      <span
        className={`${styles.buttonIcon}${
          pending ? ` ${styles.buttonIconSpinning}` : ""
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          <path d="M23 4v6h-6" />
        </svg>
      </span>
      Actualizar estado
    </button>
  );
}