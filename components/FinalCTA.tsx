"use client";

import Link from "next/link";
import { Reveal } from "./ui/Reveal";
import { DownloadButton } from "./DownloadButton";

const LOGIN_URL = "/auth/login";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent)]"
      />
      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <h2 className="text-balance text-[36px] font-semibold leading-tight tracking-tight text-white sm:text-[56px]">
            ¿Listo para resolver?
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[15.5px] leading-relaxed text-white/55">
            Entra a Numination y convierte tus ideas en trabajo.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={LOGIN_URL}
              className="nm-primary-cta rounded-xl px-5 py-3 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.99]"
            >
              Probar Numination
            </Link>
            <DownloadButton />
          </div>
          <div className="mt-8 text-[12px] uppercase tracking-[0.3em] text-white/30">
            Numi is the key.
          </div>
        </Reveal>
      </div>
    </section>
  );
}
