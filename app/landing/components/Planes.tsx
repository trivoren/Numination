import { urls } from "@/app/shared/lib/urls";

export function Planes() {
  return (
    <section
      id="planes"
      className="mx-auto w-full max-w-7xl px-margin py-space-xl"
    >
      <div className="mx-auto max-w-4xl rounded-xl bg-surface-container-lowest/85 p-space-xl text-center shadow-xl backdrop-blur-xl">
        <h2 className="font-headline-lg text-headline-lg text-on-surface">
          Empieza gratis. Crece cuando lo necesites.
        </h2>
        <p className="mx-auto mt-space-sm max-w-xl font-body-lg text-body-lg text-on-surface-variant">
          Comienza con 2.000 créditos y elige el plan que se ajuste a tu ritmo.
        </p>
        <div className="mt-space-lg flex flex-wrap items-center justify-center gap-space-md">
          <a
            href={urls.chatPlans}
            className="inline-flex items-center rounded-full bg-primary-container px-space-lg py-space-sm font-body-md text-body-md text-on-primary shadow-md transition-colors hover:bg-primary"
          >
            Ver planes
          </a>
          <a
            href={urls.chat}
            className="inline-flex items-center rounded-full bg-surface-container-high px-space-lg py-space-sm font-body-md text-body-md text-on-surface transition-colors hover:bg-surface-container-highest"
          >
            Empezar gratis
          </a>
        </div>
      </div>
    </section>
  );
}
