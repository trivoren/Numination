"use client";

import { Reveal } from "./ui/Reveal";
import { MockupApp } from "./MockupApp";

export function ProductPreview() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            Product preview
          </p>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            Así se ve Numination por dentro.
          </h2>
        </Reveal>

        <div className="mt-14">
          <MockupApp />
        </div>
      </div>
    </section>
  );
}
