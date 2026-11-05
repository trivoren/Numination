"use client";

import { Reveal } from "./ui/Reveal";

export function Future() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal className="text-center">
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            This is only the beginning.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Estamos construyendo",
              body: "Persistencia y estabilidad del backend. El siguiente paso antes del lanzamiento público.",
            },
            {
              label: "Próximamente",
              body: "Modos de IA especializados, memoria más profunda y organización más fina del workspace.",
            },
            {
              label: "El siguiente paso",
              body: "Créditos, recargas y una experiencia más completa dentro del workspace.",
            },
          ].map((c) => (
            <Reveal key={c.label} className="glass rounded-2xl p-6">
              <div className="text-[10.5px] uppercase tracking-[0.2em] text-white/40">
                {c.label}
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-white/55">
                {c.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
