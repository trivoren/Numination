import { urls } from "@/app/shared/lib/urls";
import s from "./landing.module.css";
import { DownloadButton } from "./components/DownloadButton";
import { ThemeToggle } from "./components/ThemeToggle";
import { FaTiktok, FaFacebookF, FaInstagram } from "react-icons/fa6";

const funciones = [
  {
    t: "Chat con IA",
    d: "Respuestas rápidas y precisas con los modelos más avanzados.",
  },
  {
    t: "Proyectos con archivo y contexto",
    d: "Agrupa documentos, requisitos y resoluciones en un espacio dedicado.",
  },
  {
    t: "Memoria contextual",
    d: "Recuerda tus preferencias y decisiones entre conversaciones.",
  },
  {
    t: "Modo Incógnito",
    d: "Chatea sin guardar historial ni afectar la memoria a largo plazo.",
  },
  {
    t: "Editor de código en el navegador",
    d: "Edita, prueba y refactoriza sin salir del flujo de trabajo.",
  },
  {
    t: "Coder con contexto",
    d: "El chat y el editor comparten el mismo proyecto y reglas.",
  },
];

const pasos = [
  {
    n: "01",
    t: "Crea tu espacio",
    d: "Abre un chat o inicia un proyecto con tus archivos y contexto.",
  },
  {
    n: "02",
    t: "Elige el modelo ideal",
    d: "Selecciona velocidad o profundidad según la tarea.",
  },
  {
    n: "03",
    t: "Construye sin fricción",
    d: "Escribe código, genera ideas y guarda todo en un mismo lugar.",
  },
];

const planes = [
  {
    name: "Basic",
    price: "$0",
    note: "Gratis para siempre",
    credits: "2.000 créditos",
    cta: "Empieza gratis",
    featured: false,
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
    cta: "Elegir Pro",
    featured: false,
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
    cta: "Elegir Max",
    featured: true,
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
    cta: "Elegir Business",
    featured: false,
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

const audiencias = [
  {
    t: "Programadores",
    d: "Código, refactor y documentación con contexto del proyecto.",
  },
  {
    t: "Estudiantes",
    d: "Explica temas, resuelve dudas y practica programación.",
  },
  {
    t: "Freelancers",
    d: "Entrega más rápido: briefs, código y cliente en un solo espacio.",
  },
];

const preguntas = [
  [
    "¿Puedo usar Numination gratis?",
    "Sí. Basic es gratis e incluye 2.000 créditos para probar Chat, Coder y más.",
  ],
  [
    "¿Cómo funcionan los créditos?",
    "Se consumen al usar la IA. Cada plan incluye un paquete; al agotarse puedes subir de plan.",
  ],
  [
    "¿Qué es el modo Incógnito?",
    "Chats que no se guardan en el historial ni alimentan la memoria a largo plazo.",
  ],
  [
    "¿Necesito instalar algo para editar código?",
    "No es obligatorio: puedes usar el editor en el navegador. También hay apps nativas.",
  ],
  [
    "¿Puedo cambiar de plan en cualquier momento?",
    "Sí. Puedes subir o bajar de plan cuando quieras desde la cuenta.",
  ],
  [
    "¿Dónde puedo usarlo?",
    "En la web y en Windows, Linux, Android e iOS, con la misma cuenta.",
  ],
  [
    "¿Qué pasa con mi privacidad?",
    "Tus conversaciones no se usan para entrenar modelos de terceros. Puedes borrar datos desde la cuenta.",
  ],
  [
    "¿Cómo contacto soporte?",
    "Escríbenos a support@numination.app. Business incluye soporte prioritario.",
  ],
];

export function Landing() {
  const login = urls.chatLogin;
  const registro = `${urls.chat}/auth/register`;

  return (
    <div className={s.page}>
      <div className={s.lava} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className={s.nav}>
        <div className={s.brandRow}>
          <a href="#inicio" className={s.brand}>
            Numination
          </a>
                    <div className={s.socialIcons}>
            <a
              href="https://www.tiktok.com/@numinationai"
              target="_blank"
              rel="noopener noreferrer"
              className={s.iconBtn}
              aria-label="TikTok"
              title="TikTok"
            >
              <FaTiktok size={18} />
            </a>
            <a
              href="https://www.facebook.com/numinationai"
              target="_blank"
              rel="noopener noreferrer"
              className={s.iconBtn}
              aria-label="Facebook"
              title="Facebook"
            >
              <FaFacebookF size={18} />
            </a>
            <a
              href="https://www.instagram.com/numinationai"
              target="_blank"
              rel="noopener noreferrer"
              className={s.iconBtn}
              aria-label="Instagram"
              title="Instagram"
            >
              <FaInstagram size={18} />
            </a>
          </div>
        </div>
        <nav aria-label="Principal">
          <a href="#funciones">Funciones</a>
          <a href="#como">Cómo funciona</a>
          <a href="#planes">Planes</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className={s.navRight}>
          <ThemeToggle />
          <a href={login} className={s.pill}>
            Entrar
          </a>
        </div>
      </header>

<<<<<<< Updated upstream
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
=======
      <main>
        <section id="inicio" className={s.hero}>
          <div className={s.heroGrid}>
            <div className={s.heroCopy}>
              <p className={s.kicker}>
                Chat, proyectos y editor de código en un solo lugar
              </p>
              <h1>
                Tu espacio de trabajo
                <br />
                con IA.
              </h1>
              <p className={s.lead}>
                Conversas, organizas tus proyectos y editas código sin salir del
                navegador.
              </p>
>>>>>>> Stashed changes

              {/* Botones organizados: primarios juntos, secundarios abajo */}
              <div className={s.ctaBlock}>
                <div className={s.actionsPrimary}>
                  <a href={login} className={s.btnBig}>
                    Ir al chat
                  </a>
                  <DownloadButton />
                </div>
                <div className={s.actionsSecondary}>
                  <a href={registro} className={s.linkQuiet}>
                    Crear cuenta
                  </a>
                </div>
              </div>
            </div>

            <div className={s.heroCard} aria-hidden="true">
              <div className={s.windowBar}>
                <span />
                <span />
                <span />
                <em>numination.app</em>
              </div>
              <div className={s.windowBody}>
                <div className={s.fakeMsg}>
                  <strong>Tú</strong>
                  <p>Explícame este error y propon una solución limpia.</p>
                </div>
                <div className={s.fakeMsgAi}>
                  <strong>Numination</strong>
                  <p>
                    El fallo viene de un null no controlado. Te dejo el fix y un
                    test mínimo…
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="funciones" className={s.section}>
          <div className={s.sectionHead}>
            <h2>Funciones diseñadas para tu flujo</h2>
            <p>
              Todo lo que necesitas para pensar, programar y construir más
              rápido.
            </p>
          </div>
          <div className={s.featureGrid}>
            {funciones.map((f) => (
              <article key={f.t} className={s.featureCard}>
                <div className={s.featureIcon} aria-hidden>
                  ◆
                </div>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="como" className={s.section}>
          <div className={s.sectionHead}>
            <h2>Cómo funciona</h2>
          </div>
          <div className={s.steps}>
            {pasos.map((p) => (
              <article key={p.n} className={s.stepCard}>
                <span className={s.stepNum}>{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="planes" className={s.section}>
          <div className={s.sectionHead}>
            <h2>Planes</h2>
            <p>Elige el plan que mejor se adapte a tu ritmo de trabajo.</p>
          </div>
          <div className={s.plans}>
            {planes.map((plan) => (
              <article
                key={plan.name}
                className={`${s.planCard} ${plan.featured ? s.planFeatured : ""}`}
              >
                {plan.featured && <span className={s.badge}>Más popular</span>}
                <h3>{plan.name}</h3>
                <p className={s.price}>
                  <strong>{plan.price}</strong>
                  <span>{plan.note}</span>
                </p>
                <p className={s.planCredits}>{plan.credits}</p>
                <ul className={s.planFeatures}>
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <a
                  href={registro}
                  className={plan.featured ? s.btnBig : s.ghost}
                >
                  {plan.cta}
                </a>
              </article>
            ))}
          </div>
          <p className={s.fine}>
            Los créditos se renuevan según el ciclo del plan.
          </p>
        </section>

        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2>Para quién es</h2>
          </div>
          <div className={s.audience}>
            {audiencias.map((a) => (
              <article key={a.t} className={s.audienceCard}>
                <h3>{a.t}</h3>
                <p>{a.d}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className={s.section}>
          <div className={s.sectionHead}>
            <h2>Preguntas frecuentes</h2>
          </div>
          <div className={s.faq}>
            {preguntas.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${s.section} ${s.closing}`}>
          <h2>
            Empieza a trabajar en tu espacio
            <br />
            con IA
          </h2>
          <div className={s.actionsPrimary}>
            <a href={login} className={s.btnBig}>
              Ir al chat
            </a>
            <DownloadButton />
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <strong>Numination</strong>
        <a href={urls.docs}>Documentación</a>
        <a href={urls.status}>Estado</a>
        <a href="/legal/privacy">Privacidad</a>
        <a href="/legal/terms">Términos</a>
      </footer>
    </div>
  );
}
