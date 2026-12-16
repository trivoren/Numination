import { urls } from "@/app/shared/lib/urls";
import s from "./landing.module.css";
import { DownloadButton } from "./components/DownloadButton";
import { ThemeToggle } from "./components/ThemeToggle";

const funciones = [
  ["Chat", "Hilos ordenados con historial completo y búsqueda rápida."],
  ["Coder", "El chat y el editor comparten el contexto de tu proyecto."],
  ["Proyectos", "Archivos, reglas y contexto agrupados por repositorio."],
  ["Memoria", "Recuerda tus preferencias y convenciones de código."],
  ["Notificaciones", "Te avisa cuando terminan los procesos largos."],
  ["Privacidad", "Tus conversaciones no entrenan modelos y puedes borrarlas."],
];

const planes = [
  {
    name: "Basic",
    price: "$0",
    note: "Gratis para siempre",
    credits: "2.000 créditos",
    features: [
      "Chat IA",
      "Coder básico",
      "Generación de imágenes limitada",
      "Numi Voice básico",
      "Historial de conversaciones",
      "Memoria básica",
      "Skills básicas",
      "Subida de archivos",
    ],
  },
  {
    name: "Pro",
    price: "$5",
    note: "USD / mes",
    credits: "5.500 créditos",
    features: [
      "Modelos avanzados",
      "Coder mejorado",
      "Imágenes ampliada",
      "Numi Voice ampliado",
      "Skills personalizadas",
      "Memoria ampliada",
      "Búsqueda web",
      "Mayor contexto",
      "Prioridad normal",
    ],
  },
  {
    name: "Max",
    price: "$25",
    note: "USD / mes",
    credits: "10.000 créditos",
    features: [
      "Modelos más potentes",
      "Coder avanzado",
      "Análisis de repositorios",
      "Edición multi-archivo",
      "Agentes de IA",
      "Imágenes prioritarias",
      "Skills avanzadas",
      "Memoria de proyectos",
      "Más capacidad de archivos",
      "Procesamiento prioritario",
    ],
  },
  {
    name: "Business",
    price: "$35",
    note: "USD / mes",
    credits: "20.500 créditos",
    features: [
      "Todo lo de Max",
      "Espacios compartidos",
      "Colaboración en equipo",
      "Roles y permisos",
      "Memoria compartida",
      "Agentes empresariales",
      "Archivos compartidos",
      "Panel de consumo",
      "Admin centralizada",
      "Prioridad máxima",
      "Soporte prioritario",
    ],
  },
];

const preguntas = [
  ["¿Qué es Numination?", "Una plataforma que une chat con IA, un IDE y el contexto de tus proyectos."],
  ["¿Dónde puedo usarlo?", "En Windows, Linux, Android e iOS, con tu cuenta sincronizada."],
  ["¿Es gratis empezar?", "Sí, recibes 2.000 créditos al crear tu cuenta."],
  ["¿Qué pasa con mi privacidad?", "Tus conversaciones no se usan para entrenar modelos."],
];

export function Landing() {
  const registro = `${urls.chat}/auth/register`;

  return (
    <div className={s.page}>
      <div className={s.lava} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className={s.nav}>
        <a href="#inicio" className={s.brand}>
          Numination
        </a>
        <nav aria-label="Principal">
          <a href="#funciones">Funciones</a>
          <a href="#planes">Planes</a>
          <a href="#preguntas">Preguntas</a>
          <a href={urls.docs}>Docs</a>
        </nav>
        <div className={s.navRight}>
          <ThemeToggle />
          <a href={urls.chatLogin} className={s.pill}>
            Entrar
          </a>
        </div>
      </header>

      <main id="inicio">
        <section className={s.hero}>
          <h1>Tu chat, tu código y tus proyectos en una sola app.</h1>
          <p>IA para chatear y programar: chatea con IA y programa en el mismo lugar, sin cambiar de herramienta.</p>
          <div className={s.actions}>
            <DownloadButton />
            <a href={registro} className={s.ghost}>
              Crear cuenta
            </a>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/img/imagen-desktop-linux.webp"
            alt="Numination en escritorio"
            className={s.heroImage}
            width={960}
            height={540}
          />
        </section>

        <section id="funciones" className={s.section}>
          <h2>
            Todo sigue
            <br />
            el mismo hilo.
          </h2>
          <div className={s.features}>
            {funciones.map(([t, d]) => (
              <article key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="planes" className={`${s.section} ${s.center}`}>
          <h2>Empieza gratis.</h2>
          <div className={s.plans}>
            {planes.map((plan) => (
              <article key={plan.name}>
                <h3>{plan.name}</h3>
                <p>
                  <strong>{plan.price}</strong> {plan.note}
                </p>
                <p className={s.planCredits}>{plan.credits}</p>
                <ul className={s.planFeatures}>
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <a href={registro} className={s.btn}>
            Crear cuenta
          </a>
        </section>

        <section id="preguntas" className={`${s.section} ${s.faq}`}>
          <h2>Preguntas frecuentes</h2>
          <div>
            {preguntas.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${s.section} ${s.center}`}>
          <h2>
            Empieza a crear
            <br />
            con Numination
          </h2>
          <p>Disponible para Windows, Linux, Android e iOS.</p>
          <DownloadButton />
        </section>
      </main>

      <footer className={s.footer}>
        <strong>Numination</strong>
        <a href={urls.docs}>Documentación</a>
        <a href={urls.status}>Estado</a>
        <a href={`${urls.landing}/legal/privacy`}>Privacidad</a>
        <a href={`${urls.landing}/legal/terms`}>Términos</a>
      </footer>
    </div>
  );
}
