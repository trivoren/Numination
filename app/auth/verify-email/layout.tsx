import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Verifica tu correo · Numination",
  description:
    "Confirma tu correo electrónico para activar tu cuenta de Numination.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthVerifyEmailLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}