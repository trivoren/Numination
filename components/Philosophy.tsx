"use client";

import { Reveal } from "./ui/Reveal";

export function Philosophy() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            Built to solve.
          </h2>
          <div className="mx-auto mt-8 max-w-xl space-y-4 text-[15.5px] leading-relaxed text-white/55">
            <p>Numination nace de una idea sencilla:</p>
            <p className="text-white/80">La IA debería ayudarte a avanzar.</p>
            <p>No solamente responder.</p>
            <p>No solamente generar texto.</p>
            <p className="text-white/80">Ayudarte a resolver.</p>
          </div>
          <div className="mt-14 text-[12px] uppercase tracking-[0.3em] text-white/35">
            Numi is the key.
          </div>
        </Reveal>
      </div>
    </section>
  );
}
