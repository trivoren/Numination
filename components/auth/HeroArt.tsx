type HeroArtProps = {
  className?: string;
};

/**
 * Ilustración del héroe de login: busto de robot 3D estilizado sobre un halo
 * lavanda. Se dibuja en SVG para no depender de assets externos y mantenerse
 * nítida en cualquier resolución.
 */
export default function HeroArt({ className = "" }: HeroArtProps) {
  return (
    <div className={className} aria-hidden="true">
      <svg
        viewBox="0 0 760 860"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <radialGradient id="hero-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b7a6ff" stopOpacity="0.6" />
            <stop offset="62%" stopColor="#c9bbff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#c9bbff" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="hero-shell"
            x1="360"
            y1="210"
            x2="500"
            y2="860"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffffff" />
            <stop offset="0.45" stopColor="#f7f4ff" />
            <stop offset="0.78" stopColor="#e4dcff" />
            <stop offset="1" stopColor="#c9baff" />
          </linearGradient>

          <linearGradient
            id="hero-shell-soft"
            x1="300"
            y1="240"
            x2="470"
            y2="560"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#f3efff" />
            <stop offset="1" stopColor="#ded4ff" />
          </linearGradient>

          <linearGradient
            id="hero-visor"
            x1="300"
            y1="260"
            x2="500"
            y2="450"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#33344f" />
            <stop offset="0.45" stopColor="#1b1c2e" />
            <stop offset="1" stopColor="#0a0a14" />
          </linearGradient>

          <linearGradient
            id="hero-pod"
            x1="210"
            y1="320"
            x2="270"
            y2="430"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#d8cdff" />
            <stop offset="0.5" stopColor="#8e72fb" />
            <stop offset="1" stopColor="#5b3ce8" />
          </linearGradient>

          <linearGradient
            id="hero-pod-dark"
            x1="220"
            y1="350"
            x2="260"
            y2="420"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#5a41d8" />
            <stop offset="1" stopColor="#241a63" />
          </linearGradient>

          <linearGradient
            id="hero-armor"
            x1="270"
            y1="620"
            x2="560"
            y2="860"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#fbf9ff" />
            <stop offset="0.6" stopColor="#e9e1ff" />
            <stop offset="1" stopColor="#cdbfff" />
          </linearGradient>

          <linearGradient
            id="hero-undersuit"
            x1="280"
            y1="640"
            x2="300"
            y2="860"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#343655" />
            <stop offset="1" stopColor="#141522" />
          </linearGradient>

          <radialGradient id="hero-eye-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b794ff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7c4dff" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="hero-sheen"
            x1="300"
            y1="245"
            x2="440"
            y2="330"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="hero-floor" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7c5cff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
          </radialGradient>

          <filter id="hero-soft" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="18" />
          </filter>

          <filter id="hero-drop" x="-30%" y="-20%" width="160%" height="150%">
            <feDropShadow
              dx="0"
              dy="22"
              stdDeviation="26"
              floodColor="#5b3ce8"
              floodOpacity="0.18"
            />
          </filter>

          <filter id="hero-eye-blur" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Halo y sombra de contacto */}
        <ellipse cx="400" cy="640" rx="330" ry="300" fill="url(#hero-halo)" />
        <ellipse cx="400" cy="840" rx="260" ry="70" fill="url(#hero-floor)" />

        {/* Torso */}
        <g filter="url(#hero-drop)">
          {/* Brazos laterales */}
          <rect
            x="222"
            y="700"
            width="74"
            height="220"
            rx="37"
            transform="rotate(12 259 810)"
            fill="url(#hero-armor)"
          />
          <rect
            x="470"
            y="700"
            width="74"
            height="220"
            rx="37"
            transform="rotate(-12 507 810)"
            fill="url(#hero-armor)"
          />

          <path
            d="M262 860c-12-120 14-208 88-240h100c76 34 100 122 88 240H262Z"
            fill="url(#hero-armor)"
          />
          <path
            d="M262 860c-7-70 4-132 28-178l30 178H262Z"
            fill="url(#hero-undersuit)"
            opacity="0.92"
          />
          <path
            d="M550 860c7-70-4-132-28-178l-30 178h58Z"
            fill="url(#hero-undersuit)"
            opacity="0.92"
          />

          {/* Placa pectoral */}
          <path
            d="M376 660c0-16 13-29 29-29h52c16 0 29 13 29 29v88c0 18-14 32-32 32h-46c-18 0-32-14-32-32v-88Z"
            fill="#ffffff"
            opacity="0.5"
          />
          <path
            d="M376 660c0-16 13-29 29-29h52c16 0 29 13 29 29v88c0 18-14 32-32 32h-46c-18 0-32-14-32-32v-88Z"
            stroke="#ffffff"
            strokeOpacity="0.75"
          />

          {/* Emblema N */}
          <image
            href="/assets/img/auth/numination-mark.png"
            x="407"
            y="672"
            width="42"
            height="46"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>

        {/* Cuello */}
        <path
          d="M356 470h84v98c0 18-15 32-33 32h-18c-18 0-33-14-33-32v-98Z"
          fill="url(#hero-undersuit)"
        />
        <path
          d="M346 566c0-14 12-26 26-26h62c14 0 26 12 26 26v14H346v-14Z"
          fill="#efe9ff"
        />

        {/* Orejas / pods laterales */}
        <g filter="url(#hero-drop)">
          <rect x="196" y="316" width="60" height="132" rx="30" fill="url(#hero-pod)" />
          <rect
            x="210"
            y="338"
            width="32"
            height="88"
            rx="16"
            fill="url(#hero-pod-dark)"
            opacity="0.85"
          />
          <rect x="505" y="316" width="60" height="132" rx="30" fill="url(#hero-pod)" />
          <rect
            x="519"
            y="338"
            width="32"
            height="88"
            rx="16"
            fill="url(#hero-pod-dark)"
            opacity="0.85"
          />
        </g>

        {/* Cabeza */}
        <g filter="url(#hero-drop)">
          <rect
            x="232"
            y="212"
            width="336"
            height="292"
            rx="132"
            fill="url(#hero-shell)"
          />
          <rect
            x="232"
            y="212"
            width="336"
            height="292"
            rx="132"
            stroke="#ffffff"
            strokeOpacity="0.7"
            strokeWidth="2"
          />

          {/* Reflejo superior */}
          <path
            d="M270 300c18-52 62-80 128-80 46 0 84 16 110 44-42-18-86-26-130-24-47 2-82 22-108 60Z"
            fill="url(#hero-sheen)"
            filter="url(#hero-soft)"
            opacity="0.75"
          />

          {/* Visor */}
          <rect x="270" y="258" width="260" height="200" rx="96" fill="url(#hero-visor)" />
          <rect
            x="270"
            y="258"
            width="260"
            height="200"
            rx="96"
            stroke="#ffffff"
            strokeOpacity="0.12"
          />
          <path
            d="M304 310c26-26 62-40 96-40 32 0 56 8 78 24-30-10-58-14-86-12-33 2-61 12-88 28Z"
            fill="#ffffff"
            opacity="0.14"
          />

          {/* Brillo de los ojos */}
          <ellipse cx="332" cy="392" rx="40" ry="30" fill="url(#hero-eye-glow)" opacity="0.85" />
          <ellipse cx="468" cy="392" rx="40" ry="30" fill="url(#hero-eye-glow)" opacity="0.85" />

          {/* Ojos sonrientes */}
          <path
            d="M302 398c16-32 38-32 54 0"
            stroke="#7c4dff"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.5"
            filter="url(#hero-eye-blur)"
          />
          <path
            d="M438 398c16-32 38-32 54 0"
            stroke="#7c4dff"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.5"
            filter="url(#hero-eye-blur)"
          />
          <path
            d="M304 394c14-28 34-28 48 0"
            stroke="#9d74ff"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M440 394c14-28 34-28 48 0"
            stroke="#9d74ff"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Mejillas */}
          <ellipse cx="305" cy="404" rx="26" ry="12" fill="#ffffff" opacity="0.06" />
          <ellipse cx="495" cy="404" rx="26" ry="12" fill="#ffffff" opacity="0.06" />
        </g>

        {/* Destellos */}
        <g opacity="0.9">
          <path
            d="M648 236c2 12 6 16 18 18-12 2-16 6-18 18-2-12-6-16-18-18 12-2 16-6 18-18Z"
            fill="#ffffff"
          />
          <path
            d="M173 452c1.6 9 4.4 11.8 13.4 13.4-9 1.6-11.8 4.4-13.4 13.4-1.6-9-4.4-11.8-13.4-13.4 9-1.6 11.8-4.4 13.4-13.4Z"
            fill="#a892ff"
          />
          <path
            d="M598 556c1.3 7.4 3.6 9.7 11 11-7.4 1.3-9.7 3.6-11 11-1.3-7.4-3.6-9.7-11-11 7.4-1.3 9.7-3.6 11-11Z"
            fill="#ffffff"
            opacity="0.8"
          />
        </g>

        {/* Línea de suelo suave */}
        <ellipse cx="400" cy="852" rx="190" ry="18" fill="#b3a1ff" opacity="0.28" filter="url(#hero-soft)" />
      </svg>
    </div>
  );
}
