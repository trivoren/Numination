import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iniciar sesión · Numination",
  description: "Accede a tu cuenta de Numination para usar el chat y el Coder de IA.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0f1115]">
      {children}
    </div>
  );
}
