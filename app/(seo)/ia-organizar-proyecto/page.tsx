import type { Metadata } from "next";
import SeoLayout from "../components/SeoLayout";
import { SeoHero } from "../components/SeoHero";
import { SeoSection, SeoStepList, SeoBulletList } from "../components/SeoSection";
import { SeoFaq } from "../components/SeoFaq";
import { SeoCta } from "../components/SeoCta";
import { getPageContent, getPageMetadata, getPageJsonLd } from "../lib/seo-content";

const slug = "ia-organizar-proyecto";
const content = getPageContent(slug)!;

export const metadata: Metadata = getPageMetadata(slug);
const jsonLd = getPageJsonLd(slug);

export default function Page() {
  return (
    <SeoLayout metadata={metadata} jsonLd={jsonLd}>
      <SeoHero title={content.h1} description={content.intro[0]} />
      <SeoSection heading="En dos palabras">
        <p>{content.intro[1]}</p>
      </SeoSection>
      <SeoSection id="pasos" heading="Arquitectura que escala">
        <SeoStepList steps={content.steps} />
      </SeoSection>
      <SeoSection id="buenas-practicas" heading="Convenciones que evitan caos">
        <SeoBulletList items={content.tips} />
      </SeoSection>
      <SeoSection id="como-ayuda" heading="Cómo ayuda Numination">
        <p>{content.numinationHelp}</p>
      </SeoSection>
      <SeoFaq items={content.faq} />
      <SeoCta />
    </SeoLayout>
  );
}