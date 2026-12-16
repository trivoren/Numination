import type { Metadata } from "next";
import { Landing } from "./landing/Landing";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://numination.app/#organization",
      name: "Numination",
      url: "https://numination.app",
      logo: "https://numination.app/assets/img/imagen-desktop-linux.webp",
      email: "support@numination.app",
      sameAs: [],
    },
    {
      "@type": "WebSite",
      "@id": "https://numination.app/#website",
      url: "https://numination.app",
      name: "Numination",
      publisher: { "@id": "https://numination.app/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: "https://numination.app/search?q={search_term_string}" },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://numination.app/#software",
      name: "Numination",
      applicationCategory: "DeveloperApplication",
      operatingSystem: ["Windows", "Linux", "Android", "iOS"],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
      description: "Numination reúne chat con IA, Coder y contexto de proyecto en una sola app. Disponible en Windows, Linux, Android e iOS.",
      url: "https://numination.app/downloads",
    },
    {
      "@type": "FAQPage",
      "@id": "https://numination.app/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Qué es Numination?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Una plataforma que une chat con IA, un IDE y el contexto de tus proyectos.",
          },
        },
        {
          "@type": "Question",
          name: "¿Dónde puedo usarlo?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "En Windows, Linux, Android e iOS, con tu cuenta sincronizada.",
          },
        },
        {
          "@type": "Question",
          name: "¿Es gratis empezar?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí, recibes 2.000 créditos al crear tu cuenta.",
          },
        },
        {
          "@type": "Question",
          name: "¿Qué pasa con mi privacidad?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Tus conversaciones no se usan para entrenar modelos.",
          },
        },
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: "IA para chatear y programar",
  description: "IA para chatear y programar en una sola app. Chat con IA, Coder y contexto de proyecto unificados. Disponible en Windows, Linux, Android e iOS.",
  alternates: { canonical: "https://numination.app/" },
  openGraph: {
    title: "IA para chatear y programar",
    description: "IA para chatear y programar en una sola app. Chat con IA, Coder y contexto de proyecto unificados.",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination en escritorio" }],
    type: "website",
    locale: "es_CO",
  },
  twitter: {
    card: "summary_large_image",
    title: "IA para chatear y programar",
    description: "IA para chatear y programar en una sola app. Chat con IA, Coder y contexto de proyecto unificados.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
  other: {
    "business-profile-verification": "4R8kCllVLTgvLP9LgAeEeNkxzEBOMs0Y1a8qOQUHFeI",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Landing />
    </>
  );
}