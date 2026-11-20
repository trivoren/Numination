"use client";

import Image from "next/image";

type BrandLogoProps = {
  /** Tamaño cuadrado del logo en px (ancho y alto). */
  size?: number;
  /** Clase extra de Tailwind. */
  className?: string;
  /** Texto alternativo. */
  alt?: string;
};

export default function BrandLogo({
  size = 40,
  className,
  alt = "Numination",
}: BrandLogoProps) {
  return (
    <span className={`inline-block relative ${className ?? ""}`}>
      <Image
        src="/logo.png"
        alt={alt}
        width={size}
        height={size}
        className={`block rounded-xl shadow-sm ${size <= 48 ? "rounded-lg" : "rounded-xl"}`}
      />
      <span className="absolute inset-0" aria-hidden="true" />
    </span>
  );
}
