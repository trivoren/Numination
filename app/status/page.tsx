"use client";

import { useCallback, useEffect, useState } from "react";
import "./status.css";

type Health = {
  ok: boolean;
  status: string;
  timestamp: string | null;
  checkedAt: string;
  httpStatus?: number;
};

export default function StatusPage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/status/health", { cache: "no-store" });
      setHealth(await response.json());
    } catch {
      setHealth({
        ok: false,
        status: "unreachable",
        timestamp: null,
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <main className="status-page">
      <header className="status-topbar">
        <a href="/" className="status-brand">Numination</a>
        <span>Estado del servicio</span>
      </header>

      <section className="status-main">
        <p className="status-eyebrow">INFRAESTRUCTURA</p>
        <h1>Estado de Numination</h1>
        <p className="status-description">
          Disponibilidad del endpoint de salud de Supabase.
        </p>

        <article className="status-card">
          <div className="status-row">
            <strong>Supabase Edge Function</strong>
            <span className={
              health?.ok ? "status-online" : "status-offline"
            }>
              {loading ? "Consultando" : health?.ok ? "Operativo" : "Sin respuesta"}
            </span>
          </div>

          <div className="status-separator" />

          <div className="status-row">
            <span>Endpoint</span>
            <strong>/health</strong>
          </div>

          <div className="status-row">
            <span>Última consulta</span>
            <strong>
              {health?.checkedAt
                ? new Date(health.checkedAt).toLocaleTimeString("es-CO")
                : "—"}
            </strong>
          </div>

          <button onClick={() => void refresh()} disabled={loading}>
            {loading ? "Consultando..." : "Actualizar estado"}
          </button>
        </article>

        <p className="status-note">
          Este monitor comprueba el endpoint de salud del backend.
          No representa una auditoría de todos los servicios.
        </p>
      </section>
    </main>
  );
}
