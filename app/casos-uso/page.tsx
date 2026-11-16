import type { Metadata } from "next";
import Link from "next/link";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Casos de uso de Numination";
const PAGE_DESCRIPTION =
  "Ejemplos reales de cómo usar Numination: programar, estudiar, depurar código, generar imágenes y gestionar proyectos en un solo workspace de IA.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/casos-uso"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/casos-uso"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Casos de uso Numination",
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

const casos = [
  {
    titulo: "Entender un concepto y escribir código",
    descripcion:
      "Un estudiante pregunta en el chat sobre un algoritmo de ordenamiento, recibe la explicación y luego abre el Coder para escribir el código en el mismo proyecto.",
    herramientas: ["Chat IA", "Coder IA"],
  },
  {
    titulo: "Depurar un archivo sin cambiar de pestaña",
    descripcion:
      "Un programador sube un archivo con errores al Coder, pide al chat que lo revise y aplica las sugerencias directamente en el editor integrado.",
    herramientas: ["Chat IA", "Coder IA", "Terminal integrada"],
  },
  {
    titulo: "Generar una imagen para una presentación",
    descripcion:
      "Un usuario pide al chat una imagen ilustrativa, recibe el resultado con un costo de 35 créditos y la descarga para usarla en su documento.",
    herramientas: ["Chat IA", "Generación de imágenes"],
  },
  {
    titulo: "Mantener el contexto entre conversación y código",
    descripcion:
      "El contexto del proyecto (archivos, terminal, conversación) se mantiene en un solo workspace, sin perder información al cambiar de herramienta.",
    herramientas: ["Contexto de proyecto"],
  },
];

export default function CasosUsoPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Ejemplos de uso</h2>
          <ul className="space-y-6">
            {casos.map((caso) => (
              <div key={caso.titulo} className="border border-white/6 rounded-xl p-6 last:border-0">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {caso.titulo}
                </h3>
                <p className="text-gray-400 mb-3">{caso.descripcion}</p>
                <div className="flex gap-2">
                  {caso.herramientas.map((h) => (
                    <span
                      key={h}
                      className="text-[11px] uppercase tracking-[0.18em] text-blue-400 font-medium px-2 py-1 rounded bg-blue-500/10 border border-blue-500/20"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Por qué un solo entorno?</h2>
          <p className="text-gray-400 mb-4">
            En lugar de cambiar entre el navegador, el editor, la terminal y
            varias pestañas de chat, Numination reúne todo en un solo espacio.
            El contexto del proyecto no se pierde entre herramientas.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Prueba Numination con cualquiera de estos casos de uso desde el chat
            o el Coder.
          </p>
          <div className="flex gap-3">
            <Link
              href="/chat"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el chat
            </Link>
            <Link
              href="/coder"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el Coder
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}
