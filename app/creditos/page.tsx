import type { Metadata } from "next";
import Link from "next/link";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Sistema de créditos de Numination";
const PAGE_DESCRIPTION =
  "Cómo funciona el sistema de créditos de Numination: cuánto cuesta cada acción, plan gratuito, recargas y cómo gestionar tu saldo.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/creditos"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/creditos"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Sistema de créditos Numination",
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

export default function CreditosPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué son los créditos?</h2>
          <p className="text-gray-400 mb-4">
            Los créditos son la unidad de consumo de las funciones de IA en
            Numination. Cada acción tiene un costo fijo en créditos, y el plan
            gratuito incluye una cuota base para empezar sin costo.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Costo por acción</h2>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Costo en créditos por acción de IA</caption>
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
            Los precios de créditos son fijos y se muestran antes de cada acción.
            No hay costos ocultos.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Plan gratuito</h2>
          <p className="text-gray-400 mb-4">
            Numination ofrece un plan gratuito con una cuota base de créditos.
            Las recargas son opcionales y se gestionan desde la página de
            créditos de tu cuenta.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Acceso al chat de IA con Numi-OT.01</li>
            <li>Acceso a Coder IA (IDE web integrado)</li>
            <li>Contexto de proyecto integrado</li>
            <li>Historial de sesiones guardado en tu cuenta</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Recargas y saldo</h2>
          <p className="text-gray-400 mb-4">
            Puedes recargar tus créditos cuando lo necesites desde la página de
            créditos. Cada recarga se acredita en tu cuenta y se puede usar de
            inmediato para enviar mensajes o generar imágenes.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Consulta tu saldo actual y gestiona tus créditos desde la página de
            créditos de tu cuenta, o empieza a usar el chat.
          </p>
          <div className="flex gap-3">
            <Link
              href="/chat"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el chat
            </Link>
            <Link
              href="/auth/login"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Iniciar sesión
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}
