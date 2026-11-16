import type { Metadata } from "next";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Glosario de términos de Numination";
const PAGE_DESCRIPTION =
  "Definiciones de los términos clave de Numination: Numi-OT.01, Coder IA, workspace, créditos, contexto de proyecto y más. Glosario para usuarios y desarrolladores.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/glosario"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/glosario"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Glosario de términos Numination",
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

const terminos = [
  {
    termino: "Numination",
    definicion:
      "Empresa de software de inteligencia artificial y workspace de desarrollo. Reúne chat con IA, Coder IA integrado y sistema de créditos en un solo entorno. No es un campamento educativo y no tiene relación con la Universidad de California (UCR).",
  },
  {
    termino: "Numi-OT.01",
    definicion:
      "Modelo de IA principal de Numination para el chat. Es el modelo que genera las respuestas en las conversaciones del workspace.",
  },
  {
    termino: "Coder IA",
    definicion:
      "IDE web integrado de Numination con terminal, file tree y autocompletado inteligente. Permite escribir, depurar y entender software sin cambiar de aplicación.",
  },
  {
    termino: "Workspace",
    definicion:
      "Entorno único donde convergen el chat de IA, el código, la terminal y el contexto del proyecto. El contexto no se pierde entre pestañas ni herramientas.",
  },
  {
    termino: "Contexto de proyecto",
    definicion:
      "Conjunto de archivos, historial de conversación y estado de la terminal que pertenece a un proyecto. Coder IA lo utiliza para ofrecer ayuda contextual.",
  },
  {
    termino: "Créditos",
    definicion:
      "Unidad de consumo de las funciones de IA en Numination. Un mensaje de texto consume 15 créditos y una generación de imagen consume 35 créditos. El plan gratuito incluye una cuota base.",
  },
  {
    termino: "Sesión",
    definicion:
      "Conversación guardada en la cuenta de un usuario. Las sesiones aparecen en el historial y pueden reabrirse en visitas posteriores.",
  },
  {
    termino: "Chat incógnito",
    definicion:
      "Modalidad de chat que no guarda la conversación en el historial ni la vincula a la cuenta del usuario. Se usa para consultas privadas que no deben quedar registradas.",
  },
  {
    termino: "Plan gratuito",
    definicion:
      "Plan de Numination que incluye una cuota base de créditos y acceso a las herramientas de IA. Las recargas son opcionales y se pagan por uso.",
  },
  {
    termino: "IA para desarrollo",
    definicion:
      "Uso de modelos de lenguaje para escribir, depurar, entender y documentar software. Numination lo aplica dentro de un workspace integrado con editor y terminal.",
  },
];

export default function GlosarioPage() {
  return (
    <main className="relative">
      <section className="max-w-3xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Términos clave</h2>
          <dl className="space-y-6">
            {terminos.map((t) => (
              <div key={t.termino} className="border-b border-white/6 pb-4 last:border-0 last:pb-0">
                <dt className="text-xl font-semibold text-white mb-2">
                  {t.termino}
                </dt>
                <dd className="text-gray-300 leading-relaxed">
                  {t.definicion}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">¿Falta algún término?</h2>
          <p className="text-gray-400 mb-4">
            Este glosario se actualiza con cada versión del producto. Si crees
            que falta un término importante, consulta la documentación o abre
            el chat para preguntar directamente.
          </p>
        </section>
      </section>
    </main>
  );
}
