import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { LaunchCountdown } from "@/components/LaunchCountdown";
import { MockupApp } from "@/components/MockupApp";
import { DownloadButton } from "@/components/DownloadButton";
import { NotJustAI } from "@/components/NotJustAI";
import { ProblemSection } from "@/components/ProblemSection";
import { Features } from "@/components/Features";
import { Experience } from "@/components/Experience";
import { ChatWorkspace } from "@/components/ChatWorkspace";
import { Philosophy } from "@/components/Philosophy";
import { Audience } from "@/components/Audience";
import { ProductPreview } from "@/components/ProductPreview";
import { Future } from "@/components/Future";
import { FAQ } from "@/components/FAQ";
import { FinalCTA } from "@/components/FinalCTA";
import { Footer } from "@/components/Footer";

const LOGIN_URL = "/auth/login";

const PAGE_TITLE = "Numination: workspace de IA para desarrollar software";
const PAGE_DESCRIPTION =
  "Numination es un workspace de desarrollo con inteligencia artificial que reúne chat, código y contexto de proyecto en un solo entorno. Chat IA con Numi-OT.01, Coder IA integrado y sistema de créditos. Empieza gratis.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Numination IA workspace de desarrollo",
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
    creator: "@numination",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://numination.app/#organization",
      name: "Numination AI",
      legalName: "Trivoren",
      url: "https://numination.app",
      description: "Plataforma de IA y workspace de desarrollo para construir, depurar y entender software con Chat y Coder integrado.",
      logo: {
        "@type": "ImageObject",
        url: "https://numination.app/logo.png",
        width: 512,
        height: 512,
      },
      sameAs: [
        "https://x.com/numination",
        "https://linkedin.com/company/numination",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://numination.app/#website",
      name: "Numination AI",
      url: "https://numination.app",
      description: "Workspace de IA para desarrollo de software con Chat y Coder integrado.",
      publisher: {
        "@id": "https://numination.app/#organization",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://numination.app/#software",
      name: "Numination",
      url: "https://numination.app",
      operatingSystem: "Web",
      applicationCategory: "DeveloperApplication",
      description: "Workspace de inteligencia artificial para desarrollar, depurar y entender software con Chat y Coder integrado.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      author: {
        "@type": "Organization",
        name: "Trivoren",
        url: "https://numination.app",
      },
      publisher: {
        "@id": "https://numination.app/#organization",
      },
    },
    {
      "@type": "Brand",
      name: "Numination",
      description: "Plataforma de IA y workspace de desarrollo para construir, depurar y entender software.",
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="relative">
        <Navbar />

        {/* HERO */}
        <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid-bg opacity-40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.18),transparent)]"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-white/50">
                AI · Workspace · Shell
              </div>
              <h1 className="text-balance text-[40px] font-semibold leading-[1.05] tracking-tight text-white sm:text-[64px]">
                La IA para quienes
                <br />
                resuelven problemas.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-balance text-[15.5px] leading-relaxed text-white/55">
                Numination es un workspace de desarrollo con IA, diseñado para
                construir, depurar y entender software desde un solo entorno.
                Numi entiende el proyecto, el contexto y la intención — no solo
                el prompt.
              </p>

              <p className="mx-auto mt-3 max-w-xl text-balance text-[13.5px] leading-relaxed text-white/40">
                Plataforma de IA para programadores, estudiantes y profesores.
                Plan gratuito con créditos. Sin campamento educativo. Sin relación con la Universidad de California (UCR).
              </p>

              <div className="mx-auto mt-8 w-full max-w-xl">
                <LaunchCountdown />
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={LOGIN_URL}
                  className="nm-primary-cta rounded-xl px-5 py-3 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.99]"
                >
                  Probar Numination
                </a>
                <DownloadButton />
                <a
                  href="#producto"
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/80 transition-colors hover:border-white/20 hover:text-white"
                >
                  Ver cómo funciona
                </a>
              </div>
            </div>

            <div className="relative mt-16 sm:mt-20">
              <MockupApp />
              <div className="mt-5 text-center text-[12px] tracking-[0.2em] text-white/35">
                Numi is the key.
              </div>
            </div>
          </div>
        </section>

        {/* QUÉ ES NUMINATION - Definición directa y citable */}
        <section id="que-es" className="py-20 border-y border-white/6">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-3xl font-bold mb-6">¿Qué es Numination?</h2>
            <p className="text-lg text-gray-300 mb-8">
              Numination es una empresa de software de inteligencia artificial y
              workspace de desarrollo. Reúne en un solo entorno el chat con IA
              (modelo Numi-OT.01), un IDE web integrado (Coder IA) y un sistema
              de créditos para usar ambas herramientas. No es un campamento
              educativo y no tiene relación con la Universidad de California (UCR).
            </p>
            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <div className="p-4 rounded-xl border border-white/6 bg-white/3">
                <h3 className="text-lg font-semibold mb-2">Chat IA</h3>
                <p className="text-gray-400 text-sm">
                  Conversaciones con Numi-OT.01, historial de sesiones y memoria
                  de proyecto. Ideal para explicar conceptos, escribir código y
                  depurar sin cambiar de aplicación.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-white/6 bg-white/3">
                <h3 className="text-lg font-semibold mb-2">Coder IA</h3>
                <p className="text-gray-400 text-sm">
                  IDE web con terminal, file tree y autocompletado inteligente.
                  Entiende tus archivos y el contexto del proyecto para ayudarte
                  a construir y depurar software.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-white/6 bg-white/3">
                <h3 className="text-lg font-semibold mb-2">Contexto de proyecto</h3>
                <p className="text-gray-400 text-sm">
                  Los archivos, la terminal y la conversación comparten el mismo
                  workspace. El contexto no se pierde entre pestañas.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-white/6 bg-white/3">
                <h3 className="text-lg font-semibold mb-2">Sistema de créditos</h3>
                <p className="text-gray-400 text-sm">
                  Plan gratuito con créditos. Cada mensaje de texto consume 15
                  créditos y cada imagen 35 créditos. Recargas opcionales según
                  necesidad.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* COMPARATIVA HONESTA */}
        <section id="comparativa" className="py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <h2 className="text-3xl font-bold mb-6">Numination frente a otras herramientas</h2>
            <p className="text-gray-400 mb-8">
              Comparativa con criterios explícitos y los mismos para todas las
              opciones. Precios aproximados en USD, sujetos a cambios por cada
              proveedor.
            </p>
            <table className="w-full text-left text-sm border-collapse mb-8">
              <caption className="sr-only">Comparativa de herramientas de IA para desarrollo</caption>
              <thead className="bg-white/3">
                <tr>
                  <th className="px-4 py-3 font-medium text-white">Herramienta</th>
                  <th className="px-4 py-3 font-medium text-white">Tipo</th>
                  <th className="px-4 py-3 font-medium text-white">IDE integrado</th>
                  <th className="px-4 py-3 font-medium text-white">Contexto de proyecto</th>
                  <th className="px-4 py-3 font-medium text-white">Plan gratuito</th>
                  <th className="px-4 py-3 font-medium text-white">Ideal para</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                <tr className="bg-blue-500/5">
                  <td className="px-4 py-4 font-medium text-white">Numination</td>
                  <td className="px-4 py-4 text-gray-400">Workspace de desarrollo con IA</td>
                  <td className="px-4 py-4 text-gray-400">Sí (Coder IA)</td>
                  <td className="px-4 py-4 text-gray-400">Sí</td>
                  <td className="px-4 py-4 text-gray-400">Sí, con créditos</td>
                  <td className="px-4 py-4 text-gray-400">Construir y entender software en un solo entorno</td>
                </tr>
                <tr>
                  <td className="px-4 py-4 font-medium text-white">ChatGPT</td>
                  <td className="px-4 py-4 text-gray-400">Chat de IA general</td>
                  <td className="px-4 py-4 text-gray-400">No</td>
                  <td className="px-4 py-4 text-gray-400">Parcial</td>
                  <td className="px-4 py-4 text-gray-400">Sí, desde ~$20/mes Plus</td>
                  <td className="px-4 py-4 text-gray-400">Consultas generales y estudio puntual</td>
                </tr>
                <tr>
                  <td className="px-4 py-4 font-medium text-white">Claude</td>
                  <td className="px-4 py-4 text-gray-400">Chat de IA general</td>
                  <td className="px-4 py-4 text-gray-400">No</td>
                  <td className="px-4 py-4 text-gray-400">Parcial</td>
                  <td className="px-4 py-4 text-gray-400">Sí, desde ~$20/mes Pro</td>
                  <td className="px-4 py-4 text-gray-400">Analizar documentos extensos</td>
                </tr>
                <tr>
                  <td className="px-4 py-4 font-medium text-white">Gemini</td>
                  <td className="px-4 py-4 text-gray-400">Chat de IA general</td>
                  <td className="px-4 py-4 text-gray-400">No</td>
                  <td className="px-4 py-4 text-gray-400">Parcial</td>
                  <td className="px-4 py-4 text-gray-400">Sí, desde ~$20/mes AI Pro</td>
                  <td className="px-4 py-4 text-gray-400">Ecosistema Google Workspace</td>
                </tr>
                <tr>
                  <td className="px-4 py-4 font-medium text-white">Perplexity</td>
                  <td className="px-4 py-4 text-gray-400">Búsqueda conversacional</td>
                  <td className="px-4 py-4 text-gray-400">No</td>
                  <td className="px-4 py-4 text-gray-400">No</td>
                  <td className="px-4 py-4 text-gray-400">Sí, desde ~$20/mes Pro</td>
                  <td className="px-4 py-4 text-gray-400">Investigar con fuentes citadas</td>
                </tr>
              </tbody>
            </table>
            <p className="text-sm text-gray-500">
              Fuentes: sitios oficiales de cada proveedor, fecha de consulta
              15 de noviembre de 2026. Los precios son aproximados y sujetos a
              cambios.
            </p>
          </div>
        </section>

        <NotJustAI />
        <ProblemSection />
        <Features />
        <Experience />
        <ChatWorkspace />
        <Philosophy />
        <Audience />
        <ProductPreview />
        <Future />
        <FAQ />
        <FinalCTA />
        <Footer />
      </main>
    </>
  );
}
