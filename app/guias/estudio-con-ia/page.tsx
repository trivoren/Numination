import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Guía de estudio con IA para estudiantes";
const PAGE_DESCRIPTION =
  "Cómo los estudiantes pueden usar Numination para estudiar: explicar conceptos, escribir código, resolver dudas y gestionar créditos en un solo entorno.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/estudio-con-ia",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/estudio-con-ia",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Estudio con IA Numination",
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

export default function GuiaEstudioPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Cómo pueden usar Numination los estudiantes?</h2>
          <p className="text-gray-400 mb-4">
            Numination reúne chat de IA y entorno de programación en un solo
            lugar, para que los estudiantes puedan entender conceptos y
            aplicarlos en código sin cambiar de aplicación.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Explicar conceptos y dudas de cualquier materia.</li>
            <li>Escribir y depurar código en el mismo entorno.</li>
            <li>Guardar el historial de conversaciones para consultar después.</li>
            <li>Gestionar créditos desde el plan gratuito o con recargas opcionales.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Ejemplos de uso</h2>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Ejemplos de uso para estudiantes</caption>
            <thead className="bg-white/3">
              <tr>
                <th className="px-4 py-3 font-medium text-white">Situación</th>
                <th className="px-4 py-3 font-medium text-white">Qué hacer en Numination</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              <tr>
                <td className="px-4 py-4 text-gray-300">No entiendo un concepto</td>
                <td className="px-4 py-4 text-gray-300">Pregúntale al chat: «Explica qué es una función recursiva»</td>
              </tr>
              <tr>
                <td className="px-4 py-4 text-gray-300">Necesito escribir código</td>
                <td className="px-4 py-4 text-gray-300">Pide al chat un ejemplo y pégalo en el Coder para probarlo</td>
              </tr>
              <tr>
                <td className="px-4 py-4 text-gray-300">Tengo un error en mi tarea</td>
                <td className="px-4 py-4 text-gray-300">Copia el mensaje de error y pide al chat que te ayude a entenderlo</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Consumo de créditos</h2>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <thead className="bg-white/3">
              <tr>
                <th className="px-4 py-3 font-medium text-white">Acción</th>
                <th className="px-4 py-3 font-medium text-white">Créditos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              <tr>
                <td className="px-4 py-4 text-gray-300">Mensaje de texto en el chat</td>
                <td className="px-4 py-4 text-gray-300">15 créditos</td>
              </tr>
              <tr>
                <td className="px-4 py-4 text-gray-300">Generación de imagen</td>
                <td className="px-4 py-4 text-gray-300">35 créditos</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-500">
            El plan gratuito incluye una cuota base de créditos. Las recargas son
            opcionales.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Regístrate y empieza a usar Numination para estudiar y programar en
            un solo entorno.
          </p>
          <div className="flex gap-3">
            <a
              href="/auth/login"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Crear cuenta
            </a>
            <a
              href="/chat"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el chat
            </a>
          </div>
        </section>
      </section>
    </main>
  );
}
