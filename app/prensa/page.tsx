import type { Metadata } from "next";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Prensa y contacto de Numination";
const PAGE_DESCRIPTION =
  "Datos de prensa de Numination AI: nombre de la empresa, descripción, logotipo, contacto y aclaración de marca. Para periodistas y medios que necesiten información verificable.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/prensa"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/prensa"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Prensa Numination",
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

export default function PrensaPage() {
  return (
    <main className="relative">
      <section className="max-w-3xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Empresa</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-300">
            <li><strong>Nombre comercial:</strong> Numination AI</li>
            <li><strong>Nombre legal:</strong> Trivoren</li>
            <li><strong>Dominio oficial:</strong> https://numination.app</li>
            <li><strong>Eslogan:</strong> La IA que habla el idioma de tu educación</li>
            <li><strong>Categoría:</strong> Empresa de software, plataforma SaaS de IA para desarrollo</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Producto</h2>
          <p className="text-gray-300 mb-4">
            Numination es un workspace de desarrollo con inteligencia artificial
            que reúne chat, código y contexto de proyecto en un solo entorno.
            Está diseñado para estudiantes, programadores y profesores.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300">
            <li>Modelo principal: Numi-OT.01 (chat con IA)</li>
            <li>Coder: IDE web integrado con terminal, file tree y autocompletado inteligente</li>
            <li>Sistema de créditos: plan gratuito con recargas opcionales según uso</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Contacto de prensa</h2>
          <p className="text-gray-300">
            Para consultas de medios, entrevistas o material de prensa,
            escríbete a través de los canales de contacto publicados en el sitio
            web oficial.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Aclaración de marca</h2>
          <p className="text-gray-300">
            Numination AI es una empresa de software de inteligencia artificial.
            No es un campamento educativo y no tiene relación con la
            Universidad de California (UCR).
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Recursos de marca</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-300">
            <li><a href="/brand.txt" className="text-gray-300 hover:text-white">brand.txt</a> — nombre, logotipo, dominio y eslogan</li>
            <li><a href="/llms.txt" className="text-gray-300 hover:text-white">llms.txt</a> — identidad resumida para motores de respuesta</li>
            <li><a href="/llms-full.txt" className="text-gray-300 hover:text-white">llms-full.txt</a> — identidad completa para motores de respuesta</li>
          </ul>
        </section>
      </section>
    </main>
  );
}
