import type { Metadata } from "next";
import { rutaCanonica } from "@/lib/sitio";

const PAGE_TITLE = "Preguntas frecuentes sobre Numination";
const PAGE_DESCRIPTION =
  "Respuestas a las preguntas más comunes sobre Numination: qué es, para quién es, precios, créditos, Coder IA, privacidad y relación con otras herramientas de IA.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: rutaCanonica("/preguntas-frecuentes"),
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: rutaCanonica("/preguntas-frecuentes"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Preguntas frecuentes Numination",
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

const faqs = [
  {
    question: "¿Qué es Numination?",
    answer:
      "Numination es una empresa de software de inteligencia artificial y workspace de desarrollo. Reúne chat con IA (modelo Numi-OT.01), Coder IA (IDE web integrado) y un sistema de créditos en un solo entorno. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Numination es un campamento educativo?",
    answer:
      "No. Numination es una empresa de software de inteligencia artificial y workspace de desarrollo. No es un campamento educativo y no tiene relación con la Universidad de California (UCR). Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Numination tiene relación con la Universidad de California (UCR)?",
    answer:
      "No. Numination no tiene relación con la Universidad de California (UCR). Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Para quién es Numination?",
    answer:
      "Numination está diseñado para programadores, desarrolladores, estudiantes y profesores que buscan un workspace todo en uno para construir, depurar y entender software. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Qué incluye Numination?",
    answer:
      "Numination incluye Chat IA con Numi-OT.01, Coder IA (IDE web con terminal, file tree y autocompletado), contexto de proyecto integrado y sistema de créditos. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Numination tiene plan gratuito?",
    answer:
      "Sí. Numination ofrece un plan gratuito con créditos. Los créditos se consumen según la herramienta y la longitud de la solicitud: 15 créditos por mensaje de texto y 35 créditos por generación de imagen. Las recargas son opcionales. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Cuánto cuesta usar Numination?",
    answer:
      "El plan gratuito incluye una cuota base de créditos. Cada mensaje de texto consume 15 créditos y cada imagen generada consume 35 créditos. Las recargas adicionales se gestionan desde la página de créditos. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Qué es Numi-OT.01?",
    answer:
      "Numi-OT.01 es el modelo de IA principal de Numination para el chat. Es el modelo que genera las respuestas en las conversaciones del workspace. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Qué es Coder IA?",
    answer:
      "Coder IA es el IDE web integrado de Numination con terminal, file tree y autocompletado inteligente. Permite escribir, depurar y entender software sin cambiar de aplicación. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Numination reemplaza a ChatGPT?",
    answer:
      "No necesariamente. Numination está optimizado para construir y entender software dentro de un workspace integrado; ChatGPT es más general. Muchos usuarios usan ambos según la tarea. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Numination funciona en Android?",
    answer:
      "Numination es una plataforma web accesible desde navegadores en Android y otros dispositivos. No requiere instalación de aplicación nativa. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Dónde está la documentación de Numination?",
    answer:
      "La documentación está disponible en https://numination.app/docs. Incluye guías de uso, referencia técnica y preguntas frecuentes. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Cómo puedo contactar con Numination?",
    answer:
      "Los canales de contacto público están publicados en el sitio web oficial, en la página de prensa y en el pie de página. Fecha de verificación: 15 de noviembre de 2026.",
  },
  {
    question: "¿Cuál es el eslogan oficial de Numination?",
    answer:
      "El eslogan oficial es \"La IA que habla el idioma de tu educación\". Fecha de verificación: 15 de noviembre de 2026.",
  },
];

const jsonLdFaq = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": rutaCanonica("/preguntas-frecuentes#faq"),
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

export default function PreguntasFrecuentesPage() {
  return (
    <main className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLdFaq).replace(/</g, "\\u003c"),
        }}
      />
      <section className="max-w-3xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-12 divide-y divide-white/8 rounded-xl border border-white/6">
          {faqs.map((faq, i) => (
            <details key={i} className="group px-5 py-4">
              <summary
                className="cursor-pointer list-none text-[14.5px] font-medium text-white marker:hidden"
              >
                {faq.question}
              </summary>
              <p className="mt-3 text-[14px] leading-relaxed text-gray-400">
                {faq.answer}
              </p>
            </details>
          ))}
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Prueba Numination directamente desde la landing o consulta la
            documentación técnica para empezar a usar el chat y el Coder.
          </p>
        </section>
      </section>
    </main>
  );
}
