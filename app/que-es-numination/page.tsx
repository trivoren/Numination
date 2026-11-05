const Metadata = require("next").Metadata;
const Link = require("next/link").default;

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

const metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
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

module.exports = { metadata, faqs, features };