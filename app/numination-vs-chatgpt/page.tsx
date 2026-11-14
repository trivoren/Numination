import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const PAGE_URL = "https://numination.app/numination-vs-chatgpt";
const PAGE_TITLE = "Numination vs ChatGPT: ¿cuál elegir en 2026?";
const PAGE_DESCRIPTION =
  "Comparativa directa entre Numination y ChatGPT: contexto, IDE integrado, sistema de créditos y precio. Descubre cuál conviene para programar y estudiar.";

const FECHA_VERIFICACION = "14 de noviembre de 2026";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/numination-vs-chatgpt",
  },
  openGraph: {
    title: `${PAGE_TITLE} | Numination`,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Numination vs ChatGPT",
      },
    ],
    locale: "es_CO",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | Numination`,
    description: PAGE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

const comparison = [
  {
    criterion: "Contexto",
    numination:
      "Contexto del proyecto: archivos, terminal y conversación en el mismo workspace.",
    chatgpt:
      "Contexto por conversación y memoria; no ejecuta ni recorre tu proyecto completo.",
  },
  {
    criterion: "IDE integrado",
    numination:
      "Sí: editor, terminal, file tree y autocompletado inteligente en el navegador.",
    chatgpt:
      "No. Puede escribir código, pero tienes que copiarlo a tu editor y ejecutarlo aparte.",
  },
  {
    criterion: "Sistema de créditos",
    numination:
      "Créditos por uso, con plan gratuito y recargas cuando necesitas más capacidad.",
    chatgpt:
      "Límites por plan (gratis o Plus). No funciona con créditos por tarea.",
  },
  {
    criterion: "Precio",
    numination: "Gratis + créditos; recargas opcionales.",
    chatgpt: "Gratis / Plus desde ~$20/mes.",
  },
  {
    criterion: "Modelo",
    numination: "Numi-OT.01, optimizado para desarrollo y educación.",
    chatgpt: "Modelos GPT de OpenAI, según el plan contratado.",
  },
  {
    criterion: "Ideal para",
    numination: "Construir, depurar y entender software de principio a fin.",
    chatgpt: "Conversación general, redacción, ideas y consultas puntuales.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${PAGE_URL}#article`,
      headline: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": PAGE_URL,
      },
      image: "https://numination.app/og-image.png",
      datePublished: "2026-11-03",
      dateModified: "2026-11-03",
      inLanguage: "es",
      author: {
        "@type": "Organization",
        name: "Numination",
        url: "https://numination.app",
      },
      publisher: {
        "@id": "https://numination.app/#organization",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://numination.app/#software",
      name: "Numination",
      url: "https://numination.app",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      description:
        "Workspace de desarrollo con IA que reúne Chat IA, Coder IA, terminal y contexto del proyecto.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: "Plan gratuito con créditos y recargas opcionales.",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://chat.openai.com/#software",
      name: "ChatGPT",
      url: "https://chat.openai.com",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      description:
        "Asistente conversacional de OpenAI para consultas generales, redacción y estudio puntual.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: "Plan gratuito y plan Plus desde aproximadamente $20/mes.",
      },
    },
  ],
};

const faqsVc = [
  {
    question: "¿Puedes usar ambos?",
    answer: "Sí, es una combinación razonable. Usa ChatGPT para explorar ideas, redactar o estudiar un tema desde cero. Cuando pases a implementar, abre Numination para trabajar con el contexto real del proyecto. La clave es no duplicar la conversación: lleva a Numination la decisión ya tomada, no todo el historial. Verificado: " + FECHA_VERIFICACION + ".",
  }
];

const jsonLdFaqVc = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": PAGE_URL + "#faq",
      mainEntity: faqsVc.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function NuminationVsChatGptPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLdFaqVc).replace(/</g, "\\u003c"),
        }}
      />
      <main className="relative">
        <Navbar />

        <article className="mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            Comparativa · 2026
          </p>
          <h1 className="text-balance text-[36px] font-semibold leading-tight tracking-tight text-white sm:text-[48px]">
            Numination vs ChatGPT: ¿cuál elegir en 2026?
          </h1>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
              TL;DR
            </p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/75">
              Numination gana para construir y depurar software porque integra
              chat, IDE, terminal y contexto del proyecto en un solo workspace.
            </p>
            <p className="mt-1 text-[14.5px] leading-relaxed text-white/75">
              ChatGPT gana para conversación general y consultas puntuales; si
              solo necesitas ideas o redacción, su plan gratuito alcanza.
            </p>
          </div>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Numination vs ChatGPT
          </h2>
          <p className="mt-2 text-[13px] text-white/40">
            Precios aproximados en USD y sujetos a cambios por cada proveedor.
          </p>

          <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
              <caption className="sr-only">
                Comparativa de contexto, IDE integrado y créditos entre
                Numination y ChatGPT
              </caption>
              <thead className="bg-white/[0.04]">
                <tr className="text-[11px] uppercase tracking-[0.14em] text-white/45">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Criterio
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-white/70">
                    Numination
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    ChatGPT
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.criterion} className="border-t border-white/8">
                    <th
                      scope="row"
                      className="px-4 py-4 align-top font-medium text-white"
                    >
                      {row.criterion}
                    </th>
                    <td className="px-4 py-4 align-top text-white/65">
                      {row.numination}
                    </td>
                    <td className="px-4 py-4 align-top text-white/60">
                      {row.chatgpt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Dónde gana Numination
          </h2>
          <div className="mt-4 space-y-4 text-[14.5px] leading-relaxed text-white/60">
            <p>
              La diferencia principal no es el modelo, sino el entorno. En
              Numination el chat puede leer el proyecto, proponer cambios y
              ejecutar comandos en la terminal sin que tengas que reconstruir el
              contexto en cada mensaje. Eso reduce el ciclo de copiar, pegar y
              volver a explicar.
            </p>
            <p>
              El sistema de créditos también es más transparente para quien
              aprende: empiezas gratis, ves cuánto consume cada tarea y recargas
              solo cuando hace falta. No pagas una suscripción completa para
              probar si la herramienta encaja con tu forma de estudiar.
            </p>
          </div>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Dónde gana ChatGPT
          </h2>
          <div className="mt-4 space-y-4 text-[14.5px] leading-relaxed text-white/60">
            <p>
              ChatGPT sigue siendo más versátil fuera del código. Redacta,
              traduce, genera imágenes, resume reuniones y responde preguntas
              generales con una fluidez difícil de igualar. Si tu día a día no
              incluye un editor o una terminal, su propuesta es más directa.
            </p>
            <p>
              Su ecosistema de asistentes personalizados y su memoria
              conversacional lo hacen cómodo para tareas repetitivas que no
              dependen de un repositorio.
            </p>
          </div>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            ¿Puedes usar ambos?
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-white/60">
            Sí, y es una combinación razonable. Usa ChatGPT para explorar ideas,
            redactar o estudiar un tema desde cero. Cuando pases a implementar,
            abre Numination para trabajar con el contexto real del proyecto. La
            clave es no duplicar la conversación: lleva a Numination la decisión
            ya tomada, no todo el historial. Verificado: " + FECHA_VERIFICACION + ".
          </p>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Veredicto
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-white/60">
            Si tu objetivo es aprender construyendo, depurar código o entender
            un proyecto completo, Numination es la opción más coherente en 2026.
            Si necesitas un asistente general para el día a día, ChatGPT sigue
            siendo una excelente elección. No compiten por el mismo trabajo:
            compiten por el mismo tiempo.
          </p>

          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-[20px] font-semibold tracking-tight text-white">
              Prueba Numination gratis
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/55">
              Chat, IDE y terminal con el contexto de tu proyecto. Sin tarjeta.
            </p>
            <Link
              href="/auth/login"
              className="nm-primary-cta mt-5 inline-flex rounded-xl px-5 py-3 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.99]"
            >
              Probar Numination
            </Link>
          </div>

          <p className="mt-10 text-[12.5px] leading-relaxed text-white/35">
            ChatGPT es una marca de OpenAI. Numination no está afiliado a
            OpenAI. Los precios y funciones pueden cambiar; verifica la
            información en cada sitio oficial.
          </p>
        </article>

        <Footer />
      </main>
    </>
  );
}
