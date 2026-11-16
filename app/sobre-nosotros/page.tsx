import type { Metadata } from "next";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Sobre Numination AI";
const PAGE_DESCRIPTION =
  "Información sobre Numination AI: empresa de software de inteligencia artificial, workspace de desarrollo, equipo, aclaración de marca y datos verificables.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/sobre-nosotros"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/sobre-nosotros"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Sobre Numination AI",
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

export default function SobreNosotrosPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué es Numination AI?</h2>
          <p className="text-gray-400 mb-4">
            Numination AI es una empresa de software de inteligencia artificial y
            workspace de desarrollo. Reúne en un solo entorno el chat con IA
            (modelo Numi-OT.01), un IDE web integrado (Coder IA) y un sistema de
            créditos para usar ambas herramientas.
          </p>
          <p className="text-gray-400 mb-4">
            Está diseñada para programadores, desarrolladores, estudiantes y
            profesores que buscan un workspace todo en uno para construir,
            depurar y entender software.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Aclaración de marca</h2>
          <p className="text-gray-400 mb-4">
            Numination AI es una empresa de software de inteligencia artificial.
            No es un campamento educativo y no tiene relación con la
            Universidad de California (UCR).
          </p>
          <p className="text-gray-400 mb-4">
            Eslogan oficial: La IA que habla el idioma de tu educación.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Producto</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Chat IA: conversaciones con Numi-OT.01, historial y memoria de proyecto</li>
            <li>Coder IA: IDE web con terminal, file tree y autocompletado inteligente</li>
            <li>Contexto de proyecto: archivos, terminal y conversación en un solo workspace</li>
            <li>Sistema de créditos: plan gratuito con recargas opcionales según uso</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Plataformas</h2>
          <p className="text-gray-400 mb-4">
            Numination es una plataforma web accesible desde navegadores en
            escritorio y dispositivos móviles, incluyendo Android, sin
            requerir instalación de aplicación nativa.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Contacto</h2>
          <p className="text-gray-400 mb-4">
            Los canales de contacto público están publicados en el sitio web
            oficial y en la página de prensa.
          </p>
          <p className="text-gray-400 mb-4">
            Para consultas de prensa, visita la página de prensa de Numination.
          </p>
        </section>
      </section>
    </main>
  );
}
