import {
  Blocks,
  Brain,
  GraduationCap,
  Hammer,
  Palette,
} from "lucide-react";

const audiences = [
  { icon: Blocks, label: "Desarrolladores", className: "" },
  { icon: GraduationCap, label: "Estudiantes", className: "" },
  { icon: Palette, label: "Creadores", className: "" },
  { icon: Hammer, label: "Builders", className: "" },
  {
    icon: Brain,
    label: "Solucionadores",
    className: "col-span-2 sm:col-span-1",
  },
];

export function Comunidad() {
  return (
    <section className="mx-auto w-full max-w-7xl px-margin py-space-xl">
      <div className="mb-space-lg">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          06 / Comunidad
        </span>
        <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
          Para quién es
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-gutter sm:grid-cols-3 lg:grid-cols-5">
        {audiences.map((audience) => {
          const Icon = audience.icon;
          return (
            <div
              key={audience.label}
              className={`rounded-xl bg-surface-container-lowest/70 p-space-md text-center shadow-sm backdrop-blur-xl ${audience.className}`}
            >
              <Icon
                size={24}
                aria-hidden="true"
                className="mx-auto text-primary-container"
              />
              <p className="mt-space-xs font-headline-sm text-headline-sm text-on-surface">
                {audience.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
