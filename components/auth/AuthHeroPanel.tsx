"use client";

import Image from "next/image";
import { Sparkles, Code2, Zap } from "lucide-react";
import HeroArt from "./HeroArt";

/**
 * AuthHeroPanel
 * -------------
 * Panel derecho (solo escritorio) de las pantallas de auth.
 * Contiene: fondo del robot, logo, título, subtítulo, tarjetas
 * flotantes de glassmorphism y badge inferior izquierdo.
 */
export default function AuthHeroPanel() {
  return (
    <section
      className="hidden md:flex md:w-1/2 relative bg-[#f3e8ff] overflow-hidden items-center justify-center"
    >
      {/* Fondo del robot: absoluta detrás de todo */}
      <div className="absolute inset-0 w-full h-full z-0">
        <HeroArt className="w-full h-full object-cover" />
      </div>

      {/* Gradiente suave para mejorar legibilidad del texto sobre el robot */}
      <div className="absolute inset-0 z-5 bg-gradient-to-b from-[#f3e8ff]/10 to-[#f3e8ff]/60" />

      {/* Logo Numination (arriba izquierda) */}
      <div className="absolute top-8 left-8 z-10 flex items-center gap-2">
        <Image
          src="/assets/img/auth/numination-mark.png"
          alt=""
          width={32}
          height={32}
          className="h-8 w-auto"
        />
        <span className="text-[18px] font-extrabold tracking-[-0.035em] text-[#15161d]">
          Numination.
        </span>
      </div>

      {/* Título y subtítulo (centrado, inicio) */}
      <div className="relative z-10 flex flex-col items-start px-12 text-left max-w-[520px]">
        <h1 className="text-5xl font-bold text-gray-900 leading-tight">
          Welcome to<br />
          Numination.
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Your ideas. Your intelligence.<br />
          Your possibilities.
        </p>
      </div>

      {/* Tarjetas flotantes (glassmorphism) */}
      {/* Tarjeta superior derecha: estrellas */}
      <div
        className="absolute top-24 right-12 z-10 w-[215px] rotate-[7deg] rounded-[26px] border border-[rgba(255,255,255,0.72)] bg-[rgba(255,255,255,0.42)] px-4 py-8 shadow-[0_20px_50px_-24px_rgba(76,55,168,0.45)] backdrop-blur-md"
      >
        <div className="flex items-center gap-4">
          <Sparkles
            className="h-10 w-10 shrink-0 text-[#8f74f7] drop-shadow-[0_8px_16px_rgba(124,77,255,0.4)]"
            strokeWidth={2.2}
          />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-[7px] w-full rounded-full bg-[#7a60e8]/25" />
            <span className="h-[7px] w-2/3 rounded-full bg-[#7a60e8]/20" />
          </span>
        </div>
      </div>

      {/* Tarjeta media izquierda: código */}
      <div
        className="absolute left-[22%] top-[56%] z-10 w-[clamp(140px,14vw,198px)] -rotate-[11deg] items-center justify-center rounded-[24px] border border-[rgba(255,255,255,0.72)] bg-[rgba(255,255,255,0.42)] px-6 py-10 shadow-[0_20px_50px_-24px_rgba(76,55,168,0.4)] backdrop-blur-md"
      >
        <Code2
          className="h-10 w-10 text-[#8b74f8]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      {/* Badge inferior izquierdo */}
      <div className="absolute bottom-8 left-8 z-10 bg-[#1e293b] text-white rounded-xl p-4 flex items-center gap-3 shadow-[0_24px_60px_-24px_rgba(22,27,60,0.75)]">
        <Zap className="h-7 w-7 shrink-0 fill-white text-[#ffffff]" strokeWidth={2} />
        <div className="min-w-0">
          <p className="text-[19px] font-bold leading-tight tracking-[-0.01em]">
            AI without limits.
          </p>
          <p className="mt-0.5 text-[15px] font-medium text-[rgba(255,255,255,0.82)]">
            Create. Think. Build.
          </p>
        </div>
      </div>
    </section>
  );
}
