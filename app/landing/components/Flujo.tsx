const steps = [
  {
    number: "01",
    title: "Pregunta",
    description:
      "Describe tu objetivo o pega el error directamente en el chat.",
  },
  {
    number: "02",
    title: "Análisis",
    description:
      "Numination cruza tu consulta con el contexto real de tu proyecto.",
  },
  {
    number: "03",
    title: "Trabajo",
    description: "Edita en el Coder IA y prueba sin salir.",
  },
  {
    number: "04",
    title: "Resultado",
    description: "Código limpio, verificado y listo para producción.",
  },
];

export function Flujo() {
  return (
    <section className="mx-auto w-full max-w-7xl px-margin py-space-xl">
      <div className="mb-space-xl">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          04 / Flujo de trabajo
        </span>
        <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
          De la idea al resultado
        </h2>
      </div>

      <div className="relative grid grid-cols-1 gap-gutter md:grid-cols-4">
        {steps.map((step) => (
          <div
            key={step.number}
            className="rounded-xl bg-surface-container-lowest/75 p-space-lg shadow-sm backdrop-blur-xl"
          >
            <span className="font-headline-lg text-headline-lg text-primary-container">
              {step.number}
            </span>
            <h3 className="mt-space-sm font-headline-md text-headline-md text-on-surface">
              {step.title}
            </h3>
            <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
