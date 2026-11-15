import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Guía de uso del chat de Numination";
const PAGE_DESCRIPTION =
  "Aprende a usar el chat de Numination: cómo iniciar una conversación, enviar mensajes, gestionar sesiones y entender el consumo de créditos. Guía paso a paso para nuevos usuarios.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/uso-chat",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/uso-chat",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Guía de uso del chat Numination",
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

export default function GuiaUsoChatPage() {
  return (
    <main className="relative">
      <section className="max-w-3xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">1. Iniciar una conversación</h2>
          <p className="text-gray-400 mb-4">
            Accede a <Link href="/chat">numination.app/chat</Link> y escribe tu
            primera pregunta en el campo de mensaje. Si no has iniciado sesión,
            el sistema te redirigirá al inicio de sesión antes de guardar el
            chat.
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>Abre la URL del chat.</li>
            <li>Escribe tu mensaje en el campo inferior.</li>
            <li>Pulsa el botón de enviar o presiona Enter.</li>
            <li>Espera la respuesta de la IA en streaming.</li>
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">2. Gestión de sesiones</h2>
          <p className="text-gray-400 mb-4">
            Cada conversación se guarda como una sesión en tu cuenta. Puedes
            ver el historial de sesiones en la barra lateral y volver a abrir
            cualquier chat anterior.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Las sesiones se guardan automáticamente si has iniciado sesión.</li>
            <li>Puedes iniciar un chat nuevo con el botón de la barra lateral.</li>
            <li>El historial permanece disponible en siguientes visitas.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">3. Consumo de créditos</h2>
          <p className="text-gray-400 mb-4">
            Numination utiliza un sistema de créditos para medir el uso de las
            herramientas de IA. Los valores son fijos y se muestran antes de
            cada acción.
          </p>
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
            El plan gratuito incluye una cuota base de créditos. Las recargas
            son opcionales y se gestionan desde la página de créditos.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">4. Modo incógnito</h2>
          <p className="text-gray-400 mb-4">
            El chat incógnito no guarda la conversación en tu historial ni la
            vincula a tu cuenta. Úsalo para consultas que no quieras que queden
            registradas.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">5. Preguntas frecuentes</h2>
          <dl className="space-y-4 text-gray-300">
            <div>
              <dt className="font-semibold mb-1">¿El chat se guarda automáticamente?</dt>
              <dd className="mb-4">Sí, si has iniciado sesión. Cada conversación queda asociada a tu cuenta y aparece en el historial de sesiones.</dd>
            </div>
            <div>
              <dt className="font-semibold mb-1">¿Puedo borrar una sesión?</dt>
              <dd className="mb-4">Desde la barra lateral puedes gestionar tus sesiones. El borrado permanente de todos los chats está disponible en la página de privacidad.</dd>
            </div>
            <div>
              <dt className="font-semibold mb-1">¿Qué pasa si se agotan los créditos?</dt>
              <dd className="mb-4">No podrás enviar mensajes nuevos hasta que recargues tu plan o esperes a la siguiente renovación de la cuota gratuita.</dd>
            </div>
          </dl>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Prueba el chat directamente desde la landing o accede a la guía del
            Coder IA para desarrollar software en el mismo entorno.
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
