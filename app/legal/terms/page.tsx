import type { Metadata } from "next";
import { LegalLayout } from "../components/LegalLayout";
import { termsDocument } from "../lib/legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms and conditions governing access to and use of the Numination platform.",
  alternates: { canonical: "https://numination.app/legal/terms" },
  openGraph: {
    title: "Terms of Use",
    description: "Terms and conditions governing access to and use of the Numination platform.",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination" }],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Use",
    description: "Terms and conditions governing access to and use of the Numination platform.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
};

export default function TermsPage() {
  return <LegalLayout document={termsDocument} />;
}