import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iniciar sesión · Numination",
  description: "Accede a tu cuenta de Numination para usar el chat y el Coder de IA.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-[#f5f3ff]">
      {children}
    </div>
  );
}
