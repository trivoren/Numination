import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://numination.app"),
  title: {
    default: "Numination: IA para chatear y programar",
    template: "%s | Numination",
  },
  description: "Numination reúne chat con IA, Coder y contexto de proyecto en una sola app. Disponible en Windows, Linux, Android e iOS.",
  openGraph: {
    siteName: "Numination",
    type: "website",
    locale: "es_CO",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination en escritorio" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@numination",
    creator: "@numination",
  },
  icons: { icon: "/favicon.ico", shortcut: "/favicon.ico" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://numination.app" />
        <link rel="dns-prefetch" href="https://chat.numination.app" />
        <link rel="dns-prefetch" href="https://docs.numination.app" />
        <link rel="dns-prefetch" href="https://status.numination.app" />
      </head>
      <body className="bg-surface font-body-md text-body-md text-on-surface">
        {children}
      </body>
    </html>
  );
}