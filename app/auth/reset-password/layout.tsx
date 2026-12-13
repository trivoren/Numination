import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Restablecer contraseña · Numination",
  description:
    "Elige una contraseña nueva para tu cuenta de Numination.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthResetPasswordLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}