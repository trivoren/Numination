import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const SITE_URL = "https://numination.app";
const SITE_TITLE = "Numination | IA para desarrollo y programación";
const SITE_DESCRIPTION =
  "Numination es un workspace de desarrollo con IA diseñado para construir, depurar y entender software. Un solo entorno, contexto real y cero fricción.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Numination",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Inteligencia Artificial",
    "Chat IA",
    "Coder IA",
    "Desarrollo de software",
    "Numination",
  ],
  authors: [{ name: "Trivoren", url: SITE_URL }],
  creator: "Numination",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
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
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
    creator: "@numination",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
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

export const viewport: Viewport = {
  themeColor: "#f7f9fc",
  width: "device-width",
  initialScale: 1,
};

/**
 * Entidad global de marca. Se declara una sola vez en el layout raíz para que
 * buscadores y motores de respuesta (ChatGPT, Claude, Gemini, Perplexity)
 * resuelvan siempre el mismo @id y asocien las páginas a Numination.
 */
const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://numination.app/#organization",
      name: "Numination AI",
      legalName: "Trivoren",
      url: "https://numination.app",
      description: "Plataforma de IA y workspace para desarrollo",
      logo: {
        "@type": "ImageObject",
        url: "https://numination.app/logo.png",
        width: 512,
        height: 512,
      },
      sameAs: [
        "https://github.com/trivoren/Numination",
        "https://x.com/numination",
        "https://linkedin.com/company/numination",
      ],
    },
    {
      "@type": "WebSite",
      name: "Numination AI",
      url: "https://numination.app",
      description: "Plataforma de IA y workspace para desarrollo",
      publisher: {
        "@id": "https://numination.app/#organization",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://numination.app/#software",
      name: "Numination",
      description: "Workspace de IA para desarrollo de software con Chat y Coder",
      url: "https://numination.app",
      operatingSystem: "Web",
      applicationCategory: "DeveloperApplication",
      aggregator: "https://numination.app/#organization",
    },
    {
      "@type": "Brand",
      name: "Numination",
      description: "Plataforma de IA y workspace para desarrollo",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={manrope.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try { var savedTheme = localStorage.getItem("numination-theme"); if (!savedTheme) { var shared = document.cookie.split(";").map(function (p) { return p.trim(); }).find(function (p) { return p.indexOf("numination-theme=") === 0; }); if (shared) savedTheme = decodeURIComponent(shared.slice("numination-theme=".length)); } savedTheme = (savedTheme || "blanco").toLowerCase(); var aliases = { dark: "oscuro", light: "blanco", midnight: "medianoche", gray: "gris", grey: "gris", purple: "morado", violet: "morado" }; savedTheme = aliases[savedTheme] || savedTheme; var themes = ["oscuro", "medianoche", "gris", "blanco", "morado"]; document.documentElement.dataset.theme = themes.indexOf(savedTheme) >= 0 ? savedTheme : "blanco"; } catch (_) { document.documentElement.dataset.theme = "blanco"; }',
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
