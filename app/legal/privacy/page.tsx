import type { Metadata } from "next";
import { LegalLayout } from "../components/LegalLayout";
import { privacyDocument } from "../lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Numination collects, uses, and protects your personal data.",
  alternates: { canonical: "https://numination.app/legal/privacy" },
  openGraph: {
    title: "Privacy Policy",
    description: "How Numination collects, uses, and protects your personal data.",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination" }],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy",
    description: "How Numination collects, uses, and protects your personal data.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
};

export default function PrivacyPage() {
  return <LegalLayout document={privacyDocument} />;
}