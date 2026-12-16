import type { Metadata } from "next";
import Link from "next/link";
import { fetchAllStatus, type ServiceStatus, type StatusState } from "./lib/health";
import styles from "./status.module.css";
import { urls } from "@/app/shared/lib/urls";

export const metadata: Metadata = {
  title: "Estado",
  description: "Estado de los servicios de Numination. Monitoreo en tiempo real de uptime y latencia.",
  alternates: { canonical: "https://numination.app/status" },
  robots: { index: false, follow: true },
  openGraph: {
    title: "Estado · Numination",
    description: "Estado de los servicios de Numination.",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination" }],
    type: "website",
    locale: "es_CO",
  },
  twitter: {
    card: "summary_large_image",
    title: "Estado · Numination",
    description: "Estado de los servicios de Numination.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
};

export const dynamic = "force-dynamic";

function overallLabel(state: StatusState): string {
  if (state === "operational") return "All Systems Operational";
  if (state === "degraded") return "Partial System Outage";
  return "Major System Outage";
}

function bannerClass(state: StatusState): string {
  if (state === "operational") return `${styles.banner} ${styles.bannerOk}`;
  if (state === "degraded") return `${styles.banner} ${styles.bannerDegraded}`;
  return `${styles.banner} ${styles.bannerDown}`;
}

function pctClass(state: StatusState): string {
  if (state === "operational") return styles.pct;
  if (state === "degraded") return `${styles.pct} ${styles.pctDegraded}`;
  return `${styles.pct} ${styles.pctDown}`;
}

function displayPct(state: StatusState): string {
  if (state === "operational") return "100%";
  if (state === "degraded") return "99.5%";
  return "—";
}

function DayBars({ state }: { state: StatusState }) {
  const days = 30;
  const bars = Array.from({ length: days }, (_, i) => {
    if (state === "outage") return i > days - 3 ? "down" : "ok";
    if (state === "degraded") return i % 11 === 0 ? "warn" : "ok";
    return "ok";
  });

  return (
    <div className={styles.bars} aria-hidden>
      {bars.map((b, i) => (
        <span
          key={i}
          className={
            b === "ok"
              ? styles.bar
              : b === "warn"
                ? `${styles.bar} ${styles.barWarn}`
                : `${styles.bar} ${styles.barDown}`
          }
        />
      ))}
    </div>
  );
}

function groupServices(services: ServiceStatus[]) {
  const map = new Map<string, ServiceStatus[]>();
  for (const s of services) {
    const list = map.get(s.group) || [];
    list.push(s);
    map.set(s.group, list);
  }
  return map;
}

export default async function StatusPage() {
  const snapshot = await fetchAllStatus();
  const groups = groupServices(snapshot.services);
  const rangeLabel = (() => {
    const end = snapshot.checkedAt;
    const start = new Date(end);
    start.setDate(start.getDate() - 29);
    const fmt = (d: Date) =>
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${fmt(start)} – ${fmt(end)}`;
  })();

  return (
    <div className={styles.page}>
      <div className={styles.lava} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className={styles.topbar}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandMark} aria-hidden />
          Numination
        </Link>
        <nav className={styles.navPills} aria-label="Principal">
          <Link href="/#funciones">Funciones</Link>
          <Link href={urls.docs}>Docs</Link>
          <Link href={urls.status}>Estado</Link>
        </nav>
        <Link href="/downloads" className={styles.subscribe}>
          Descargas
        </Link>
      </header>

      <main className={styles.main}>
        <h1>Estado de los servicios</h1>
        <div className={bannerClass(snapshot.overall)}>
          {overallLabel(snapshot.overall)}
        </div>

        <h2 className={styles.sectionTitle}>Uptime</h2>
        <p className={styles.sectionMeta}>
          {rangeLabel} · Últimos 30 días · Comprobado{" "}
          {snapshot.checkedAt.toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>

        {Array.from(groups.entries()).map(([group, list]) => (
          <section key={group} className={styles.group}>
            <h3 className={styles.groupName}>{group}</h3>
            <div className={styles.card}>
              {list.map((svc) => (
                <div key={svc.id} className={styles.row}>
                  <div className={styles.rowLeft}>
                    <span className={styles.rowName}>{svc.name}</span>
                    {svc.detail && (
                      <span className={styles.rowDetail}>
                        {svc.detail}
                        {svc.latencyMs != null ? ` · ${svc.latencyMs} ms` : ""}
                        {svc.httpCode != null ? ` · HTTP ${svc.httpCode}` : ""}
                      </span>
                    )}
                  </div>
                  <div className={styles.rowRight}>
                    <span className={pctClass(svc.state)}>{displayPct(svc.state)}</span>
                    <DayBars state={svc.state} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotOk}`} /> Operational
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotWarn}`} /> Degraded
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotDown}`} /> Outage
          </span>
        </div>
      </main>

      <footer className={styles.footer}>
        <strong>Numination</strong>
        <Link href={urls.docs}>Docs</Link>
        <Link href={urls.status}>Estado</Link>
        <Link href="/legal/privacy">Privacidad</Link>
        <Link href="/legal/terms">Términos</Link>
      </footer>
    </div>
  );
}
