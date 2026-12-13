import { ArrowRight } from "lucide-react";
import { urls } from "@/app/shared/lib/urls";

export function Descargas() {
  return (
    <section
      id="descarga"
      className="mx-auto mt-space-lg w-full max-w-7xl px-margin py-space-xl"
    >
      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-xl bg-surface-container-lowest/75 px-space-lg py-14 text-center shadow-xl backdrop-blur-xl md:px-space-xl">
        <span className="font-label-md text-label-md uppercase tracking-widest text-primary-container">
          02 / Descargas
        </span>
        <h2 className="mt-space-sm font-headline-lg text-headline-lg leading-tight text-on-surface">
          ¿Quieres usar Numination
          <span className="block text-primary-container">
            en tu computador o celular?
          </span>
        </h2>
        <p className="mx-auto mt-space-md max-w-xl font-body-lg text-body-lg text-on-surface-variant">
          Todas las plataformas, en un solo lugar.
        </p>

        <div className="relative mt-space-xl inline-flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full bg-primary-container/30 blur-3xl"
          />
          <a
            href={urls.downloads}
            className="group inline-flex min-h-[64px] min-w-[320px] items-center justify-center gap-space-md rounded-download bg-primary-container px-space-xl font-headline-sm text-headline-sm text-on-primary shadow-[0_12px_32px_-8px_rgba(0,74,198,0.45)] transition-all duration-300 hover:bg-primary hover:shadow-[0_20px_44px_-8px_rgba(0,74,198,0.65)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-container/30 motion-reduce:transition-none md:min-h-[72px]"
          >
            <span>Ir a descargas</span>
            <ArrowRight
              size={26}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            />
          </a>
        </div>

        <p className="mt-space-lg font-label-md text-label-md text-outline">
          Windows · Linux · Android · iOS
        </p>
      </div>
    </section>
  );
}
