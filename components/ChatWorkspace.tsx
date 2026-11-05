"use client";

import { motion } from "framer-motion";
import { Reveal } from "./ui/Reveal";

export function ChatWorkspace() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            IA y trabajo, en el mismo lugar.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/50">
            La conversación y el workspace no son dos productos. Son uno.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-4 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong rounded-2xl p-5"
          >
            <div className="mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                Conversación
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-xl bg-white/[0.06] px-3.5 py-2.5 text-[13px] leading-relaxed text-white/80">
                  Tengo un bug en la autenticación con Supabase. El login
                  redirige mal.
                </div>
              </div>
              <div className="flex">
                <div className="max-w-[85%] rounded-xl border border-white/6 bg-white/[0.02] px-3.5 py-2.5 text-[13px] leading-relaxed text-white/70">
                  Reviso el flujo de deep-link, el redirect y la sesión activa.
                  Guardo esto en el proyecto Numination para que quede en
                  contexto.
                </div>
              </div>
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-xl bg-white/[0.06] px-3.5 py-2.5 text-[13px] leading-relaxed text-white/80">
                  Perfecto. Prioriza persistencia.
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.7,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="glass-strong rounded-2xl p-5"
          >
            <div className="mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/40">
                Workspace
              </span>
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border border-white/6 bg-white/[0.02] p-3">
                <div className="text-[12.5px] text-white/85">
                  Proyecto · Numination AI
                </div>
                <div className="mt-1 text-[11px] text-white/40">
                  12 chats · 4 archivos · memoria activa
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {["notas-q3.md", "backend.md", "memory-snapshot", "release-notes"].map(
                  (f) => (
                    <div
                      key={f}
                      className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/[0.02] px-2.5 py-2 text-[11.5px] text-white/60"
                    >
                      <span className="h-3 w-3 rounded-sm border border-white/10" />
                      <span className="truncate">{f}</span>
                    </div>
                  )
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["backend", "supabase", "informe", "auth"].map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-0.5 text-[10.5px] text-white/50"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
