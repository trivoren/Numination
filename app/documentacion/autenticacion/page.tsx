import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Documentación de autenticación de Numination";
const PAGE_DESCRIPTION =
  "Cómo funciona el inicio de sesión en Numination: credenciales, OAuth con Google y GitHub, gestión de sesiones y recuperación de contraseña.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/documentacion/autenticacion",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/documentacion/autenticacion",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Autenticación Numination",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default function AutenticacionPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Cómo iniciar sesión</h2>
          <p className="text-gray-400 mb-4">
            Numination permite iniciar sesión con correo electrónico y
            contraseña, o mediante proveedores externos de identidad.
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-gray-300 mb-6">
            <li>
              Accede a <Link href="/auth/login">numination.app/auth/login</Link>.
            </li>
            <li>Ingresa tu correo electrónico y contraseña.</li>
            <li>Confirma el inicio de sesión para acceder al chat y al Coder.</li>
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Inicio de sesión con OAuth</h2>
          <p className="text-gray-400 mb-4">
            Numination admite inicio de sesión con cuentas externas. Cuando
            eliges un proveedor, serás redirigido a su sitio para autorizar el
            acceso, y luego volverás a Numination.
          </p>
          <table className="w-full text-left text-sm border-collapse mb-6">
            <caption className="sr-only">Proveedores de autenticación OAuth</caption>
            <thead className="bg-white/3">
              <tr>
                <th className="px-4 py-3 font-medium text-white">Proveedor</th>
                <th className="px-4 py-3 font-medium text-white">Qué se comparte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              <tr>
                <td className="px-4 py-4 text-gray-300">Google</td>
                <td className="px-4 py-4 text-gray-300">Correo electrónico y perfil de cuenta</td>
              </tr>
              <tr>
                <td className="px-4 py-4 text-gray-300">GitHub</td>
                <td className="px-4 py-4 text-gray-300">Nombre de usuario y repositorios públicos</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-500">
            Los proveedores OAuth están sujetos a configuración del servidor y
            a la aceptación de sus términos de servicio.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Gestión de sesiones</h2>
          <p className="text-gray-400 mb-4">
            Al iniciar sesión, Numination crea una sesión asociada a tu cuenta.
            Las conversaciones del chat se guardan en tu historial y están
            disponibles en visitas posteriores.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Las sesiones permanecen activas mientras no cierres la sesión.</li>
            <li>Puedes cerrar la sesión desde la barra lateral o los ajustes.</li>
            <li>El historial de conversaciones se asocia a tu cuenta.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Recuperación de contraseña</h2>
          <p className="text-gray-400 mb-4">
            Si olvidaste tu contraseña, usa la opción de recuperación en la
            página de inicio de sesión. Recibirás un enlace en tu correo
            electrónico para establecer una nueva contraseña.
          </p>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Inicia sesión para empezar a usar el chat de Numination y el Coder
            IA en un solo entorno.
          </p>
          <div className="flex gap-3">
            <a
              href="/auth/login"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Iniciar sesión
            </a>
            <a
              href="/auth/login"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Crear cuenta
            </a>
          </div>
        </section>
      </section>
    </main>
  );
}
