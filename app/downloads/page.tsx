<<<<<<< Updated upstream
import type { Metadata } from "next";
import { urls } from "@/app/shared/lib/urls";
import s from "./downloads.module.css";
import { DownloadsClient } from "./DownloadsClient";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "¿Qué plataformas soporta Numination?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Windows 10/11, Linux (AppImage, .deb, .rpm), Android 10+ e iOS 16+.",
      },
    },
    {
      "@type": "Question",
      name: "¿Las actualizaciones son automáticas?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sí, Numination se actualiza solo. Siempre tendrás la última versión con mejoras de seguridad y nuevas funciones.",
      },
    },
    {
      "@type": "Question",
      name: "¿Puedo usar la misma cuenta en varios dispositivos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sí, inicia sesión con la misma cuenta en escritorio y móvil. Tus proyectos, chat y memoria se sincronizan.",
      },
    },
  ],
};

export const metadata: Metadata = {
  title: "Descargar IA para programar",
  description: "Descarga la app de IA para programar en Windows, Linux, Android e iOS. Actualizaciones automáticas y sincronización de cuenta entre dispositivos.",
  alternates: { canonical: "https://numination.app/downloads" },
  openGraph: {
    title: "Descargar IA para programar",
    description: "Descarga la app de IA para programar en Windows, Linux, Android e iOS.",
    images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: "Numination en escritorio" }],
    type: "website",
    locale: "es_CO",
  },
  twitter: {
    card: "summary_large_image",
    title: "Descargar IA para programar",
    description: "Descarga la app de IA para programar en Windows, Linux, Android e iOS.",
    images: ["/assets/img/imagen-desktop-linux.webp"],
  },
};

export default function DownloadsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={s.page}>
        <div className={s.lava} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>

        <header className={s.nav}>
          <a href="/" className={s.brand}>
            Numination
          </a>
          <nav aria-label="Principal">
            <a href="/#funciones">Funciones</a>
            <a href="/#planes">Planes</a>
            <a href="/#preguntas">Preguntas</a>
            <a href={urls.docs}>Docs</a>
          </nav>
          <a href={urls.chatLogin} className={s.pill}>
            Entrar
          </a>
        </header>

        <main>
          <section className={s.hero}>
            <h1>Descargas</h1>
            <p>Descarga la app de IA para programar: elige tu plataforma y empieza en segundos.</p>
          </section>

          <DownloadsClient />

          <section className={s.info}>
            <div className={s.infoCard}>
              <h3>Actualizaciones automáticas</h3>
              <p>
                Numination se actualiza solo. Siempre tendrás la última versión
                con mejoras de seguridad y nuevas funciones.
              </p>
            </div>
            <div className={s.infoCard}>
              <h3>Misma cuenta en todos lados</h3>
              <p>
                Inicia sesión con la misma cuenta en escritorio y móvil. Tus
                proyectos, chat y memoria se sincronizan.
              </p>
            </div>
            <div className={s.infoCard}>
              <h3>Código abierto</h3>
              <p>
                El cliente es open source. Puedes revisar el código, reportar
                issues o contribuir en GitHub.
              </p>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <strong>Numination</strong>
          <a href={urls.docs}>Documentación</a>
          <a href={urls.status}>Estado</a>
          <a href={`${urls.landing}/legal/privacy`}>Privacidad</a>
          <a href={`${urls.landing}/legal/terms`}>Términos</a>
        </footer>
      </div>
    </>
  );
}
=======
import { redirect } from "next/navigation";

export default function DownloadsRedirect() {
  redirect("/");
}
>>>>>>> Stashed changes
