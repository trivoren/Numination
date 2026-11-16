import type { Metadata } from "next";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Documentación de la API de Numination";
const PAGE_DESCRIPTION =
  "Referencia técnica de la API pública de Numination: endpoints, autenticación y ejemplos de uso para desarrolladores.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/api-documentacion"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/api-documentacion"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Documentación de la API Numination",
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

export default function ApiDocumentacionPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Endpoints públicos</h2>
          <p className="text-gray-400 mb-4">
            La API de Numination está disponible para usuarios autenticados.
            Todos los endpoints requieren sesión válida y responden en JSON.
          </p>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Endpoints de la API de Numination</caption>
            <thead className="bg-white/3">
              <tr>
                <th className="px-4 py-3 font-medium text-white">Endpoint</th>
                <th className="px-4 py-3 font-medium text-white">Método</th>
                <th className="px-4 py-3 font-medium text-white">Descripción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              <tr>
                <td className="px-4 py-4 font-mono text-sm text-blue-400">/api/auth/me</td>
                <td className="px-4 py-4 text-gray-400">GET</td>
                <td className="px-4 py-4 text-gray-400">Datos del usuario autenticado</td>
              </tr>
              <tr>
                <td className="px-4 py-4 font-mono text-sm text-blue-400">/api/chats</td>
                <td className="px-4 py-4 text-gray-400">GET / POST</td>
                <td className="px-4 py-4 text-gray-400">Listar o crear conversaciones</td>
              </tr>
              <tr>
                <td className="px-4 py-4 font-mono text-sm text-blue-400">/api/chat/stream</td>
                <td className="px-4 py-4 text-gray-400">POST</td>
                <td className="px-4 py-4 text-gray-400">Enviar mensaje y recibir respuesta en streaming</td>
              </tr>
              <tr>
                <td className="px-4 py-4 font-mono text-sm text-blue-400">/api/credits</td>
                <td className="px-4 py-4 text-gray-400">GET</td>
                <td className="px-4 py-4 text-gray-400">Saldo de créditos del usuario</td>
              </tr>
              <tr>
                <td className="px-4 py-4 font-mono text-sm text-blue-400">/api/health</td>
                <td className="px-4 py-4 text-gray-400">GET</td>
                <td className="px-4 py-4 text-gray-400">Estado de salud del sistema</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Autenticación</h2>
          <p className="text-gray-400 mb-4">
            Todos los endpoints excepto /api/health requieren autenticación.
            La sesión se gestiona mediante cookie httpOnly (nm-session) tras
            iniciar sesión en /auth/login.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Límites de peticiones</h2>
          <p className="text-gray-400 mb-4">
            La API aplica rate limiting por IP para usuarios no autenticados y
            por usuario para usuarios autenticados. El endpoint /api/health
            está exento de límites.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Consulta la documentación técnica completa en /docs o empieza a
            usar el chat desde la landing.
          </p>
          <div className="flex gap-3">
            <a
              href="/docs"
              className="inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition-colors"
            >
              Ir a la documentación
            </a>
            <a
              href="/chat"
              className="inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 transition-colors"
            >
              Abrir el chat
            </a>
          </div>
        </section>
      </section>
    </main>
  );
}
