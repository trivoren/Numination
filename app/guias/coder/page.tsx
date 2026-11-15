import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Guía de uso de Coder IA de Numination";
const PAGE_DESCRIPTION =
  "Aprende a usar Coder IA, el IDE web integrado de Numination con terminal, file tree y autocompletado inteligente. Guía paso a paso para programar en un solo entorno.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/coder",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/coder",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Guía de uso Coder IA Numination",
      },
    ],
    locale: "es_CO",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default function GuiaCoderPage() {
  return (
    <main className="relative">
      <section className="max-w-3xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué es Coder IA?</h2>
          <p className="text-gray-400 mb-4">
            Coder IA es el IDE web integrado de Numination. Reúne editor de
            código, file tree, terminal y autocompletado inteligente en un solo
            entorno. Está diseñado para que puedas escribir, depurar y entender
            software sin salir del workspace.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">1. Crear un proyecto</h2>
          <p className="text-gray-400 mb-4">
            Cada trabajo en Coder se organiza en proyectos. Un proyecto agrupa
            archivos, historial y conversaciones relacionadas.
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>Accede a Coder desde la barra de navegación.</li>
            <li>Crea un proyecto nuevo con nombre y descripción.</li>
            <li>Añade archivos o sube los existentes desde tu equipo.</li>
            <li>Empieza a editar en el editor integrado.</li>
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">2. Usar el editor y la terminal</h2>
          <p className="text-gray-400 mb-4">
            El editor admite múltiples lenguajes de programación con
            resaltado de sintaxis. La terminal integrada permite ejecutar
            comandos sin salir del navegador.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Extensiones admitidas: js, ts, tsx, jsx, py, go, rs, java, html, css, json, md y más.</li>
            <li>La terminal ejecuta comandos directamente en el entorno del proyecto.</li>
            <li>El file tree muestra la estructura de archivos y carpetas.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">3. Autocompletado inteligente</h2>
          <p className="text-gray-400 mb-4">
            Coder IA entiende el contexto del proyecto y sugiere completado de
            código basado en los archivos abiertos y el historial de la
            conversación del chat vinculado.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">4. Conexión con el chat de IA</h2>
          <p className="text-gray-400 mb-4">
            Puedes vincular una conversación del chat de Numination a un
            proyecto de Coder. Así el contexto del código y el contexto de la
            conversación comparten el mismo workspace.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Accede a Coder desde el menú principal o abre el chat para hacer
            una primera consulta sobre código.
          </p>
          <Link
            href="/coder"
            className="inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition-colors"
          >
            Abrir Coder IA
          </Link>
        </section>
      </section>
    </main>
  );
}
