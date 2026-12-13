"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useId, useState } from "react";

interface PasswordFieldProps {
  /** Texto visible y accesible del campo. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: "current-password" | "new-password" | "off";
  /** Forma del campo: redondo (login) o rectangular (resto). */
  shape?: "full" | "lg";
  /** Marca el campo como inválido sin revelar el motivo. */
  invalid?: boolean;
}

/**
 * Campo de contraseña con botón para mostrar u ocultar. Compartido por
 * login, registro y restablecer contraseña.
 */
export function PasswordField({
  label,
  value,
  onChange,
  autoComplete = "current-password",
  shape = "lg",
  invalid = false,
}: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  const inputClasses = [
    "h-[58px] w-full bg-white pl-[58px] pr-14 text-[16px] font-medium text-[#14151a] outline-none transition-all placeholder:font-medium placeholder:text-[#8b8fa3] focus:ring-4 focus:ring-[#2a3356]/10 sm:h-[64px] sm:pl-[64px] sm:text-[16.5px]",
    shape === "full" ? "rounded-full" : "rounded-[16px]",
    invalid
      ? "border border-red-500 focus:border-red-500"
      : "border border-[#e2e4ee] focus:border-[#2a3356]",
  ].join(" ");

  return (
    <div className="relative">
      <Lock
        className="pointer-events-none absolute left-5 top-1/2 h-[21px] w-[21px] -translate-y-1/2 text-[#1f2a4a] sm:left-6"
        strokeWidth={1.7}
        aria-hidden="true"
      />
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        aria-label={label}
        aria-invalid={invalid || undefined}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClasses}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#8b8fa3] outline-none transition-colors hover:text-[#1f2a4a] focus-visible:ring-4 focus-visible:ring-[#2a3356]/15"
      >
        {visible ? (
          <EyeOff className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Eye className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}