import type { StatusState } from "../lib/health";
import styles from "../status.module.css";

export type BadgeState = StatusState | "loading";

const BADGE_LABELS: Record<BadgeState, string> = {
  operational: "Operativo",
  degraded: "Degradado",
  unavailable: "No disponible",
  loading: "Actualizando…",
};

export default function StatusBadge({ state }: { state: BadgeState }) {
  return (
    <span
      className={`${styles.badge} ${styles[`badge--${state}`]}`}
      aria-live="polite"
    >
      <span className={styles.badge__dot} aria-hidden="true" />
      {BADGE_LABELS[state]}
    </span>
  );
}