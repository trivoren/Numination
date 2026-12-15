import type { ReactNode } from "react";
import styles from "../auth.module.css";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.card}>{children}</div>
    </main>
  );
}

export function AuthCard({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
