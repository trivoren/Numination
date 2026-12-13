const columns = [
  "Plataforma",
  "Tipo",
  "IDE integrado",
  "Contexto de proyecto",
  "Plan gratuito",
  "Ideal para",
];

const rows = [
  {
    platform: "Numination",
    type: "Chat + IDE + Contexto",
    ide: "Sí",
    context: "Nativo y persistente",
    freePlan: "2.000 créditos",
    ideal: "Construir y resolver proyectos",
    highlighted: true,
  },
  {
    platform: "ChatGPT",
    type: "Chat general",
    ide: "No",
    context: "Limitado a sesión",
    freePlan: "Consultar",
    ideal: "Consultas generales",
    highlighted: false,
  },
  {
    platform: "Claude",
    type: "Chat y redacción",
    ide: "No",
    context: "Por archivos adjuntos",
    freePlan: "Consultar",
    ideal: "Análisis de texto y código",
    highlighted: false,
  },
  {
    platform: "Gemini",
    type: "Asistente multimodal",
    ide: "No",
    context: "Integración externa",
    freePlan: "Consultar",
    ideal: "Ecosistema Google",
    highlighted: false,
  },
  {
    platform: "Perplexity",
    type: "Buscador IA",
    ide: "No",
    context: "No",
    freePlan: "Consultar",
    ideal: "Investigación web",
    highlighted: false,
  },
];

export function Comparativa() {
  return (
    <section
      id="workspace"
      className="mx-auto w-full max-w-7xl px-margin py-space-xl"
    >
      <div className="mb-space-lg">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          03 / Comparativa
        </span>
        <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
          Por qué elegir Numination
        </h2>
      </div>

      <div
        role="region"
        aria-label="Comparativa de plataformas"
        tabIndex={0}
        className="w-full overflow-x-auto rounded-xl bg-surface-container-lowest/75 shadow-md backdrop-blur-xl"
      >
        <table className="w-full min-w-[700px] border-collapse text-left [&_td]:px-space-sm [&_th]:px-space-sm lg:[&_td]:px-space-md lg:[&_th]:px-space-md">
          <thead>
            <tr className="bg-surface-container-low">
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="p-space-md font-label-md text-label-md text-on-surface-variant"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-body-md text-body-md">
            {rows.map((row, index) => (
              <tr
                key={row.platform}
                className={
                  row.highlighted
                    ? "bg-primary-container text-on-primary"
                    : index % 2 === 1
                      ? "bg-surface-container-lowest/60 text-on-surface"
                      : "bg-surface-container-low/60 text-on-surface"
                }
              >
                <th
                  scope="row"
                  className={`p-space-md text-left ${
                    row.highlighted
                      ? "font-headline-sm text-headline-sm"
                      : "font-medium"
                  }`}
                >
                  {row.platform}
                </th>
                <td
                  className={`p-space-md ${
                    row.highlighted ? "" : "text-on-surface-variant"
                  }`}
                >
                  {row.type}
                </td>
                <td
                  className={`p-space-md ${
                    row.highlighted ? "" : "text-on-surface-variant"
                  }`}
                >
                  {row.ide}
                </td>
                <td
                  className={`p-space-md ${
                    row.highlighted ? "" : "text-on-surface-variant"
                  }`}
                >
                  {row.context}
                </td>
                <td
                  className={`p-space-md ${
                    row.highlighted
                      ? "font-label-lg text-label-lg"
                      : "text-on-surface-variant"
                  }`}
                >
                  {row.freePlan}
                </td>
                <td
                  className={`p-space-md ${
                    row.highlighted ? "" : "text-on-surface-variant"
                  }`}
                >
                  {row.ideal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
