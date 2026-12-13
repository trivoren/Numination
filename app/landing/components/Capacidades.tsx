import {
  BellRing,
  BrainCircuit,
  LayoutDashboard,
  LayoutGrid,
  MessagesSquare,
  SlidersHorizontal,
} from "lucide-react";

const capabilities = [
  {
    icon: MessagesSquare,
    title: "Conversaciones",
    description:
      "Hilos ordenados con historial completo, búsqueda rápida y exportación directa.",
    className: "md:col-span-2",
  },
  {
    icon: LayoutGrid,
    title: "Proyectos",
    description: "Agrupa archivos, reglas y contexto por cada repositorio.",
    className: "",
  },
  {
    icon: BrainCircuit,
    title: "Memoria",
    description:
      "Recuerda tus preferencias técnicas y convenciones de código.",
    className: "",
  },
  {
    icon: SlidersHorizontal,
    title: "Modos de IA",
    description:
      "Alterna entre Chat rápido y Coder profundo según la tarea.",
    className: "",
  },
  {
    icon: BellRing,
    title: "Notificaciones",
    description:
      "Alertas discretas cuando terminan procesos largos o compilaciones.",
    className: "",
  },
  {
    icon: LayoutDashboard,
    title: "Workspace",
    description: "Paneles adaptables con editor y vista previa.",
    className: "md:col-span-3",
  },
];

export function Capacidades() {
  return (
    <section
      id="caracteristicas"
      className="mx-auto w-full max-w-7xl px-margin py-space-xl"
    >
      <div className="mb-space-xl">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          05 / Capacidades
        </span>
        <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
          Diseñado para el enfoque
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-gutter md:grid-cols-3">
        {capabilities.map((capability) => {
          const Icon = capability.icon;
          return (
            <div
              key={capability.title}
              className={`rounded-xl bg-surface-container-lowest/75 p-space-lg shadow-sm backdrop-blur-xl ${capability.className}`}
            >
              <Icon
                size={24}
                aria-hidden="true"
                className="text-primary-container"
              />
              <h3 className="mt-space-sm font-headline-sm text-headline-sm text-on-surface">
                {capability.title}
              </h3>
              <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">
                {capability.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
