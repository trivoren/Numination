import type { Metadata } from "next";
import SeoLayout from "../components/SeoLayout";
import { SeoHero } from "../components/SeoHero";
import { SeoSection, SeoIntro, SeoStepList, SeoPrerequisites, SeoExample, SeoMistakes, SeoNuminationHelp } from "../components/SeoSection";
import { SeoFaq, generateFaqJsonLd } from "../components/SeoFaq";
import { SeoCta } from "../components/SeoCta";
import { getPageContent, getPageMetadata, getPageJsonLd } from "../lib/seo-content";

const slug = "ia-estudiar-programacion";
const content = getPageContent(slug)!;

export const metadata: Metadata = getPageMetadata(slug);

const jsonLd = getPageJsonLd(slug);

export default function Page() {
  return (
    <SeoLayout metadata={metadata} jsonLd={jsonLd}>
      <SeoHero title={content.h1} description={content.intro[0]} />
      <SeoSection id="intro" heading="En dos palabras">
        <SeoIntro>{content.intro[1]}</SeoIntro>
      </SeoSection>
      <SeoSection id="prerequisitos" heading="Antes de empezar">
        <SeoPrerequisites items={content.prerequisites} />
      </SeoSection>
      <SeoSection id="pasos" heading="Cómo estudiar programación con IA en 6 pasos">
        <SeoStepList steps={content.steps} />
      </SeoSection>
      <SeoSection id="ejemplo" heading="Ejemplo concreto">
        <SeoExample prompt={content.examplePrompt} />
      </SeoSection>
      <SeoSection id="errores" heading="Errores comunes y cómo evitarlos">
        <SeoMistakes mistakes={content.mistakes} />
      </SeoSection>
      <SeoSection id="como-ayuda" heading="Cómo ayuda Numination">
        <SeoNuminationHelp text={content.numinationHelp} />
      </SeoSection>
      <SeoFaq items={content.faq} />
      <SeoCta />
    </SeoLayout>
  );
}