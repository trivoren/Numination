import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Cómo reportar un error o bug en Numination";
const PAGE_DESCRIPTION =
  "Guía paso a paso para reportar errores, fallos o comportamientos inesperados en Numination: qué información incluir y cómo contactar al soporte.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://numination.app/guias/reportar-bugs",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://numination.app/guias/reportar-bugs",
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Reportar un error en Numination",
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

export default function ReportarBugsPage() {
  return (
    <main className="relative">
      <section className="max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:pt-20 sm:pb-24">
        <h1 className="text-3xl font-bold mb-6">{PAGE_TITLE}</h1>
        <p className="text-lg text-gray-300 mb-10">{PAGE_DESCRIPTION}</p>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Antes de reportar</h2>
          <p className="text-gray-400 mb-4">
            Antes de enviar un reporte, verifica que el problema no esté ya
            documentado en la documentación o en las preguntas frecuentes.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Revisa la página de preguntas frecuentes.</li>
            <li>Prueba cerrar la sesión y volver a iniciarla.</li>
            <li>Prueba desde otro navegador o dispositivo.</li>
            <li>Confirma que tienes conexión a internet estable.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Qué información incluir</h2>
          <p className="text-gray-400 mb-4">
            Para que el equipo de soporte pueda investigar el problema, incluye
            la mayor cantidad de detalles posible:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Navegador y versión (ej. Chrome 120, Firefox 121).</li>
            <li>Sistema operativo (ej. Windows 11, macOS 14, Android 14).</li>
            <li>Página donde ocurrió el error (URL exacta).</li>
            <li>Pasos para reproducir el problema.</li>
            <li>Qué esperabas que sucediera y qué sucedió en su lugar.</li>
            <li>Captura de pantalla del error, si es posible.</li>
            <li>Mensaje de error completo, si lo muestra la pantalla.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Dónde reportar</h2>
          <p className="text-gray-400 mb-4">
            Envía el reporte a través de los canales de contacto publicados en
            el sitio web oficial de Numination. Incluye tu correo electrónico
            para recibir respuesta.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>No incluyas contraseñas ni credenciales en el reporte.</li>
            <li>No compartas capturas con información personal sensible.</li>
            <li>No envíes códigos de recuperación ni tokens de sesión.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">Tiempos de respuesta</h2>
          <p className="text-gray-400 mb-4">
            Los reportes se revisan en orden de llegada. El tiempo de respuesta
            depende de la gravedad del problema y de la información proporcionada.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-6">
            <li>Errores críticos (no se puede iniciar sesión): prioridad alta.</li>
            <li>Errores menores (texto mal mostrado): revisión en próximas versiones.</li>
            <li>Sugerencias de mejora: se evalúan para futuras actualizaciones.</li>
          </ul>
        </section>

        <section className="pt-8 border-t border-white/6">
          <h2 className="text-xl font-semibold mb-4">Siguiente paso</h2>
          <p className="text-gray-400 mb-4">
            Si necesitas ayuda inmediata, inicia sesión y usa el chat de
            Numination para consultar directamente.
          </p>
          <div className="flex gap-3">
            <a
              href="/chat"
              className="flex-1 inline-block rounded-xl border border-white/6 px-5 py-3 text-sm font-medium text-center text-white hover:bg-white/5 transition-colors"
            >
              Abrir el chat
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
