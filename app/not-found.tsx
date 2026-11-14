import "./not-found.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página no encontrada — Numination",
  description: "La página que buscas no existe en Numination. Regresa al inicio o explora la documentación.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main className="nm-404">
      <header className="nm-404-header">
        <a href="/" className="nm-404-brand">
          <img src="/assets/img/logo-n.png" alt="" />
          Numination
        </a>

        <nav>
          <a href="/">Inicio</a>
          <a href="/docs">Documentación</a>
          <a href="/status">Estado</a>
          <a href="/auth/login">Iniciar sesión</a>
        </nav>
      </header>

      <section className="nm-404-main">
        <div className="nm-404-copy">
          <p className="nm-404-eyebrow">NUMINATION</p>
          <h1>Error <span>404</span></h1>
          <h2>Esta página no está por aquí.</h2>
          <p>
            La dirección puede ser incorrecta o el contenido pudo haberse
            movido. Regresa al inicio o continúa explorando Numination.
          </p>

          <a href="/" className="nm-404-home">
            Volver al inicio
          </a>
        </div>

        <div className="nm-404-art" aria-hidden="true">
          <div className="nm-404-cloud nm-404-cloud-one" />
          <div className="nm-404-cloud nm-404-cloud-two" />

          <svg viewBox="0 0 640 430" role="img">
            <defs>
              <linearGradient id="numi-blue" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#60a5fa" />
                <stop offset="1" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>

            <ellipse cx="325" cy="382" rx="270" ry="22" fill="#bfdbfe" />

            <text
              x="320"
              y="345"
              textAnchor="middle"
              fontSize="245"
              fontWeight="850"
              fill="url(#numi-blue)"
            >
              404
            </text>

            <circle cx="320" cy="80" r="59" fill="#dbeafe" />

            <path
              d="M282 189 Q287 130 336 132 Q387 139 399 193 L415 282 L278 282 Z"
              fill="#2563eb"
            />

            <path
              d="M300 264 L285 331 L330 331 L349 270"
              fill="#172554"
            />

            <path
              d="M350 267 L377 329 L418 319 L391 256"
              fill="#172554"
            />

            <path
              d="M275 331 Q298 321 340 333 L340 350 L273 350 Z"
              fill="#fff"
            />

            <path
              d="M370 329 Q399 313 426 317 L437 345 L377 350 Z"
              fill="#fff"
            />

            <circle cx="337" cy="95" r="31" fill="#f2c4a0" />

            <path
              d="M306 90 Q300 54 342 55 Q370 59 369 88 Q354 70 328 75 Z"
              fill="#172554"
            />

            <path
              d="M309 109 Q286 116 276 89"
              fill="none"
              stroke="#f2c4a0"
              strokeWidth="15"
              strokeLinecap="round"
            />

            <path
              d="M279 83 L202 54"
              stroke="#2563eb"
              strokeWidth="15"
              strokeLinecap="round"
            />

            <path
              d="M196 45 L270 66 L264 83 L190 62 Z"
              fill="#60a5fa"
            />

            <circle cx="282" cy="87" r="11" fill="#f2c4a0" />

            <path
              d="M410 188 Q446 158 475 177"
              stroke="#2563eb"
              strokeWidth="13"
              strokeLinecap="round"
              fill="none"
            />

            <path
              d="M220 170 Q192 156 169 177"
              stroke="#60a5fa"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      </section>

      <footer className="nm-404-footer">
        <a href="/status"><strong>Estado del servicio</strong><span>Consulta la disponibilidad</span></a>
      </footer>
    </main>
  );
}
