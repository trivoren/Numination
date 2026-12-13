import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Cerrando sesión · Numination",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLogoutLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}