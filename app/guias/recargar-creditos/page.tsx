import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Cómo recargar créditos en Numination";
const PAGE_DESCRIPTION =
  "Guía paso a paso para recargar créditos en Numination: precios, métodos de pago y cómo gestionar tu saldo.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/recargar-creditos",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/recargar-creditos",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Recargar créditos en Numination",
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

export default function RecargarCreditosPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué son los créditos?</h2>
          <p className="text-gray-400 mb-4">
            Los créditos son la unidad de consumo de las funciones de IA en
            Numination. Cada acción tiene un costo fijo en créditos.
          </p>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Costo en créditos por acción</caption>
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
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Plan gratuito</h2>
          <p className="text-gray-400 mb-4">
            Numination ofrece un plan gratuito con una cuota base de créditos
            para empezar sin costo. Las recargas son opcionales y se gestionan
            desde la página de créditos de tu cuenta.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Cómo recargar</h2>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>Inicia sesión en tu cuenta de Numination.</li>
            <li>Ve a la página de créditos desde el menú principal.</li>
            <li>Selecciona la cantidad de créditos que deseas comprar.</li>
            <li>Elige el método de pago disponible en tu región.</li>
            <li>Completa el pago y los créditos se acreditan a tu cuenta.</li>
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Métodos de pago</h2>
          <p className="text-gray-400 mb-4">
            Los métodos de pago disponibles dependen de tu región y se muestran
            en la página de créditos antes de completar la compra.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Los pagos se procesan de forma segura.</li>
            <li>No se almacenan datos de tarjeta en los servidores de Numination.</li>
            <li>Cada recarga genera un comprobante en tu historial.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Preguntas frecuentes</h2>
          <dl className="space-y-4 text-gray-300">
            <div>
              <dt className="font-semibold mb-1">¿Los créditos expiran?</dt>
              <dd className="mb-4">Los créditos comprados no expiden. La cuota gratuita se renueva según los términos del plan.</dd>
            </div>
            <div>
              <dt className="font-semibold mb-1">¿Puedo transferir créditos a otra cuenta?</dt>
              <dd className="mb-4">No. Los créditos son personales y no transferibles.</dd>
            </div>
            <div>
              <dt className="font-semibold mb-1">¿Qué pasa si un pago falla?</dt>
              <dd className="mb-4">No se acreditan créditos hasta que el pago se confirme correctamente.</dd>
            </div>
          </dl>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Inicia sesión para ver tu saldo actual y recargar créditos.
          </p>
          <a
            href="/auth/login"
            className="inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition-colors"
          >
            Iniciar sesión
          </a>
        </section>
      </section>
    </main>
  );
}
