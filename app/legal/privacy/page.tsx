import type { Metadata } from "next";
import { LegalLayout } from "../components/LegalLayout";
import { privacyDocument } from "../lib/legal";

export const metadata: Metadata = {
  alternates: { canonical: "https://numination.app/legal/privacy" },
  title: "Política de privacidad · Numination",
  description: "Cómo Numination recoge, usa y protege tus datos personales.",
};

export default function PrivacyPage() {
  return <LegalLayout document={privacyDocument} />;
}