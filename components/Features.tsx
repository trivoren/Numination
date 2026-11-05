"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, fadeUp } from "./ui/Reveal";

const features = [
  {
    title: "Conversaciones",
    body: "Mantén tus chats organizados y fáciles de recuperar. Numi propone el título inicial según lo que estás haciendo.",
    icon: "◇",
  },
  {
    title: "Proyectos",
    body: "Agrupa conversaciones y trabajo relacionado. Cada proyecto mantiene su propio contexto.",
    icon: "▣",
  },
  {
    title: "Memoria",
    body: "El contexto relevante acompaña tu trabajo a través de sesiones y proyectos.",
    icon: "◈",
  },
  {
    title: "Modos de IA",
    body: "Adapta la experiencia según lo que estás intentando resolver: analizar, construir, refactorizar.",
    icon: "◆",
  },
  {
    title: "Workspace",
    body: "Una interfaz diseñada para trabajar, no solamente para preguntar.",
    icon: "▤",
  },
  {
    title: "Notificaciones",
    body: "Mantén seguimiento de lo que importa sin perderte en el ruido.",
    icon: "◎",
  },
];

export function Features() {
  return (
    <section id="caracteristicas" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            Características
          </p>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            Todo tu trabajo. Un solo espacio.
          </h2>
        </Reveal>

        <RevealGroup className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              className="group glass relative overflow-hidden rounded-2xl p-6 transition-colors hover:border-white/12"
            >
              <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/8 bg-white/[0.03] text-[15px] text-white/70 transition-colors group-hover:text-white">
                {f.icon}
              </div>
              <h3 className="text-[15.5px] font-medium text-white">
                {f.title}
              </h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/50">
                {f.body}
              </p>
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
