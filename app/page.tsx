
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


const PAGE_TITLE = "La IA para quienes resuelven problemas | Numination";
const PAGE_DESCRIPTION =
  "Convierte preguntas, ideas y problemas en software que funciona. Numination reúne chat, código y contexto real en un solo workspace con IA. Empieza gratis.";

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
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
        alt: "Numination IA",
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
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://numination.app/#software",
      name: "Numination",
      url: "https://numination.app",
      operatingSystem: "Web",
      applicationCategory: "DeveloperApplication",
      description: "Workspace de inteligencia artificial para desarrollar, depurar y entender software con Chat y Coder.",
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
              El agente para Android. One workspace. One AI. One context.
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
