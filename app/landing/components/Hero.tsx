"use client";

import {
  ArrowRight,
  ArrowUp,
  Code,
  Download,
  MessageCircle,
  MessagesSquare,
} from "lucide-react";
import { useState } from "react";
import { urls } from "@/app/shared/lib/urls";

type Mode = "chat" | "coder";

const quickLinks = [
  {
    href: urls.chat,
    label: "Chat con Numination",
    icon: MessagesSquare,
  },
  {
    href: urls.chatCoder,
    label: "Abrir el Coder",
    icon: Code,
  },
  {
    href: urls.downloads,
    label: "Descargar la app",
    icon: Download,
  },
];

const marqueeItems = [
  "Chat",
  "Coder",
  "Workspace",
  "Proyectos",
  "Memoria",
  "Créditos",
];

export function Hero() {
  const [mode, setMode] = useState<Mode>("chat");
  const [prompt, setPrompt] = useState("");

  const handleSend = () => {
    const target = mode === "chat" ? urls.chat : urls.chatCoder;
    window.location.assign(target);
  };

  return (
    <section className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-margin pb-space-xl pt-space-xl text-center">
      <a
        href={urls.downloads}
        className="mb-space-lg inline-flex items-center gap-space-sm rounded-full bg-surface-container-lowest/80 px-space-md py-space-xs font-label-md text-label-md text-on-surface shadow-sm backdrop-blur-xl transition-colors hover:bg-surface-container-lowest"
      >
        <span>Descargas</span>
        <ArrowRight
          size={16}
          aria-hidden="true"
          className="text-primary-container"
        />
      </a>

      <h1 className="max-w-4xl font-display-lg text-display-lg tracking-tight text-on-surface">
        Construye y resuelve.
        <span className="block text-primary-container">Con Numination.</span>
      </h1>

      <p className="mt-space-md max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
        Chat, IDE y contexto de proyecto en un mismo lugar.
      </p>

      <div className="mt-space-xl w-full max-w-3xl rounded-xl bg-surface-container-lowest/75 p-space-md shadow-xl backdrop-blur-xl transition-all">
        <textarea
          id="hero-prompt-input"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          aria-label="Escribe tu consulta"
          placeholder="Pregunta algo, explora un proyecto…"
          rows={3}
          className="w-full resize-none bg-transparent p-space-sm font-body-lg text-body-lg text-on-surface outline-none placeholder:text-outline"
        />

        <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-sm">
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              onClick={() => setMode("chat")}
              aria-pressed={mode === "chat"}
              className={`inline-flex items-center gap-space-xs rounded-full px-space-md py-space-xs font-label-md text-label-md transition-colors ${
                mode === "chat"
                  ? "bg-primary-container/15 text-primary-container"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              <MessageCircle size={16} aria-hidden="true" />
              Chat
            </button>
            <button
              type="button"
              onClick={() => setMode("coder")}
              aria-pressed={mode === "coder"}
              className={`inline-flex items-center gap-space-xs rounded-full px-space-md py-space-xs font-label-md text-label-md transition-colors ${
                mode === "coder"
                  ? "bg-primary-container/15 text-primary-container"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              <Code size={16} aria-hidden="true" />
              Coder
            </button>
          </div>

          <button
            id="hero-send-btn"
            type="button"
            onClick={handleSend}
            aria-label="Enviar"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-on-primary shadow-md transition-transform hover:scale-105 hover:bg-primary motion-reduce:transition-none motion-reduce:hover:scale-100"
          >
            <ArrowUp size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-space-lg flex flex-wrap items-center justify-center gap-space-sm">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-space-xs rounded-full bg-surface-container-lowest/70 px-space-md py-space-sm font-body-sm text-body-sm text-on-surface shadow-sm backdrop-blur-md transition-colors hover:bg-surface-container-lowest"
            >
              <Icon
                size={16}
                aria-hidden="true"
                className="text-primary-container"
              />
              {link.label}
            </a>
          );
        })}
      </div>

      <div className="mt-space-xl w-full max-w-4xl overflow-hidden py-space-md">
        <div className="flex flex-wrap items-center justify-center gap-space-lg font-label-md text-label-md text-outline">
          {marqueeItems.map((item, index) => (
            <span key={item} className="flex items-center gap-space-lg">
              {index > 0 ? <span aria-hidden="true">·</span> : null}
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
