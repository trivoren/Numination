"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal } from "./ui/Reveal";

const faqs = [
  {
    q: "¿Qué es Numination exactamente?",
    a: "Numination es un workspace de desarrollo con IA, pensado para trabajar con problemas reales: código, análisis, investigación, organización. No es solo un chatbot — es un entorno de trabajo con IA integrada.",
  },
  {
    q: "¿En qué se diferencia de otras herramientas de IA?",
    a: "Numination combina IA, workspace y contexto. Los chats, proyectos, memoria y archivos viven en el mismo lugar. Numi entiende el proyecto antes de responder, no solo el prompt.",
  },
  {
    q: "¿Dónde puedo usar Numination?",
    a: "Numination está disponible en Android a través de la app, y en web a través del workspace. Puedes iniciar sesión con la misma cuenta en ambos.",
  },
  {
    q: "¿Cómo descargo la app?",
    a: "Usa el botón de descarga en esta página. Lee automáticamente la última release del repositorio de GitHub y te lleva directo al APK más reciente.",
  },
  {
    q: "¿Mis conversaciones y proyectos son privados?",
    a: "Sí. Tu contenido vive en tu cuenta y se maneja con la misma seriedad que esperarías de un producto profesional. Consulta la política de privacidad para los detalles técnicos.",
  },
  {
    q: "¿Es gratis?",
    a: "Puedes crear cuenta y probar Numination sin costo. Los sistemas de créditos y recargas para usos intensivos están en camino.",
  },
  {
    q: "¿Va a salir para otras plataformas?",
    a: "Android es la plataforma principal hoy. Estamos construyendo el siguiente paso en paralelo — se anunciará cuando esté listo.",
  },
  {
    q: "¿Puedo colaborar o dar feedback?",
    a: "Sí. El desarrollo es abierto a feedback y contribuciones. Escríbenos o abre un issue en el repositorio de GitHub.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
            Preguntas
          </p>
          <h2 className="text-balance text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[44px]">
            Preguntas frecuentes.
          </h2>
        </Reveal>

        <div className="mt-14 divide-y divide-white/6 rounded-2xl border border-white/6 bg-white/[0.015]">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="px-5 sm:px-6">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="text-[14.5px] font-medium text-white/85">
                    {f.q}
                  </span>
                  <span
                    className={`shrink-0 text-white/40 transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    ＋
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-8 text-[13.5px] leading-relaxed text-white/50">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
