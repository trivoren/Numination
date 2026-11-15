import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Guía de depuración de código con Numination";
const PAGE_DESCRIPTION =
  "Cómo depurar código con Numination: usar el chat para entender errores, el Coder para editar archivos y la terminal para ejecutar comandos en un solo entorno.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/debug",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/debug",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Depuración de código Numination",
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

export default function GuiaDebugPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Flujo de depuración</h2>
          <p className="text-gray-400 mb-4">
            Numination reúne en un solo entorno el chat de IA, el editor de
            código y la terminal, para que puedas depurar sin cambiar de
            aplicación.
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>
              Abre el chat y describe el error o el comportamiento inesperado.
            </li>
            <li>
              Copia el código problemático al Coder o sube el archivo al
              proyecto.
            </li>
            <li>Pide al chat que explique el error y sugiera una solución.</li>
            <li>
              Edita el archivo en el editor integrado y aplica la corrección.
            </li>
            <li>Ejecuta la terminal integrada para probar el cambio.</li>
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Consejos prácticos</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Incluye el mensaje de error completo al preguntar en el chat.</li>
            <li>Menciona el lenguaje de programación y el entorno de ejecución.</li>
            <li>Copia solo el fragmento de código relevante, no todo el archivo.</li>
            <li>Prueba cada cambio en la terminal antes de pasar al siguiente.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Consumo de créditos</h2>
          <p className="text-gray-400 mb-4">
            Cada mensaje en el chat consume 15 créditos. La edición de archivos
            en el Coder no consume créditos adicionales por sí sola.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Prueba la depuración desde el chat o abre el Coder para empezar a
            editar tu código.
          </p>
          <div className="flex gap-3">
            <a
              href="/chat"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el chat
            </a>
            <a
              href="/coder"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el Coder
            </a>
          </div>
        </section>
      </section>
    </main>
  );
}
