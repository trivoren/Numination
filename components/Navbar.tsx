"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { DownloadButton } from "./DownloadButton";
import { ThemeToggle } from "./ThemeToggle";
import { CloseIcon, MenuIcon } from "./ui/LucideIcons";

const links = [
  { label: "Producto", href: "#producto" },
  { label: "Workspace", href: "#workspace" },
  { label: "Características", href: "#caracteristicas" },
  { label: "Preguntas", href: "#faq" },
];

const LOGIN_URL = "/auth/login";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav
          className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-all duration-300 ${
            scrolled ? "glass-strong" : "border border-transparent"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="Numination"
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg object-contain"
              priority
            />
            <span className="text-[15px] font-semibold tracking-tight text-white">
              Numination
            </span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-[13.5px] text-white/60 transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <DownloadButton className="!px-3.5 !py-2 !text-[13.5px]" />
            <Link
              href={LOGIN_URL}
              className="nm-primary-cta rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-transform hover:scale-[1.02] active:scale-[0.99]"
            >
              Probar Numination
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="nm-mobile-nav"
              onClick={() => setOpen((o) => !o)}
              className="nm-menu-toggle md:hidden"
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </nav>

        <div
          id="nm-mobile-nav"
          hidden={!open}
          className="glass-strong mt-2 rounded-2xl p-4 md:hidden"
        >
            <div className="flex flex-col gap-1">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
              <div className="my-2 h-px bg-white/8" />
              <div className="px-1 py-1">
                <DownloadButton className="w-full justify-center" />
              </div>
              <Link
                href={LOGIN_URL}
                className="nm-primary-cta mt-1 rounded-lg px-3 py-2.5 text-center text-sm font-medium"
              >
                Probar Numination
              </Link>
            </div>
        </div>
      </div>
    </header>
  );
}
