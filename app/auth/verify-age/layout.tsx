import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Verifica tu edad · Numination",
  description:
    "Confirma que tienes al menos 14 años para usar Numination.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthVerifyAgeLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}