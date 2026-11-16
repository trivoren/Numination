import type { Metadata } from "next";
import Link from "next/link";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Numination para estudiantes";
const PAGE_DESCRIPTION =
  "Cómo los estudiantes pueden usar Numination: chat con IA, Coder integrado para programar, sistema de créditos y contexto de proyecto en un solo entorno.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/estudiantes"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/estudiantes"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Numination para estudiantes",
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

export default function EstudiantesPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué ofrece Numination a un estudiante?</h2>
          <ul className="list-disc pl-6 space-y-3 text-gray-300 mb-6">
            <li>Chat IA con Numi-OT.01 para explicar conceptos y resolver dudas.</li>
            <li>Coder IA: IDE web con terminal, file tree y autocompletado para practicar programación.</li>
            <li>Contexto de proyecto: archivos, terminal y conversación en un solo entorno.</li>
            <li>Plan gratuito con créditos para empezar sin costo.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Cómo empezar</h2>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>Crea una cuenta en <Link href="/auth/login">numination.app/auth/login</Link>.</li>
            <li>Accede al chat y haz tu primera pregunta.</li>
            <li>Si necesitas programar, abre el Coder desde el menú.</li>
            <li>Gestiona tus créditos desde la página de créditos.</li>
          </ol>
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
            opcionales y se gestionan desde la página de créditos.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Regístrate y empieza a usar Numination para estudiar y programar en
            un solo entorno.
          </p>
          <Link
            href="/auth/login"
            className="inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition-colors"
          >
            Crear cuenta
          </Link>
        </section>
      </section>
    </main>
  );
}
