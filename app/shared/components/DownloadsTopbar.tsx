import Image from "next/image";
import logo from "../../assets/numination.webp";
import { urls } from "../lib/urls";

const navLinks = [
  { href: `${urls.landing}#producto`, label: "Producto" },
  { href: `${urls.landing}#workspace`, label: "Workspace" },
  { href: `${urls.landing}#preguntas`, label: "Preguntas" },
];

export default function DownloadsTopbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-surface-container bg-surface/85 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-space-md px-margin">
        <a href={urls.landing} className="flex shrink-0 items-center">
          <Image
            src={logo}
            alt="Numination"
            priority
            className="h-7 w-auto object-contain"
          />
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-space-lg lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center font-body-md text-body-md text-on-surface-variant transition-colors hover:text-on-surface"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href={urls.chat}
          className="inline-flex min-h-11 items-center rounded-full bg-primary-container px-space-md font-body-md text-body-md font-medium text-on-primary transition-colors hover:bg-[#003594]"
        >
          Empezar gratis
        </a>
      </div>
    </header>
  );
}