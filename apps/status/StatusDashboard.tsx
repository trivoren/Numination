"use client";

import { useCallback, useEffect, useState } from "react";

type Health = {
  ok: boolean;
  component: string;
  status: string;
  timestamp: string | null;
  checkedAt: string;
  httpStatus?: number;
  error?: string;
};

export default function StatusDashboard() {
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/status/health", {
        cache: "no-store",
      });

      const data = await response.json();
      setHealth(data);
    } catch {
      setHealth({
        ok: false,
        component: "Supabase Edge Function",
        status: "unreachable",
        timestamp: null,
        checkedAt: new Date().toISOString(),
        error: "No se pudo consultar el estado.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const checkedAt = health?.checkedAt
    ? new Date(health.checkedAt).toLocaleTimeString("es-CO")
    : "Todavía sin consultar";

  return (
    <main className="status-shell">
      <header className="status-header">
        <a href="/" className="status-brand">Numination</a>
        <span>Estado del servicio</span>
      </header>

      <section className="status-content">
        <p className="status-eyebrow">INFRAESTRUCTURA</p>
        <h1>Estado de Numination</h1>
        <p className="status-description">
          Monitor de disponibilidad del endpoint de salud del backend.
        </p>

        <article className="status-card">
          <div className="status-card-heading">
            <div>
              <strong>{health?.component || "Supabase Edge Function"}</strong>
              <p>Endpoint /health</p>
            </div>

            <span
              className={`status-indicator ${
                health?.ok ? "is-online" : health ? "is-offline" : ""
              }`}
            >
              {loading
                ? "Consultando"
                : health?.ok
                  ? "Operativo"
                  : "Sin respuesta"}
            </span>
          </div>

          <div className="status-divider" />

          <div className="status-metadata">
            <span>Última consulta</span>
            <strong>{checkedAt}</strong>
          </div>

          {health?.httpStatus && (
            <div className="status-metadata">
              <span>HTTP</span>
              <strong>{health.httpStatus}</strong>
            </div>
          )}

          {health?.error && (
            <p className="status-error">{health.error}</p>
          )}

          <button
            className="status-refresh"
            onClick={() => void refresh()}
            disabled={loading}
          >
            {loading ? "Consultando..." : "Actualizar estado"}
          </button>
        </article>

        <p className="status-note">
          Este monitor verifica el endpoint de salud de Supabase.
          No representa una auditoría de todos los servicios de Numination.
        </p>
      </section>
    </main>
  );
}