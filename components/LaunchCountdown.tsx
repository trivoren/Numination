"use client";

import { useEffect, useState } from "react";

const LAUNCH_DATE = new Date("2026-12-01T00:00:00-05:00").getTime();

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function calculateCountdown(now: number): Countdown {
  const total = Math.max(
    0,
    Math.floor((LAUNCH_DATE - now) / 1000)
  );

  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function LaunchCountdown() {
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const update = () => {
      setCountdown(calculateCountdown(Date.now()));
    };

    update();

    const timer = window.setInterval(update, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { label: "DÍAS", value: countdown?.days },
    { label: "HORAS", value: countdown?.hours },
    { label: "MINUTOS", value: countdown?.minutes },
    { label: "SEGUNDOS", value: countdown?.seconds },
  ];

  const finished =
    countdown !== null &&
    countdown.days === 0 &&
    countdown.hours === 0 &&
    countdown.minutes === 0 &&
    countdown.seconds === 0;

  return (
    <section
      aria-label="Cuenta regresiva para el lanzamiento oficial de Numination, 1 de diciembre de 2026"
      className="glass-strong relative mb-7 w-full overflow-hidden rounded-2xl p-4 shadow-[0_0_35px_rgba(37,99,235,0.08)] sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-[#3B82F6]/10 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[#60A5FA] shadow-[0_0_12px_rgba(37,99,235,0.65)]"
          />

          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 sm:text-xs">
            LANZAMIENTO OFICIAL
          </span>
        </div>

        <h2 className="mt-2 text-base font-semibold tracking-tight text-white sm:text-lg">
          Numination se lanza el 1 de diciembre
        </h2>

        {finished ? (
          <p
            aria-live="polite"
            className="mt-4 text-sm font-medium text-[#93C5FD]"
          >
            ¡Llegó el 1 de diciembre!
          </p>
        ) : (
          <div
            className="mt-4 grid grid-cols-4 gap-2 sm:gap-3"
            aria-live="off"
          >
            {units.map((unit) => (
              <div
                key={unit.label}
                className="min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.025] px-1 py-3 text-center sm:px-2"
              >
                <div className="font-mono text-xl font-semibold tabular-nums tracking-tight text-white sm:text-2xl">
                  {unit.value === undefined
                    ? "--"
                    : String(unit.value).padStart(2, "0")}
                </div>

                <div className="mt-1 text-[8px] font-semibold tracking-[0.12em] text-white/45 sm:text-[10px]">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-3 text-xs leading-relaxed text-white/50">
          1 de diciembre de 2026
          <span className="mx-2 text-white/20">·</span>
          Lanzamiento oficial de Numination.
        </p>
      </div>
    </section>
  );
}
