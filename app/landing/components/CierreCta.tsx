import { urls } from "@/app/shared/lib/urls";

export function CierreCta() {
  return (
    <section className="mx-auto w-full max-w-7xl px-margin py-space-xl">
      <div className="rounded-xl bg-surface-container-lowest/85 p-space-xl text-center shadow-xl backdrop-blur-xl">
        <h2 className="font-headline-lg text-headline-lg text-on-surface">
          ¿Listo para resolver?
        </h2>
        <p className="mx-auto mt-space-sm max-w-xl font-body-lg text-body-lg text-on-surface-variant">
          Empieza hoy con 2.000 créditos gratuitos y lleva tu flujo de trabajo
          al siguiente nivel.
        </p>
        <div className="mt-space-lg flex flex-wrap items-center justify-center gap-space-md">
          <a
            href={urls.chat}
            className="inline-flex items-center rounded-full bg-primary-container px-space-lg py-space-sm font-body-md text-body-md text-on-primary shadow-md transition-colors hover:bg-primary"
          >
            Empezar gratis
          </a>
          <a
            href={urls.downloads}
            className="inline-flex items-center rounded-full bg-surface-container-high px-space-lg py-space-sm font-body-md text-body-md text-on-surface transition-colors hover:bg-surface-container-highest"
          >
            Descargar
          </a>
        </div>
      </div>
    </section>
  );
}
