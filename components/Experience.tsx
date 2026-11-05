"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, fadeUp } from "./ui/Reveal";

const stages = [
  {
    n: "01",
    title: "Llegas con un problema.",
    body: "Una idea, un bug, un informe, una refactorización.",
  },
  {
    n: "02",
    title: "Numi analiza el contexto.",
    body: "Proyecto, memoria, archivos, historial relevante.",
  },
  {
    n: "03",
    title: "Construyen la solución.",
    body: "No solo la respuesta — el trabajo alrededor.",
  },
  {
    n: "04",
    title: "Sigues trabajando.",
    body: "Todo queda dentro del workspace, listo para retomar.",
  },
  {
    n: "05",
    title: "El resultado queda organizado.",
    body: "Chats, proyectos y archivos en su sitio.",
  },
];

export function Experience() {
  return (
    <section id="workspace" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            La experiencia Numination
          </p>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            De pregunta a resultado.
          </h2>
        </Reveal>

        <RevealGroup className="mt-16 grid gap-3 md:grid-cols-5">
          {stages.map((s) => (
            <motion.div
              key={s.n}
              variants={fadeUp}
              className="glass relative rounded-2xl p-5"
            >
              <div className="mb-4 text-[11px] uppercase tracking-[0.2em] text-white/35">
                {s.n}
              </div>
              <h3 className="text-[14px] font-medium leading-snug text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/45">
                {s.body}
              </p>
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
