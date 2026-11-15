import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Cómo conectar servicios externos en Numination";
const PAGE_DESCRIPTION =
  "Guía para usar los conectores OAuth de Numination: Google Workspace, Microsoft 365, GitHub, Notion, Figma, Vercel, Supabase y Linear.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/integrar-conectores",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/integrar-conectores",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Conectores OAuth en Numination",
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

const conectores = [
  {
    nombre: "Google Workspace",
    descripcion: "Correo, calendario y archivos de Google.",
  },
  {
    nombre: "Microsoft 365",
    descripcion: "Correo, calendario y archivos de Microsoft 365.",
  },
  {
    nombre: "GitHub",
    descripcion: "Repositorios y proyectos de GitHub.",
  },
  {
    nombre: "Notion",
    descripcion: "Páginas y bases de datos de Notion.",
  },
  {
    nombre: "Figma",
    descripcion: "Archivos y proyectos de diseño de Figma.",
  },
  {
    nombre: "Vercel",
    descripcion: "Despliegues y proyectos de Vercel.",
  },
  {
    nombre: "Supabase",
    descripcion: "Bases de datos y proyectos de Supabase.",
  },
  {
    nombre: "Linear",
    descripcion: "Proyectos y tareas de Linear.",
  },
];

export default function ConectoresPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">¿Qué son los conectores?</h2>
          <p className="text-gray-400 mb-4">
            Los conectores permiten vincular servicios externos a tu cuenta de
            Numination para consultar correo, archivos, calendarios,
            repositorios, diseños y proyectos desde un solo entorno.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Conectores disponibles</h2>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Catálogo de conectores OAuth</caption>
            <thead className="bg-white/3">
              <tr>
                <th className="px-4 py-3 font-medium text-white">Conector</th>
                <th className="px-4 py-3 font-medium text-white">Descripción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {conectores.map((c) => (
                <tr key={c.nombre}>
                  <td className="px-4 py-4 font-medium text-white">{c.nombre}</td>
                  <td className="px-4 py-4 text-gray-400">{c.descripcion}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-gray-500">
            Los conectores están sujetos a configuración del servidor y
            requieren autenticación OAuth del usuario final.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Cómo conectar un servicio</h2>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>Inicia sesión en tu cuenta de Numination.</li>
            <li>Ve a la página de conectores desde el menú principal.</li>
            <li>Selecciona el servicio que deseas conectar.</li>
            <li>Autoriza el acceso mediante la ventana de OAuth del servicio.</li>
            <li>Vuelve a Numination para usar el conector.</li>
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Seguridad y permisos</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Los permisos y tokens se gestionan en el servidor de Numination.</li>
            <li>Puedes desconectar un conector en cualquier momento.</li>
            <li>Numination no almacena tu contraseña de los servicios externos.</li>
            <li>Solo se accede a los datos que tú autorizas.</li>
          </ul>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Inicia sesión para gestionar tus conectores desde el panel de
            conectores de Numination.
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
