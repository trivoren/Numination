import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { urls } from "@/app/shared/lib/urls";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Blog de Numination",
  description: "Artículos, tutoriales y novedades sobre IA, programación y productividad.",
  alternates: { canonical: `${urls.landing}/blog` },
  openGraph: {
    title: "Blog de Numination",
    description: "Artículos, tutoriales y novedades sobre IA, programación y productividad.",
    type: "website",
    locale: "es_ES",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Blog Numination" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog de Numination",
    description: "Artículos, tutoriales y novedades sobre IA, programación y productividad.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
};

export default function BlogIndex() {
  // Por ahora el blog no tiene artículos, mostramos 404 o página "próximamente"
  // Aquí podrías listar artículos cuando existan
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#131c18',
      color: '#eef3f0',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '2rem',
      textAlign: 'center'
    }}>
      <div style={{ maxWidth: '400px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#b8e0c8' }}>
          📝 Blog de Numination
        </h1>
        <p style={{ fontSize: '1.125rem', color: '#a9b8b0', marginBottom: '2rem' }}>
          El blog está en construcción. Pronto publicaremos artículos, tutoriales y novedades.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href={urls.landing}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#b8e0c8',
              color: '#131c18',
              borderRadius: '0.625rem',
              textDecoration: 'none',
              fontWeight: 600
            }}
          >
            Volver a la landing
          </Link>
          <Link
            href={urls.docs}
            style={{
              padding: '0.75rem 1.5rem',
              border: '1px solid #2a3832',
              color: '#b8e0c8',
              borderRadius: '0.625rem',
              textDecoration: 'none',
              fontWeight: 600
            }}
          >
            Ver documentación
          </Link>
        </div>
      </div>
    </div>
  );
}