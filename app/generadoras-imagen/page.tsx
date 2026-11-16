import type { Metadata } from "next";
import Link from "next/link";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Generadoras de IA para imágenes en 2026";
const PAGE_DESCRIPTION =
  "Comparativa de generadoras de imágenes con IA en 2026: criterios, precios aproximados y para qué sirve cada una. Contenido verificable y sin superlativos sin fundamento.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/generadoras-imagen"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/generadoras-imagen"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Generadoras de IA para imágenes Numination",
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

const herramientas = [
  {
    nombre: "DALL-E 3",
    tipo: "Generadora de imágenes",
    precio: "Desde ~$20/mes (ChatGPT Plus)",
    mejorPara: "Illustraciones y conceptos visuales precisos",
    fuente: "https://openai.com",
  },
  {
    nombre: "Midjourney",
    tipo: "Generadora de imágenes",
    precio: "Desde ~$10/mes",
    mejorPara: "Estilo artístico y renderizado",
    fuente: "https://midjourney.com",
  },
  {
    nombre: "Stable Diffusion",
    tipo: "Generadora de imágenes",
    precio: "Gratis (código abierto, coste de infraestructura propio)",
    mejorPara: "Control total y ejecución local",
    fuente: "https://stability.ai",
  },
  {
    nombre: "Adobe Firefly",
    tipo: "Generadora de imágenes",
    precio: "Desde ~$5/mes (plan de créditos)",
    mejorPara: "Integración con Adobe Creative Cloud",
    fuente: "https://adobe.com",
  },
];

export default function GeneradorasImagenPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué hace una generadora de imágenes con IA?</h2>
          <p className="text-gray-400 mb-4">
            Una generadora de imágenes con IA crea imágenes a partir de una
            descripción escrita (prompt). El usuario escribe lo que quiere ver
            y el modelo genera una imagen correspondiente.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Comparativa con criterios explícitos</h2>
          <p className="text-gray-400 mb-6">
            Los precios son aproximados en USD y están sujetos a cambios por cada
            proveedor. Fecha de consulta: 15 de noviembre de 2026.
          </p>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Comparativa de generadoras de IA para imágenes</caption>
            <thead className="bg-white/3">
              <tr>
                <th className="px-4 py-3 font-medium text-white">Herramienta</th>
                <th className="px-4 py-3 font-medium text-white">Tipo</th>
                <th className="px-4 py-3 font-medium text-white">Precio aproximado</th>
                <th className="px-4 py-3 font-medium text-white">Ideal para</th>
                <th className="px-4 py-3 font-medium text-white">Fuente oficial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {herramientas.map((h) => (
                <tr key={h.nombre}>
                  <td className="px-4 py-4 font-medium text-white">{h.nombre}</td>
                  <td className="px-4 py-4 text-gray-400">{h.tipo}</td>
                  <td className="px-4 py-4 text-gray-400">{h.precio}</td>
                  <td className="px-4 py-4 text-gray-400">{h.mejorPara}</td>
                  <td className="px-4 py-4 text-gray-400">
                    <Link
                      href={h.fuente}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline text-sm"
                    >
                      Ver sitio oficial
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-gray-500">
            Fuentes: sitios oficiales de cada proveedor. Los precios son
            aproximados y pueden cambiar sin previo aviso.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Numination genera imágenes?</h2>
          <p className="text-gray-400 mb-4">
            Numination tiene una herramienta de generación de imágenes dentro de
            su workspace, con un costo de 35 créditos por generación. Está
            integrada en el mismo entorno donde está el chat y el Coder, para
            que el usuario no tenga que cambiar de aplicación.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Prueba Numination y su generadora de imágenes integrada desde el
            chat.
          </p>
          <Link
            href="/chat"
            className="inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition-colors"
          >
            Abrir el chat
          </Link>
        </section>
      </section>
    </main>
  );
}
