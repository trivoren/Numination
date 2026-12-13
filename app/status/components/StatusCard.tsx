import Image from "next/image";
import supabaseLogo from "../../assets/supabase.webp";
import type { HealthResult } from "../lib/health";
import RefreshButton from "./RefreshButton";
import StatusBadge, { type BadgeState } from "./StatusBadge";
import styles from "../status.module.css";

const TIME_FORMAT = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

const MESSAGES: Record<"degraded" | "unavailable", string> = {
  degraded: "El servicio responde con lentitud.",
  unavailable: "No fue posible contactar el endpoint.",
};

export default function StatusCard({
  result,
  loading = false,
}: {
  result?: HealthResult;
  loading?: boolean;
}) {
  const ready = loading ? undefined : result;
  const state: BadgeState = ready ? ready.state : "loading";

  return (
    <section className={styles.card} aria-busy={ready === undefined}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitle}>
          <Image
            className={styles.cardLogo}
            src={supabaseLogo}
            alt="Logo de Supabase"
            width={436}
            height={449}
            sizes="20px"
            priority
          />
          <h2 className={styles.cardName}>Supabase Edge Function</h2>
        </div>
        <StatusBadge state={state} />
      </div>

      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt className={styles.rowLabel}>Endpoint</dt>
          <dd className={styles.rowValue}>
            {ready ? (
              <span className={styles.codeChip}>/health</span>
            ) : (
              <span className={`${styles.skeleton} ${styles.skeletonChip}`} />
            )}
          </dd>
        </div>
        <div className={styles.row}>
          <dt className={styles.rowLabel}>Última consulta</dt>
          <dd className={styles.rowValue}>
            {ready ? (
              <time className={styles.mono} dateTime={ready.checkedAt.toISOString()}>
                {TIME_FORMAT.format(ready.checkedAt)}
              </time>
            ) : (
              <span className={`${styles.skeleton} ${styles.skeletonTime}`} />
            )}
          </dd>
        </div>
        {ready?.state === "degraded" && (
          <div className={styles.row}>
            <dt className={styles.rowLabel}>Latencia</dt>
            <dd className={styles.rowValue}>
              <span className={styles.mono}>{ready.latencyMs ?? "—"} ms</span>
            </dd>
          </div>
        )}
        {ready?.state === "unavailable" && (
          <div className={styles.row}>
            <dt className={styles.rowLabel}>Código HTTP</dt>
            <dd className={styles.rowValue}>
              <span className={styles.mono}>{ready.httpCode ?? "—"}</span>
            </dd>
          </div>
        )}
      </dl>

      {ready !== undefined && ready.state !== "operational" && (
        <p className={`${styles.message} ${styles[`message--${ready.state}`]}`}>
          {MESSAGES[ready.state]}
        </p>
      )}

      <RefreshButton disabled={ready === undefined} />
    </section>
  );
}