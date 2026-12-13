import Link from "next/link";
import styles from "../docs.module.css";

const SUGGESTIONS = [
  { label: "Arquitectura", href: "/docs/architecture" },
  { label: "Referencia de API", href: "/docs/api-reference" },
  { label: "Instalación", href: "/docs/installation" },
  { label: "Solución de problemas", href: "/docs/troubleshooting" },
] as const;

export default function DocChips() {
  return (
    <ul className={styles.notFoundChips}>
      {SUGGESTIONS.map((suggestion) => (
        <li key={suggestion.href}>
          <Link className={styles.notFoundChip} href={suggestion.href}>
            {suggestion.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
