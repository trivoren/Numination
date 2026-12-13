import Image from "next/image";
import logo from "../../assets/numination.webp";
import { urls } from "../lib/urls";

const productLinks = [
  { href: `${urls.landing}#producto`, label: "Producto" },
  { href: `${urls.landing}#caracteristicas`, label: "Características" },
  { href: `${urls.landing}#workspace`, label: "Workspace" },
  { href: `${urls.landing}#preguntas`, label: "Preguntas" },
];

const legalLinks = [
  { href: `${urls.landing}/legal/privacy`, label: "Privacidad" },
  { href: `${urls.landing}/legal/terms`, label: "Términos" },
];

const statusLinks = [
  { href: urls.status, label: "Estado del servicio" },
  { href: urls.docs, label: "Documentación" },
];

export default function DownloadsFooter() {
  return (
    <footer className="w-full border-t border-surface-container bg-surface-container-low py-space-xl">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-space-lg px-margin md:grid-cols-4">
        <div>
          <Image
            src={logo}
            alt="Numination"
            className="h-7 w-auto object-contain"
          />
          <p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant">
            La IA para quienes resuelven problemas.
          </p>
        </div>

        <div>
          <p className="font-label-md text-label-md uppercase text-outline">
            Producto
          </p>
          <ul className="mt-space-sm space-y-space-xs font-body-sm text-body-sm">
            {productLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-label-md text-label-md uppercase text-outline">
            Legal
          </p>
          <ul className="mt-space-sm space-y-space-xs font-body-sm text-body-sm">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-label-md text-label-md uppercase text-outline">
            Estado
          </p>
          <ul className="mt-space-sm space-y-space-xs font-body-sm text-body-sm">
            {statusLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-space-xl max-w-7xl px-margin text-center font-body-sm text-body-sm text-on-surface-variant">
        © 2026 Numination AI.
      </div>
    </footer>
  );
}