import { Lock, ShieldCheck, Trash2 } from "lucide-react";

const guarantees = [
  { icon: Lock, label: "Tus conversaciones se guardan." },
  { icon: ShieldCheck, label: "No se usan para entrenar modelos." },
  { icon: Trash2, label: "Puedes borrarlas cuando quieras." },
];

export function Privacidad() {
  return (
    <section className="mx-auto w-full max-w-7xl px-margin py-space-xl">
      <div className="rounded-xl bg-surface-container-lowest/80 p-space-xl shadow-md backdrop-blur-xl">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          07 / Privacidad
        </span>
        <h2 className="mb-space-lg mt-space-xs font-headline-md text-headline-md text-on-surface">
          Tu código y tus datos son tuyos
        </h2>
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
          {guarantees.map((guarantee) => {
            const Icon = guarantee.icon;
            return (
              <div
                key={guarantee.label}
                className="flex items-start gap-space-sm"
              >
                <Icon
                  size={24}
                  aria-hidden="true"
                  className="shrink-0 text-primary-container"
                />
                <p className="font-body-lg text-body-lg text-on-surface">
                  {guarantee.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
