import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "¿Qué es Numination AI?";
const PAGE_DESCRIPTION = "Numination es una plataforma de IA y workspace para desarrollo, no un campamento educativo. Descubre nuestras herramientas de IA, Coder integrado y sistema de créditos.";

const faqs = [
  {
    question: "¿Numination es un campamento?",
    answer: "No, Numination es una plataforma de software y workspace para desarrollo. No es un campamento educativo ni tiene relación con campus universitarios."
  },
  {
    question: "¿Qué incluye Numination?",
    answer: "Numination incluye Chat IA con Numi-OT.01, Coder IA (IDE web con terminal y file tree), sistema de créditos transparente y contexto de proyecto integrado."
  },
  {
    question: "¿Para quién es Numination?",
    answer: "Numination está diseñado para programadores y desarrolladores que buscan un workspace todo en uno para construir, depurar y entender software."
  }
];

const features = [
  "Chat IA: Asistente conversacional impulsado por Numi-OT.01",
  "Coder IA: IDE web integrado con terminal, file tree y autocompletado inteligente",
  "Sistema de créditos: Plan gratuito con recargas según necesidad",
  "Contexto de proyecto: Entiende tu código y proporciona ayuda contextual",
  "Multiplataforma: Accesible desde Android y Web"
];

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/que-es-numination",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/que-es-numination",
    siteName: "Numination",
    images: [
      { url: "/og-image.png", width: 1200, height: 630, alt: "Numination IA" }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-image.png"]
  }
};

export default function QueEsNuminationPage() {
  return (
    <main className="relative">
      <h1 className="sr-only">{PAGE_TITLE}</h1>
      <section className="max-w-4xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8">{PAGE_TITLE}</h2>
        <p className="text-lg mb-8">{PAGE_DESCRIPTION}</p>

        <section className="mb-12">
          <h3 className="text-2xl font-semibold mb-4">Preguntas frecuentes</h3>
          {faqs.map((faq, i) => (
            <div key={i} className="mb-4">
              <h4 className="font-medium">{faq.question}</h4>
              <p>{faq.answer}</p>
            </div>
          ))}
        </section>

        <section>
          <h3 className="text-2xl font-semibold mb-4">Características</h3>
          <ul className="list-disc pl-6 space-y-2">
            {features.map((feature, i) => (
              <li key={i}>{feature}</li>
            ))}
          </ul>
        </section>
      </section>
    </main>
  );
}
