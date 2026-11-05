export default function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://numination.app/#organization",
        name: "Numination",
        url: "https://numination.app",
        logo: {
          "@type": "ImageObject",
          url: "https://numination.app/assets/img/logo-n.png",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://numination.app/#website",
        name: "Numination",
        url: "https://numination.app",
        publisher: {
          "@id": "https://numination.app/#organization",
        },
        inLanguage: "es",
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://numination.app/#software",
        name: "Numination",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web, Android",
        url: "https://numination.app",
        description:
          "Workspace de inteligencia artificial con Chat y Coder para construir, depurar y entender software.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "COP",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
