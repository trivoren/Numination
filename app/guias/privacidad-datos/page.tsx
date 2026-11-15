import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Cómo Numination protege tus datos";
const PAGE_DESCRIPTION =
  "Guía sobre privacidad y uso de datos en Numination: qué información se recopila, cómo se guarda y cómo gestionar tu cuenta.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/privacidad-datos",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/privacidad-datos",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Privacidad y datos en Numination",
      },
    ],
    locale: "es_CO",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default function PrivacidadDatosPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Qué información se recopila</h2>
          <p className="text-gray-400 mb-4">
            Numination recopila solo la información necesaria para proporcionar
            el servicio:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Correo electrónico y contraseña (hasheada) al crear una cuenta.</li>
            <li>Nombre de usuario y perfil opcional.</li>
            <li>Historial de conversaciones guardado en tu cuenta.</li>
            <li>Archivos y proyectos que subes al Coder.</li>
            <li>Datos de uso agregados para mejorar el servicio.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Cómo se guardan los datos</h2>
          <p className="text-gray-400 mb-4">
            Los datos se almacenan en servidores seguros con acceso restringido.
            Las conversaciones y archivos están asociados a tu cuenta y solo
            tú puedes acceder a ellos.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Las contraseñas se almacenan hasheadas, nunca en texto plano.</li>
            <li>Las sesiones usan cookies seguras y httpOnly.</li>
            <li>Los datos no se venden a terceros.</li>
            <li>No se usan para entrenamiento de modelos sin tu consentimiento.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Gestionar tu cuenta</h2>
          <p className="text-gray-400 mb-4">
            Puedes gestionar tu información desde los ajustes de tu cuenta:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Actualizar tu correo electrónico y contraseña.</li>
            <li>Ver tu historial de conversaciones.</li>
            <li>Eliminar conversaciones individuales.</li>
            <li>Solicitar la eliminación de tu cuenta y datos.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Chat incógnito</h2>
          <p className="text-gray-400 mb-4">
            El chat incógnito no guarda la conversación en tu historial ni la
            vincula a tu cuenta. Úsalo para consultas que no quieras registrar.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Más información</h2>
          <p className="text-gray-400 mb-4">
            Lee la política de privacidad completa para conocer los detalles
            sobre el tratamiento de datos personales.
          </p>
          <div className="flex gap-3">
            <a
              href="/privacidad"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Ver política de privacidad
            </a>
            <a
              href="/auth/login"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Iniciar sesión
            </a>
          </div>
        </section>
      </section>
    </main>
  );
}
