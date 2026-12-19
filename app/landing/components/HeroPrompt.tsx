"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { urls } from "@/app/shared/lib/urls";
import s from "../landing.module.css";

export function HeroPrompt() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = value.trim();
    const base = urls.chatLogin || "/auth/login";
    if (q) {
      router.push(`${base}?next=${encodeURIComponent("/chat")}&prompt=${encodeURIComponent(q)}`);
    } else {
      router.push(base);
    }
  }

  return (
    <form className={s.promptCard} onSubmit={onSubmit}>
      <div className={s.promptRow}>
        <input
          className={s.promptInput}
          type="text"
          name="prompt"
          placeholder="Numination, ayúdame a construir…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
        />
        <button type="submit" className={s.promptGo} aria-label="Continuar">
          →
        </button>
      </div>
    </form>
  );
}
