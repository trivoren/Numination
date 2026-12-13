import { FolderCog, MessageSquare, SquareCode, Zap } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Chat IA",
    description:
      "Conversaciones técnicas rápidas con respuestas claras, bloques de código limpios y razonamiento continuo.",
  },
  {
    icon: SquareCode,
    title: "Coder IA",
    description:
      "IDE web con árbol de archivos y autocompletado asistido en tiempo real.",
  },
  {
    icon: FolderCog,
    title: "Contexto de proyecto",
    description:
      "Indexación inteligente de tu repositorio para que cada respuesta entienda tu arquitectura completa.",
  },
  {
    icon: Zap,
    title: "Sistema de créditos",
    description:
      "Consumo transparente por uso real sin sorpresas. Empieza con 2.000 créditos gratuitos al instante.",
  },
];

export function QueEs() {
  return (
    <div id="producto">
      <section
        id="que-es"
        className="mx-auto w-full max-w-7xl px-margin py-space-xl"
      >
        <div className="mb-space-xl flex flex-col justify-between gap-space-md md:flex-row md:items-end">
          <div>
            <span className="font-label-md text-label-md uppercase text-primary-container">
              01 / Arquitectura
            </span>
            <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
              Qué es Numination
            </h2>
          </div>
          <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
            Un espacio unificado diseñado para eliminar la fricción entre
            pensar, programar y mantener el contexto vivo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl bg-surface-container-lowest/70 p-space-lg shadow-sm backdrop-blur-xl transition-all hover:shadow-md"
              >
                <div className="mb-space-md flex h-10 w-10 items-center justify-center rounded-lg bg-primary-fixed text-primary-container">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {feature.title}
                </h3>
                <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
