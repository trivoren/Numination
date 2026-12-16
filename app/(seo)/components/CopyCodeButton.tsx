"use client";

import { useState } from "react";
import styles from "./seo.module.css";

interface CopyCodeButtonProps {
  code: string;
  children?: React.ReactNode;
}

export function CopyCodeButton({ code, children }: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback para navegadores que no soportan clipboard API
      const textarea = document.createElement("textarea");
      textarea.value = code;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Si falla, mostramos un mensaje visual pero no rompemos la página
        console.warn("No se pudo copiar al portapapeles");
      }
      document.body.removeChild(textarea);
    }
  };

  return (
    <button
      className={`${styles.copyButton} ${copied ? styles.copied : ""}`}
      onClick={handleCopy}
      aria-label={copied ? "Copiado" : "Copiar código"}
      type="button"
    >
      {copied ? "¡Copiado!" : children || "Copiar"}
    </button>
  );
}