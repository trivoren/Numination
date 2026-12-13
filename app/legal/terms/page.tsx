import type { Metadata } from "next";
import { LegalLayout } from "../components/LegalLayout";
import { termsDocument } from "../lib/legal";

export const metadata: Metadata = {
  alternates: { canonical: "https://numination.app/legal/terms" },
  title: "Términos de uso · Numination",
  description:
    "Los términos que regulan el acceso y el uso de la plataforma Numination.",
};

export default function TermsPage() {
  return <LegalLayout document={termsDocument} />;
}