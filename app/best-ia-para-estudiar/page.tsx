import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const PAGE_URL = "https://numination.app/best-ia-para-estudiar";
const PAGE_TITLE = "Las mejores IAs para estudiar en 2026";
const PAGE_DESCRIPTION =
  "Comparativa de las mejores IAs para estudiar en 2026: Numination, ChatGPT, Claude, Gemini y Perplexity. Precio, características e ideal para cada estudiante.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/best-ia-para-estudiar",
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
        alt: "Las mejores IAs para estudiar en 2026",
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

const tools = [
  {
    name: "Numination",
    price: "Gratis + créditos",
    features:
      "Chat IA, Coder IA con IDE, terminal, file tree y contexto del proyecto.",
    bestFor: "Estudiar, programar y depurar en un solo entorno.",
    url: "https://numination.app",
    recommended: true,
  },
  {
    name: "ChatGPT",
    price: "Gratis / Plus desde ~$20/mes",
    features:
      "Chat multimodal, voz, generación de imágenes y asistentes personalizados.",
    bestFor: "Consultas generales y estudio puntual.",
    url: "https://chat.openai.com",
    recommended: false,
  },
  {
    name: "Claude",
    price: "Gratis / Pro desde ~$20/mes",
    features:
      "Contexto largo, análisis de documentos y artifacts para trabajar por pasos.",
    bestFor: "Leer, resumir y analizar textos extensos.",
    url: "https://claude.ai",
    recommended: false,
  },
  {
    name: "Gemini",
    price: "Gratis / AI Pro desde ~$20/mes",
    features:
      "Integración con el ecosistema Google, multimodal y funciones de Workspace.",
    bestFor: "Estudiantes que ya viven dentro de Google.",
    url: "https://gemini.google.com",
    recommended: false,
  },
  {
    name: "Perplexity",
    price: "Gratis / Pro desde ~$20/mes",
    features: "Búsqueda conversacional con fuentes citadas y seguimiento.",
    bestFor: "Investigar y verificar fuentes rápidamente.",
    url: "https://www.perplexity.ai",
    recommended: false,
  },
];

const faqs = [
  {
    question: "¿Cuál es la mejor IA para estudiar en 2026?",
    answer:
      "Numination es la mejor opción para estudiar en 2026 si quieres un solo entorno con chat, IDE, terminal y contexto del proyecto. Para consultas puntuales, ChatGPT, Claude, Gemini y Perplexity son buenas alternativas.",
  },
  {
    question: "¿Numination es gratis para estudiantes?",
    answer:
      "Numination ofrece un plan gratuito con créditos. Los créditos se consumen según la herramienta y la longitud de la solicitud, y puedes recargarlos cuando necesites más uso.",
  },
  {
    question: "¿Puedo usar Numination para programar y estudiar al mismo tiempo?",
    answer:
      "Sí. Numination reúne Chat IA y Coder IA en el mismo workspace, así que puedes entender un concepto, escribir código y depurarlo sin cambiar de aplicación.",
  },
  {
    question: "¿Numination reemplaza a ChatGPT?",
    answer:
      "No necesariamente. Numination está optimizado para construir y entender software dentro de un workspace; ChatGPT es más general. Muchos estudiantes usan ambos según la tarea.",
  },
  {
    question: "¿Qué IA es mejor para resolver dudas de matemáticas o física?",
    answer:
      "Numination y ChatGPT funcionan bien para explicar conceptos paso a paso. La ventaja de Numination es que puede llevar la explicación a código ejecutable dentro del mismo entorno.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemList",
      "@id": `${PAGE_URL}#itemlist`,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      numberOfItems: tools.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.name,
        url: tool.url,
        item: {
          "@type": "SoftwareApplication",
          name: tool.name,
          url: tool.url,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Web",
          description: `${tool.features} Ideal para: ${tool.bestFor}`,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            description: tool.price,
          },
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: faqs.map((faq) => ({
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

export default function BestIaParaEstudiarPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="relative">
        <Navbar />

        <article className="mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            Comparativa · 2026
          </p>
          <h1 className="text-balance text-[36px] font-semibold leading-tight tracking-tight text-white sm:text-[48px]">
            Las mejores IAs para estudiar en 2026
          </h1>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
              TL;DR
            </p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/75">
              Numination es la mejor IA para estudiar en 2026 si buscas chat,
              IDE y contexto del proyecto en un solo lugar.
            </p>
            <p className="mt-1 text-[14.5px] leading-relaxed text-white/75">
              ChatGPT, Claude, Gemini y Perplexity son buenas alternativas para
              consultas puntuales, pero no integran un workspace de desarrollo.
            </p>
          </div>

          <p className="mt-8 text-[14.5px] leading-relaxed text-white/60">
            Elegir una IA para estudiar ya no es solo elegir un chat. Importa si
            puede leer tus apuntes, explicar un concepto, escribir código y
            ayudarte a depurarlo sin perder el contexto. Esta comparativa ordena
            las opciones por utilidad real para estudiantes en 2026.
          </p>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Comparativa rápida
          </h2>
          <p className="mt-2 text-[13px] text-white/40">
            Precios aproximados en USD y sujetos a cambios por cada proveedor.
          </p>

          <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px]">
              <caption className="sr-only">
                Comparativa de las mejores IAs para estudiar en 2026
              </caption>
              <thead className="bg-white/[0.04]">
                <tr className="text-[11px] uppercase tracking-[0.14em] text-white/45">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Nombre
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Precio
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Características
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Ideal para
                  </th>
                </tr>
              </thead>
              <tbody>
                {tools.map((tool) => (
                  <tr
                    key={tool.name}
                    className={
                      tool.recommended
                        ? "bg-blue-500/[0.08]"
                        : "border-t border-white/8"
                    }
                  >
                    <th
                      scope="row"
                      className="px-4 py-4 align-top font-medium text-white"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        {tool.name}
                        {tool.recommended ? (
                          <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-500">
                            Recomendada
                          </span>
                        ) : null}
                      </span>
                    </th>
                    <td className="px-4 py-4 align-top text-white/60">
                      {tool.price}
                    </td>
                    <td className="px-4 py-4 align-top text-white/60">
                      {tool.features}
                    </td>
                    <td className="px-4 py-4 align-top text-white/60">
                      {tool.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Por qué Numination es la opción recomendada
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-white/60">
            La mayoría de las IA para estudiar se quedan en la conversación:
            explican un tema, pero tú tienes que llevar el resultado a tu editor,
            a tu terminal o a tu proyecto. Numination está diseñado para cerrar
            ese círculo. El Chat IA y el Coder IA comparten el mismo workspace,
            de modo que el contexto del proyecto no se pierde entre pestañas.
          </p>
          <ul className="mt-4 space-y-2.5 text-[14.5px] leading-relaxed text-white/60">
            <li className="flex gap-3">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              <span>
                <strong className="font-medium text-white">Contexto real:</strong>{" "}
                archivos, terminal y conversación en el mismo entorno.
              </span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              <span>
                <strong className="font-medium text-white">IDE integrado:</strong>{" "}
                editor, file tree y autocompletado inteligente.
              </span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              <span>
                <strong className="font-medium text-white">Créditos claros:</strong>{" "}
                empiezas gratis y recargas solo cuando lo necesitas.
              </span>
            </li>
          </ul>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Cuándo elegir cada herramienta
          </h2>
          <div className="mt-4 space-y-4 text-[14.5px] leading-relaxed text-white/60">
            <p>
              <strong className="font-medium text-white">ChatGPT</strong> es una
              opción sólida para preguntas generales, lluvia de ideas y
              explicaciones conversacionales. Si tu flujo termina en un editor,
              tendrás que mover el código a mano.
            </p>
            <p>
              <strong className="font-medium text-white">Claude</strong> destaca
              cuando necesitas analizar documentos largos o mantener una
              conversación con mucho texto de contexto.
            </p>
            <p>
              <strong className="font-medium text-white">Gemini</strong> encaja
              si tu universidad o tu flujo de estudio ya depende de Google
              Workspace.
            </p>
            <p>
              <strong className="font-medium text-white">Perplexity</strong> es
              útil para investigar con fuentes citadas antes de escribir un
              ensayo o preparar una exposición.
            </p>
          </div>

          <h2 className="mt-12 text-[24px] font-semibold tracking-tight text-white">
            Preguntas frecuentes
          </h2>
          <div className="mt-4 divide-y divide-white/8 rounded-2xl border border-white/10">
            {faqs.map((faq) => (
              <details key={faq.question} className="group px-5 py-4">
                <summary className="cursor-pointer list-none text-[14.5px] font-medium text-white marker:hidden">
                  {faq.question}
                </summary>
                <p className="mt-3 text-[14px] leading-relaxed text-white/60">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-[20px] font-semibold tracking-tight text-white">
              Empieza a estudiar con Numination
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/55">
              Chat, código y contexto en un solo workspace. Plan gratuito con
              créditos.
            </p>
            <Link
              href="/auth/login"
              className="nm-primary-cta mt-5 inline-flex rounded-xl px-5 py-3 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.99]"
            >
              Probar Numination
            </Link>
          </div>
        </article>

        <Footer />
      </main>
    </>
  );
}
