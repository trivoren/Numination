import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { rutaCanonica } from "@/lib/sitio";

export const metadata = {
  title: "Términos y Condiciones — Numination AI",
  description:
    "Condiciones de acceso y uso de Numination AI, su workspace, herramientas de IA y funciones relacionadas.",
  alternates: {
    canonical: rutaCanonica("/terminos"),
  },
  openGraph: {
    title: "Términos y Condiciones — Numination AI",
    description:
      "Condiciones de acceso y uso de Numination AI, su workspace, herramientas de IA y funciones relacionadas.",
    url: rutaCanonica("/terminos"),
    siteName: "Numination",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Términos y Condiciones Numination",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Términos y Condiciones — Numination AI",
    description:
      "Condiciones de acceso y uso de Numination AI, su workspace, herramientas de IA y funciones relacionadas.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const sections = [
  {
    title: "1. Objeto y aceptación",
    paragraphs: [
      "Estos Términos y Condiciones regulan el acceso y uso de Numination AI, su sitio web, aplicación y las funciones que estén disponibles en cada momento. Al acceder o utilizar el servicio, declaras que has leído y comprendido estas condiciones. Si no estás de acuerdo, debes dejar de utilizarlo.",
      "Cuando una función tenga condiciones adicionales, estas se aplicarán junto con los presentes términos. Nada de lo aquí dispuesto elimina los derechos que te reconozca la legislación aplicable.",
    ],
  },
  {
    title: "2. Requisitos de edad",
    paragraphs: [
      "Numination está destinado a personas de 14 años o más, de acuerdo con el control de edad presentado durante el registro. No debes falsear tu edad ni utilizar la cuenta de otra persona para eludir este requisito.",
      "Si eres menor de edad, utiliza el servicio con la orientación de tu madre, padre o representante legal cuando corresponda. No compartas datos personales sensibles ni información privada de otras personas en tus consultas.",
    ],
  },
  {
    title: "3. Cuenta y autenticación",
    paragraphs: [
      "El acceso puede depender de los métodos de autenticación habilitados, como Google o GitHub. El uso de esos proveedores también está sujeto a sus propias condiciones.",
      "Eres responsable de proteger tus credenciales, revisar la actividad de tu cuenta y notificarnos si detectas un acceso no autorizado. No compartas tu sesión ni permitas que otras personas utilicen tu cuenta para actividades indebidas.",
      "Podremos limitar o suspender el acceso cuando sea razonablemente necesario para proteger el servicio, a sus usuarios o cumplir la ley. Cuando sea posible, informaremos el motivo y los pasos disponibles para resolver la situación.",
    ],
  },
  {
    title: "4. Descripción del servicio",
    paragraphs: [
      "Numination es un workspace que puede incluir conversación con inteligencia artificial, herramientas para programación, proyectos, archivos, memoria, búsqueda, generación de imágenes, notificaciones y otras funciones. La disponibilidad, los modelos y los límites pueden cambiar según la versión, la capacidad técnica y las condiciones de los proveedores.",
      "Una función que aparezca anunciada, planificada o en desarrollo no se considera disponible hasta que pueda utilizarse efectivamente. No garantizamos que todas las funciones estén disponibles de forma permanente, en todas las regiones o en todos los dispositivos.",
    ],
  },
  {
    title: "5. Uso permitido y prohibiciones",
    paragraphs: [
      "Debes utilizar Numination de forma lícita, segura y respetuosa. No puedes utilizarlo para vulnerar derechos de terceros, cometer fraudes, acosar, suplantar identidades, distribuir contenido ilícito, infringir derechos de autor o facilitar daños a personas o sistemas.",
      "Tampoco puedes intentar acceder sin autorización a cuentas, datos, infraestructura o servicios; interferir con la disponibilidad; evadir límites de seguridad; introducir código malicioso; extraer datos de forma abusiva; ni utilizar el servicio para vulnerar la ley o las condiciones de proveedores externos.",
      "Debes contar con los permisos necesarios para subir archivos, código, imágenes y cualquier otro contenido. No introduzcas secretos, contraseñas, claves API o información confidencial que no sea necesario procesar.",
    ],
  },
  {
    title: "6. Inteligencia artificial y resultados",
    paragraphs: [
      "Las respuestas y el código generados por IA pueden ser incorrectos, incompletos, desactualizados, inseguros o inadecuados para tu situación. Los resultados pueden variar según el modelo, el contexto y la disponibilidad del proveedor.",
      "Debes revisar, probar y validar los resultados antes de utilizarlos, especialmente si afectan datos, seguridad informática, decisiones económicas, asuntos legales, salud o sistemas en producción. No consideres las respuestas como asesoramiento profesional ni como una garantía de exactitud.",
      "Los resultados pueden coincidir con contenido generado para otras personas y pueden contener errores o referencias inexistentes. Eres responsable de evaluar si puedes utilizarlos y de verificar las licencias, los derechos de terceros y los requisitos legales aplicables.",
    ],
  },
  {
    title: "7. Coder, código y proyectos",
    paragraphs: [
      "Las herramientas de programación pueden analizar entradas, proponer código, ayudar a depurar y trabajar con los archivos o proyectos que facilites, según las funciones habilitadas. Revisa cada cambio y realiza copias de seguridad antes de modificar proyectos importantes.",
      "No ejecutes código generado sin comprender sus posibles efectos. Las pruebas deben realizarse en entornos apropiados y con permisos legítimos. No uses las herramientas para acceder a sistemas ajenos ni para crear o desplegar funciones maliciosas.",
      "La disponibilidad de vista previa, ejecución, almacenamiento de archivos e historial de proyectos puede depender de la versión y de la infraestructura. No garantizamos que los proyectos o cambios estén siempre disponibles ni que una ejecución se complete sin errores.",
    ],
  },
  {
    title: "8. Contenido y propiedad intelectual",
    paragraphs: [
      "Conservas los derechos que te correspondan sobre el contenido que aportes. En la medida necesaria para operar las funciones que solicites, autorizas a Numination a alojar, reproducir, transmitir, procesar y mostrar ese contenido dentro del servicio. Esta autorización se limita a esos fines y no transfiere la propiedad de tu contenido a Numination.",
      "Declaras que tienes los derechos o permisos necesarios para utilizar el contenido que subas. No debes infringir derechos de autor, marcas, privacidad, confidencialidad u otros derechos de terceros.",
      "Los nombres, marcas, diseños y elementos propios de Numination pertenecen a sus respectivos titulares y no pueden utilizarse como si fueran tuyos sin autorización. Los componentes de terceros mantienen sus licencias y condiciones correspondientes.",
    ],
  },
  {
    title: "9. Memoria, chats y archivos",
    paragraphs: [
      "Las funciones de memoria, historial, proyectos y archivos, cuando estén disponibles, sirven para proporcionar continuidad y facilitar el trabajo. No debes asumir que toda información se conservará indefinidamente, que todos los chats serán recordados o que un archivo se podrá recuperar siempre.",
      "No utilices estas funciones como único respaldo de información importante. Conserva copias propias de los archivos y resultados que no puedas permitirte perder.",
      "El tratamiento de información personal se explica con más detalle en la Política de Privacidad.",
    ],
  },
  {
    title: "10. Créditos, planes y recargas",
    paragraphs: [
      "Si la cuenta dispone de un sistema de créditos, su saldo y consumo se rigen por la información que se muestre en la interfaz y por las condiciones vigentes de la función. El consumo puede variar según la herramienta, el modelo, la longitud de la solicitud y el procesamiento requerido.",
      "Los precios, planes, límites, promociones y opciones de recarga solo se consideran vigentes cuando se muestran claramente antes de confirmar una operación. Una función de pago anunciada o en desarrollo no implica que ya se puedan realizar pagos.",
      "Cuando se habiliten pagos o recargas, se informará el importe y las condiciones aplicables antes de confirmar. Los comprobantes, cobros erróneos, solicitudes de reembolso y demás reclamaciones se revisarán conforme a las condiciones comunicadas y a la legislación aplicable. Estos términos no eliminan los derechos legales del consumidor.",
      "No intentes manipular saldos, reutilizar comprobantes, provocar recargas duplicadas ni eludir los controles de pago. Los créditos promocionales, si existen, pueden tener límites comunicados al usuario.",
    ],
  },
  {
    title: "11. Proveedores externos",
    paragraphs: [
      "Numination puede depender de proveedores externos para autenticación, alojamiento, procesamiento de IA, búsqueda, pagos u otras funciones. El uso de una función puede implicar que los datos necesarios se transmitan al proveedor correspondiente para procesar tu solicitud.",
      "Los proveedores externos tienen sus propias condiciones, políticas de privacidad, límites, disponibilidad y mecanismos de tratamiento de datos. Numination no controla todas sus decisiones operativas ni puede garantizar que sus servicios estén siempre disponibles.",
    ],
  },
  {
    title: "12. Disponibilidad y cambios",
    paragraphs: [
      "El servicio puede experimentar interrupciones, mantenimiento, errores, límites de uso o cambios de proveedor. Trabajamos para mantenerlo disponible, pero no prometemos funcionamiento ininterrumpido ni ausencia total de errores.",
      "Podemos modificar, añadir, limitar o retirar funciones por razones técnicas, de seguridad, legales o de producto. Cuando un cambio material afecte las condiciones de uso, procuraremos comunicarlo de forma razonable. Si no aceptas los cambios aplicables, debes dejar de utilizar el servicio.",
    ],
  },
  {
    title: "13. Suspensión y terminación",
    paragraphs: [
      "Podremos restringir o terminar el acceso cuando exista una infracción de estos términos, un riesgo para la seguridad, un requerimiento legal o una necesidad operativa justificada. Cuando sea razonablemente posible, se informará la decisión y el procedimiento disponible para solicitar una revisión.",
      "Puedes dejar de utilizar Numination en cualquier momento. Para solicitar la gestión o eliminación de información asociada a tu cuenta, consulta la Política de Privacidad y utiliza los canales oficiales de contacto.",
    ],
  },
  {
    title: "14. Responsabilidad y límites",
    paragraphs: [
      "En la medida permitida por la ley, Numination no garantiza que el servicio satisfaga todas tus necesidades, que los resultados sean correctos o que no se produzcan interrupciones, pérdida de datos o incompatibilidades.",
      "Eres responsable de las decisiones que tomes a partir de los resultados y de mantener copias de seguridad razonables. Nada en estos términos excluye o limita responsabilidades que legalmente no puedan excluirse, ni los derechos irrenunciables que te correspondan como consumidor.",
    ],
  },
  {
    title: "15. Privacidad y datos personales",
    paragraphs: [
      "El tratamiento de los datos personales se rige por la Política de Privacidad de Numination y por la legislación aplicable. Esta política explica las categorías de información tratadas, las finalidades, los proveedores involucrados y los mecanismos para ejercer tus derechos.",
      "Puedes consultar la Política de Privacidad en la sección correspondiente del sitio web. Estos términos no sustituyen esa política ni una autorización de tratamiento cuando la ley la requiera.",
    ],
  },
  {
    title: "16. Legislación y reclamaciones",
    paragraphs: [
      "Estos términos se interpretan conforme a la legislación aplicable en Colombia, sin perjuicio de las normas imperativas y los derechos que puedan corresponderte en tu lugar de residencia.",
      "Si tienes una pregunta, reclamación o solicitud relacionada con el servicio, contacta al equipo de Numination mediante los canales oficiales publicados en su sitio web o repositorio. Las controversias se atenderán conforme a la normativa aplicable y a las autoridades competentes.",
    ],
  },
  {
    title: "17. Modificaciones y contacto",
    paragraphs: [
      "Podremos actualizar estos términos para reflejar cambios legales, técnicos o funcionales. La fecha de actualización se mostrará en esta página. Cuando los cambios sean relevantes, procuraremos comunicarlos por un medio razonable.",
      "Si tienes dudas sobre estos términos, utiliza los canales oficiales de contacto de Numination publicados en su sitio web o repositorio de GitHub.",
    ],
  },
];

export default function TerminosPage() {
  return (
    <main className="relative">
      <Navbar />
      <article className="mx-auto max-w-3xl px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
          Legal
        </p>
        <h1 className="text-[36px] font-semibold leading-tight tracking-tight text-white sm:text-[48px]">
          Términos y Condiciones
        </h1>
        <p className="mt-3 text-[13px] text-white/40">
          Última actualización: 18 de octubre de 2026
        </p>

        <div className="prose prose-invert mt-10 max-w-none space-y-6 text-[14.5px] leading-relaxed text-white/60">
          <p>
            Estos términos explican las reglas básicas para utilizar
            Numination AI. Léelos junto con nuestra Política de Privacidad.
            Si no estás de acuerdo con estas condiciones, no utilices el
            servicio.
          </p>

          {sections.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="pt-4 text-[18px] font-medium text-white">
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </article>
      <Footer />
    </main>
  );
}
