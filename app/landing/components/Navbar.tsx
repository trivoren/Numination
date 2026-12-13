"use client";

import Image from "next/image";
import { Menu, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import logo from "@/app/assets/numination.webp";
import { urls } from "@/app/shared/lib/urls";

const navLinks = [
  { href: "#producto", label: "Producto" },
  { href: "#workspace", label: "Workspace" },
  { href: "#caracteristicas", label: "Características" },
  { href: "#preguntas", label: "Preguntas" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <header
      id="top"
      className="fixed top-0 z-50 w-full bg-surface/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-margin">
        <a href={urls.landing} className="flex shrink-0 items-center">
          <Image
            src={logo}
            alt="Numination"
            priority
            className="h-7 w-auto object-contain"
          />
        </a>

        <div className="flex items-center gap-space-lg">
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-space-lg lg:flex"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-body-md text-body-md text-on-surface-variant transition-colors hover:text-on-surface"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-space-sm">
            <a
              href={urls.downloads}
              className="hidden items-center rounded-full px-space-md py-space-sm font-body-md text-body-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface lg:inline-flex"
            >
              Descargar
            </a>
            <a
              href={urls.chatLogin}
              className="hidden items-center rounded-full px-space-md py-space-sm font-body-md text-body-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface lg:inline-flex"
            >
              Iniciar sesión
            </a>
            <a
              href={urls.chat}
              className="inline-flex items-center rounded-full bg-primary-container px-space-md py-space-sm font-body-md text-body-md text-on-primary transition-colors hover:bg-primary"
            >
              Empezar gratis
            </a>
            <a
              href={urls.chatLogin}
              aria-label="Iniciar sesión"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary"
            >
              <User size={18} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container-high lg:hidden"
            >
              {isOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!isOpen}
        className="border-t border-outline/15 bg-surface/95 backdrop-blur-xl lg:hidden"
      >
        <nav
          aria-label="Navegación móvil"
          className="mx-auto flex max-w-7xl flex-col px-margin py-space-md"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-space-sm font-body-md text-body-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            >
              {link.label}
            </a>
          ))}
          <div className="mt-space-sm flex flex-col gap-space-xs border-t border-outline/15 pt-space-sm lg:hidden">
            <a
              href={urls.downloads}
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-space-sm font-body-md text-body-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            >
              Descargar
            </a>
            <a
              href={urls.chatLogin}
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-space-sm font-body-md text-body-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            >
              Iniciar sesión
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
