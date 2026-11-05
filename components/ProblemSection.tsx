"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, fadeUp } from "./ui/Reveal";

const steps = ["Pregunta", "Análisis", "Trabajo", "Resultado"];

export function ProblemSection() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            Pensar es solo el principio.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/50">
            Las herramientas de IA actuales pueden responder preguntas.
            Numination está pensado para ayudarte a trabajar con esas
            respuestas.
          </p>
        </Reveal>

        <RevealGroup className="mt-16 flex flex-col items-center">
          {steps.map((step, i) => (
            <motion.div key={step} variants={fadeUp} className="w-full">
              <div className="mx-auto flex w-full max-w-md items-center justify-between rounded-xl border border-white/8 bg-white/[0.02] px-5 py-4">
                <span className="text-[12px] uppercase tracking-[0.2em] text-white/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[15px] font-medium text-white/85">
                  {step}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent/60" />
              </div>
              {i < steps.length - 1 && (
                <div className="mx-auto h-6 w-px bg-gradient-to-b from-white/15 to-transparent" />
              )}
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
