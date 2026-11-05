"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./ui/LucideIcons";

type Theme = "dark" | "light";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem("numination-theme");
    } catch {
      // El tema sigue funcionando durante la sesión aunque el almacenamiento esté bloqueado.
    }
    const initial: Theme = saved === "oscuro" || saved === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = initial;
    setTheme(initial);
    setReady(true);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("numination-theme", next === "dark" ? "oscuro" : "blanco");
    } catch {
      // La preferencia queda activa al menos durante la sesión actual.
    }
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={!ready}
      aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
      title={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
      className="nm-theme-toggle"
    >
      {theme === "dark" ? <MoonIcon size={18} /> : <SunIcon size={18} />}
    </button>
  );
}
