"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, fadeUp } from "./ui/Reveal";

const profiles = [
  "Developers",
  "Students",
  "Creators",
  "Builders",
  "Problem solvers",
];

export function Audience() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            Para quién es
          </p>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[40px]">
            Para quienes crean, estudian, investigan y resuelven.
          </h2>
        </Reveal>

        <RevealGroup className="mt-14 flex flex-wrap items-center justify-center gap-3">
          {profiles.map((p) => (
            <motion.span
              key={p}
              variants={fadeUp}
              className="rounded-full border border-white/8 bg-white/[0.03] px-5 py-2.5 text-[14px] text-white/70 transition-colors hover:border-white/15 hover:text-white"
            >
              {p}
            </motion.span>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
