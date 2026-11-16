import type { Metadata } from "next";
import Link from "next/link";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Novedades y cambios de Numination";
const PAGE_DESCRIPTION =
  "Historial de cambios, mejoras y nuevas funciones de Numination AI con fecha de publicación. Consulta qué se ha añadido o corregido en cada versión.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/novedades"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/novedades"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Novedades Numination",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

const novedades = [
  {
    fecha: "15 de noviembre de 2026",
    version: "3.3.0",
    titulo: "SEO y GEO: dominio canónico, archivos de identidad y auditoría",
    cambios: [
      "Dominio canónico fijado a https://numination.app",
      "Redirecciones 308 de subdominios (chat, coder, docs, status) a rutas de numination.app",
      "Eliminados enlaces a GitHub de páginas públicas",
      "Añadido script de auditoría SEO (npm run seo:audit)",
      "Creados archivos de identidad: llms.txt, llms-full.txt, brand.txt, ai.txt, humans.txt",
    ],
  },
  {
    fecha: "14 de noviembre de 2026",
    version: "3.2.0",
    titulo: "Corrección de emergencia: chat, Supabase y panel de herramientas",
    cambios: [
      "Barra lateral del chat con timeout de 10 segundos y estado de error claro",
      "Panel de herramientas oculto por defecto, abre solo con el botón +",
      "Pruebas de IA (ai-orchestrator, coder-files, rate-limiter) corregidas",
      "Build y despliegue en producción verificados",
    ],
  },
  {
    fecha: "14 de noviembre de 2026",
    version: "3.1.0",
    titulo: "Conectores, editor de imagen y panel de herramientas",
    cambios: [
      "Catálogo de conectores con búsqueda y filtros",
      "Visor de imagen con cambio de estilo y descarga",
      "Panel de herramientas y modo Chat/Coder",
      "SEO y GEO completo: metadatos, datos estructurados, archivos de identidad",
    ],
  },
];

export default function NovedadesPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        {novedades.map((n) => (
          <article key={n.fecha} className="mb-10 border-b border-gray-700 pb-6 last:border-0 last:mb-0">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-3">
              <div>
                <h2 className="text-xl font-semibold">{n.titulo}</h2>
                <p className="text-sm text-gray-400">
                  Versión {n.version} · {n.fecha}
                </p>
              </div>
            </div>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              {n.cambios.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </article>
        ))}

        <section className="mt-12 pt-8 border-t border-gray-700">
          <h2 className="text-xl font-semibold mb-6">Sobre este historial</h2>
          <p className="text-gray-400 max-w-2xl">
            Los cambios se registran a partir de los commits de la rama
            <code className="font-mono text-sm">main</code> y de decisiones
            confirmadas por el equipo de Numination. Esta página se actualiza
            con cada versión publicada.
          </p>
        </section>
      </section>
    </main>
  );
}
