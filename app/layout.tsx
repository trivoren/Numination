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
  title: "Numination: IA para chatear y programar",
  description: "Numination reúne chat con IA, Coder y contexto de proyecto en un mismo lugar.",
  openGraph: { siteName: "Numination", type: "website", locale: "es_CO" },
  icons: { icon: "/favicon.ico", shortcut: "/favicon.ico" },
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
      <body className="bg-surface font-body-md text-body-md text-on-surface">
        {children}
      </body>
    </html>
  );
}