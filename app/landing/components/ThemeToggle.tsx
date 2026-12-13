"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import s from "../landing.module.css";

type Theme = "dark" | "light";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = (localStorage.getItem("numination-theme") as Theme | null) || "dark";
    setTheme(stored);
    document.documentElement.dataset.theme = stored;
    setReady(true);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("numination-theme", next);
  };

  if (!ready) {
    return <button type="button" className={s.themeBtn} aria-label="Cambiar tema" disabled />;
  }

  return (
    <button
      type="button"
      className={s.themeBtn}
      onClick={toggle}
      aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
