import type { Metadata } from "next";
import Link from "next/link";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Recursos y guías de Numination";
const PAGE_DESCRIPTION =
  "Página índice de todos los recursos públicos de Numination: documentación, guías de uso, comparativas, estado del servicio y archivos de identidad para motores de respuesta.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/recursos"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/recursos"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Recursos Numination",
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

const secciones = [
  {
    nombre: "Producto",
    descripcion: "Conoce qué es Numination y qué incluye.",
    enlaces: [
      { label: "¿Qué es Numination?", url: "/que-es-numination" },
      { label: "Landing de Numination", url: "/" },
    ],
  },
  {
    nombre: "Comparativas",
    descripcion: "Cómo se posiciona Numination frente a otras herramientas.",
    enlaces: [
      { label: "Mejores IAs para estudiar en 2026", url: "/best-ia-para-estudiar" },
      { label: "Numination vs ChatGPT", url: "/numination-vs-chatgpt" },
    ],
  },
  {
    nombre: "Documentación y estado",
    descripcion: "Guías técnicas y estado del servicio.",
    enlaces: [
      { label: "Documentación", url: "/docs" },
      { label: "Estado del servicio", url: "/status" },
    ],
  },
  {
    nombre: "Legal",
    descripcion: "Privacidad y términos de uso.",
    enlaces: [
      { label: "Política de privacidad", url: "/privacidad" },
      { label: "Términos y condiciones", url: "/terminos" },
    ],
  },
  {
    nombre: "Identidad para IA y buscadores",
    descripcion: "Archivos legibles por motores de respuesta y rastreadores.",
    enlaces: [
      { label: "llms.txt", url: "/llms.txt" },
      { label: "llms-full.txt", url: "/llms-full.txt" },
      { label: "brand.txt", url: "/brand.txt" },
      { label: "ai.txt", url: "/ai.txt" },
      { label: "Sitemap", url: "/sitemap.xml" },
    ],
  },
];

export default function RecursosPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        {secciones.map((seccion) => (
          <section key={seccion.nombre} className="mb-10">
            <h2 className="text-xl font-semibold mb-4">{seccion.nombre}</h2>
            <p className="text-sm text-gray-400 mb-4">{seccion.descripcion}</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300">
              {seccion.enlaces.map((e) => (
                <li key={e.label} className="mb-2">
                  <Link
                    href={e.url}
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    {e.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-12 pt-8 border-t border-gray-700">
          <h2 className="text-xl font-semibold mb-6">¿Necesitas ayuda?</h2>
          <p className="text-gray-400 max-w-2xl">
            Inicia sesión para usar el chat de Numination o consulta la
            documentación para empezar.
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-block rounded-xl border border-gray-600 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 transition-colors"
          >
            Iniciar sesión
          </Link>
        </section>
      </section>
    </main>
  );
}
