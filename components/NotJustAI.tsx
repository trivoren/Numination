"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, fadeUp } from "./ui/Reveal";

const items = [
  {
    tag: "IA",
    title: "Resuelve, analiza y transforma ideas.",
    body: "Numi entiende el contexto del proyecto antes de responder. No genera por generar — trabaja con lo que ya existe.",
  },
  {
    tag: "WORKSPACE",
    title: "Organiza conversaciones, proyectos y trabajo.",
    body: "Chats, proyectos, memoria y archivos viven en el mismo lugar. El contexto no se pierde entre pestañas.",
  },
  {
    tag: "SHELL",
    title: "Un entorno pensado alrededor de lo que necesitas hacer.",
    body: "La interfaz se adapta al problema: analizar, construir, refactorizar, aprender. No al revés.",
  },
];

export function NotJustAI() {
  return (
    <section id="producto" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            No es solo una conversación
          </p>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            No es solo una conversación.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/50">
            Numination está diseñado para que la IA forme parte de tu espacio
            de trabajo, no solamente de una caja de chat.
          </p>
        </Reveal>

        <RevealGroup className="mt-16 grid gap-4 sm:grid-cols-3">
          {items.map((item) => (
            <motion.div
              key={item.tag}
              variants={fadeUp}
              className="group glass relative overflow-hidden rounded-2xl p-6 transition-colors hover:border-white/12"
            >
              <div className="mb-4 inline-flex items-center rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-white/50">
                {item.tag}
              </div>
              <h3 className="text-[15.5px] font-medium leading-snug text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-white/50">
                {item.body}
              </p>
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-16 -right-16 h-32 w-32 rounded-full bg-accent/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              />
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
