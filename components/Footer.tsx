import Link from "next/link";
import Image from "next/image";

const LOGIN_URL = "/auth/login";
const GITHUB_URL = "https://github.com/kraqinc/Numination";

export function Footer() {
  return (
    <footer className="relative border-t border-white/6 pt-16 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="Numination"
                width={28}
                height={28}
                className="h-7 w-7 rounded-lg object-contain"
              />
              <span className="text-[15px] font-semibold tracking-tight text-white">
                Numination AI
              </span>
            </div>
            <div className="mt-3 text-[12px] uppercase tracking-[0.2em] text-white/35">
              AI · Workspace · Shell
            </div>
            <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-white/45">
              La IA para quienes resuelven problemas.
            </p>
          </div>

          <div>
            <div className="mb-4 text-[11px] uppercase tracking-[0.2em] text-white/40">
              Producto
            </div>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/#producto"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Producto
                </Link>
              </li>
              <li>
                <Link
                  href="/#caracteristicas"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Características
                </Link>
              </li>
              <li>
                <Link
                  href="/#workspace"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Workspace
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Preguntas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="mb-4 text-[11px] uppercase tracking-[0.2em] text-white/40">
              Recursos
            </div>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href={LOGIN_URL}
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link
                  href="/best-ia-para-estudiar"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Mejores IA para estudiar
                </Link>
              </li>
              <li>
                <Link
                  href="/numination-vs-chatgpt"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Numination vs ChatGPT
                </Link>
              </li>
              <li>
                <Link
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  GitHub
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidad"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/terminos"
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Términos
                </Link>
              </li>
              <li>
                <Link
                  href={(process.env.NODE_ENV === "development" ? "http://status.localhost:3000" : "https://status.numination.app")}
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Estado
                </Link>
              </li>
              <li>
                <Link
                  href={(process.env.NODE_ENV === "development" ? "http://docs.localhost:3000" : "https://docs.numination.app")}
                  className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                >
                  Documentación
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/6 pt-6 sm:flex-row sm:items-center">
          <div className="text-[12px] text-white/35">
            © {new Date().getFullYear()} Numination AI. Todos los derechos
            reservados.
          </div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-white/30">
            Numi is the key.
          </div>
        </div>
      </div>
    </footer>
  );
}
