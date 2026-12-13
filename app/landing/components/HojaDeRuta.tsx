const milestones = [
  {
    eyebrow: "01 / Ahora",
    title: "Estamos construyendo",
    description:
      "Mejoras continuas en el Coder IA y sincronización instantánea.",
  },
  {
    eyebrow: "02 / Pronto",
    title: "Próximamente",
    description:
      "Colaboración en tiempo real para equipos y conectores directos con Git.",
  },
  {
    eyebrow: "03 / Futuro",
    title: "El siguiente paso",
    description:
      "Agentes autónomos de despliegue y pruebas automatizadas en la nube.",
  },
];

export function HojaDeRuta() {
  return (
    <section className="mx-auto w-full max-w-7xl px-margin py-space-xl">
      <div className="mb-space-lg">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          08 / Hoja de ruta
        </span>
        <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
          Hacia dónde vamos
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-gutter md:grid-cols-3">
        {milestones.map((milestone) => (
          <div
            key={milestone.eyebrow}
            className="rounded-xl bg-surface-container-lowest/75 p-space-lg shadow-sm backdrop-blur-xl"
          >
            <span className="font-label-md text-label-md text-primary-container">
              {milestone.eyebrow}
            </span>
            <h3 className="mt-space-xs font-headline-sm text-headline-sm text-on-surface">
              {milestone.title}
            </h3>
            <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">
              {milestone.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
