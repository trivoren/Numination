import type { Metadata } from "next";
import StatusDashboard from "./StatusDashboard";
import "./status.css";

export const metadata: Metadata = {
  title: "Estado — Numination",
  description: "Disponibilidad del backend de Numination.",
};

export default function StatusPage() {
  return <StatusDashboard />;
}