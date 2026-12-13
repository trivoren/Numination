import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Comprobando tu acceso · Numination",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthCallbackLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}