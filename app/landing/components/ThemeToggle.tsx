"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import s from "../landing.module.css";

type Theme = "light" | "dark";

function getPreferred(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("numination-theme") as Theme | null;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = getPreferred();
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    setReady(true);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("numination-theme", next);
  }

  if (!ready) return <span className={s.themeBtn} aria-hidden />;

  return (
    <button
      type="button"
      className={s.themeBtn}
      onClick={toggle}
      aria-label={theme === "dark" ? "Tema claro" : "Tema oscuro"}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
