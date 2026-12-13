const questions = [
  {
    question: "¿Qué es Numination?",
    answer:
      "Es una plataforma unificada que combina chat con IA, un IDE web y gestión de contexto de proyecto.",
  },
  {
    question: "¿En qué se diferencia de otras herramientas?",
    answer:
      "No tienes que copiar y pegar código entre ventanas: el chat y el editor comparten el mismo contexto real.",
  },
  {
    question: "¿Dónde puedo usarlo?",
    answer:
      "En la web, Windows, Linux, Android e iOS con tu cuenta sincronizada.",
  },
  {
    question: "¿Cómo se descarga?",
    answer:
      "Desde la página de descargas, según tu sistema operativo, o desde la App Store en iOS.",
  },
  {
    question: "¿Qué pasa con mi privacidad?",
    answer:
      "Tus conversaciones se guardan para ti, no se usan para entrenar modelos y puedes borrarlas cuando quieras.",
  },
  {
    question: "¿Es gratis empezar?",
    answer: "Sí, recibes 2.000 créditos gratuitos al crear tu cuenta.",
  },
  {
    question: "¿Habrá soporte para otras plataformas?",
    answer:
      "Sí, seguimos ampliando compatibilidad y extensiones según las necesidades de la comunidad.",
    className: "md:col-span-2",
  },
];

export function Preguntas() {
  return (
    <section
      id="preguntas"
      className="mx-auto w-full max-w-7xl px-margin py-space-xl"
    >
      <div className="mb-space-xl">
        <span className="font-label-md text-label-md uppercase text-primary-container">
          09 / Preguntas frecuentes
        </span>
        <h2 className="mt-space-xs font-headline-lg text-headline-lg text-on-surface">
          Respuestas directas
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-gutter md:grid-cols-2">
        {questions.map((item) => (
          <div
            key={item.question}
            className={`rounded-xl bg-surface-container-lowest/75 p-space-lg shadow-sm backdrop-blur-xl ${item.className ?? ""}`}
          >
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              {item.question}
            </h3>
            <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
