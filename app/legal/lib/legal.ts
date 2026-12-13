export const SUPPORT_EMAIL = "support@numination.app";
export const SECURITY_EMAIL = "security@numination.app";

export type LegalBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: readonly string[] };

export type LegalSection = {
  id: string;
  title: string;
  blocks: readonly LegalBlock[];
};

export type LegalContact = {
  label: string;
  email: string;
};

export type LegalDocument = {
  title: string;
  description: string;
  lastUpdatedLabel: string;
  lastUpdated: string;
  tocLabel: string;
  backLinkLabel: string;
  contactHeading: string;
  sections: readonly LegalSection[];
  contacts: readonly LegalContact[];
};

const SHARED_CONTACTS: readonly LegalContact[] = [
  { label: "Soporte general", email: SUPPORT_EMAIL },
  { label: "Seguridad y datos", email: SECURITY_EMAIL },
];

export const termsDocument: LegalDocument = {
  title: "Términos de uso",
  description:
    "Los términos que regulan el acceso y el uso de la plataforma Numination.",
  lastUpdatedLabel: "Última actualización:",
  lastUpdated: "[fecha]",
  tocLabel: "En esta página",
  backLinkLabel: "Volver a la landing",
  contactHeading: "Si tienes preguntas sobre estos documentos, escríbenos.",
  sections: [
    {
      id: "acceptance",
      title: "Aceptación de los términos",
      blocks: [
        {
          type: "paragraph",
          text: "Al acceder o utilizar Numination, aceptas cumplir con estos Términos de uso. Si no estás de acuerdo con alguna parte de este documento, por favor no utilices la plataforma. El uso continuo del servicio implica la aceptación de las condiciones aquí descritas.",
        },
      ],
    },
    {
      id: "what-is",
      title: "Qué es Numination",
      blocks: [
        {
          type: "paragraph",
          text: "Numination es una plataforma de inteligencia artificial diseñada para ayudarte a resolver problemas de software y de estudio. Te permite formular preguntas, analizar código, explorar conceptos técnicos y organizar tu trabajo en un entorno enfocado en la claridad y la productividad.",
        },
      ],
    },
    {
      id: "account",
      title: "Cuenta",
      blocks: [
        {
          type: "paragraph",
          text: "Para acceder a las funciones de la plataforma, debes crear una cuenta proporcionando información verdadera y actualizada. Durante el registro solicitaremos:",
        },
        {
          type: "list",
          items: [
            "Registro: un correo electrónico válido y una contraseña segura de acceso compatible.",
            "Verificación de correo: debes confirmar tu dirección de correo electrónico para activar tu cuenta y recibir avisos importantes.",
            "Verificación de edad: debes tener la edad mínima legal requerida en tu país para usar servicios digitales de forma independiente, o contar con la autorización de tu representante legal.",
          ],
        },
        {
          type: "paragraph",
          text: "Eres responsable de mantener la confidencialidad de tus credenciales y de toda la actividad que ocurra bajo tu cuenta.",
        },
      ],
    },
    {
      id: "acceptable-use",
      title: "Uso permitido y uso prohibido",
      blocks: [
        {
          type: "paragraph",
          text: "Puedes usar Numination para fines personales, académicos o profesionales legítimos, respetando siempre las leyes vigentes y los derechos de terceros.",
        },
        {
          type: "paragraph",
          text: "No está permitido:",
        },
        {
          type: "list",
          items: [
            "Utilizar la plataforma para actividades ilegales, fraudulentas o que dañen a otras personas.",
            "Intentar vulnerar la seguridad, el rendimiento o la disponibilidad del servicio mediante accesos no autorizados o sobrecarga automática.",
            "Compartir, revender o transferir tu cuenta a terceros sin autorización previa.",
            "Generar o distribuir contenido que infrinja derechos de propiedad intelectual o de privacidad de otros.",
          ],
        },
      ],
    },
    {
      id: "credits",
      title: "Créditos",
      blocks: [
        {
          type: "paragraph",
          text: "Al crear tu cuenta en Numination, se te otorgan 2.000 créditos iniciales para que puedas explorar y utilizar las herramientas de inteligencia artificial de la plataforma. Los créditos se consumen según el uso que hagas del servicio y no tienen valor monetario fuera de la plataforma.",
        },
      ],
    },
    {
      id: "your-content",
      title: "Contenido",
      blocks: [
        {
          type: "paragraph",
          text: "Todo el contenido que escribes, subes o compartes en Numination sigue siendo tuyo. Conservas todos los derechos sobre tus textos, fragmentos de código y materiales de estudio.",
        },
        {
          type: "paragraph",
          text: "Las respuestas generadas por inteligencia artificial se ofrecen como apoyo informativo y de productividad. Debido a la naturaleza de estos sistemas, la respuesta de la IA puede contener errores, imprecisiones o información desactualizada, por lo que se debe revisar y validar antes de aplicarla en proyectos reales o evaluaciones académicas.",
        },
      ],
    },
    {
      id: "chats",
      title: "Chats incógnito y chats guardados",
      blocks: [
        {
          type: "paragraph",
          text: "Numination te ofrece dos modalidades para gestionar tus conversaciones:",
        },
        {
          type: "list",
          items: [
            "Chats guardados: se almacenan en tu historial para que puedas consultarlos, retomarlos y organizarlos cuando lo necesites.",
            "Chats incógnito: están pensados para consultas puntuales que no deseas conservar en tu historial y no permanecen una vez finalizada la sesión.",
          ],
        },
      ],
    },
    {
      id: "suspension",
      title: "Suspensión y cancelación de cuenta",
      blocks: [
        {
          type: "paragraph",
          text: "Puedes cancelar tu cuenta en cualquier momento si decides dejar de usar Numination. Por nuestra parte, podemos suspender o cancelar el acceso a una cuenta si detectamos un incumplimiento de estos términos, un uso abusivo del servicio o riesgos para la seguridad de la plataforma y sus usuarios.",
        },
      ],
    },
    {
      id: "changes",
      title: "Cambios a estos términos",
      blocks: [
        {
          type: "paragraph",
          text: "Podemos actualizar estos Términos de uso ocasionalmente para reflejar mejoras en el servicio o cambios normativos. Cuando realicemos modificaciones relevantes, actualizaremos la fecha en la parte superior de esta página y te lo notificaremos por los medios habituales dentro de la plataforma o por correo electrónico.",
        },
      ],
    },
    {
      id: "governing-law",
      title: "Ley aplicable",
      blocks: [
        {
          type: "paragraph",
          text: "Estos Términos de uso se rigen e interpretan de acuerdo con las leyes de la República de Colombia. Cualquier controversia relacionada con el uso de la plataforma será resuelta ante las autoridades competentes de Colombia.",
        },
      ],
    },
    {
      id: "contact",
      title: "Contacto",
      blocks: [
        {
          type: "paragraph",
          text: "Si tienes dudas sobre estos Términos de uso o necesitas comunicarte con nuestro equipo, puedes escribirnos directamente a support@numination.app.",
        },
      ],
    },
  ],
  contacts: SHARED_CONTACTS,
};

export const privacyDocument: LegalDocument = {
  title: "Política de privacidad",
  description:
    "Cómo Numination recoge, usa y protege tus datos personales.",
  lastUpdatedLabel: "Última actualización:",
  lastUpdated: "[fecha]",
  tocLabel: "En esta página",
  backLinkLabel: "Volver a la landing",
  contactHeading: "Si tienes preguntas sobre estos documentos, escríbenos.",
  sections: [
    {
      id: "controller",
      title: "Responsable del tratamiento",
      blocks: [
        {
          type: "paragraph",
          text: "El responsable del tratamiento de los datos personales recogidos a través de Numination es Numination. Para cualquier asunto relacionado con la privacidad o el tratamiento de tus datos, puedes escribirnos directamente a security@numination.app.",
        },
      ],
    },
    {
      id: "data-we-collect",
      title: "Datos que se recogen",
      blocks: [
        {
          type: "paragraph",
          text: "Para ofrecer el servicio de manera adecuada, recogemos únicamente la información necesaria:",
        },
        {
          type: "list",
          items: [
            "Tu dirección de correo electrónico y los datos básicos de tu cuenta.",
            "Los chats guardados dentro de tu espacio de trabajo.",
            "Datos técnicos de uso para el funcionamiento del servicio.",
            "Cualquier información adicional que decidas compartir voluntariamente dentro de la plataforma.",
          ],
        },
      ],
    },
    {
      id: "how-we-use",
      title: "Cómo se usan los datos",
      blocks: [
        {
          type: "paragraph",
          text: "Utilizamos tus datos exclusivamente para prestar el servicio, mantener tu cuenta activa y segura, responder a tus solicitudes y mejorar la calidad y estabilidad de Numination.",
        },
      ],
    },
    {
      id: "chat-history",
      title: "Historial de chats",
      blocks: [
        {
          type: "paragraph",
          text: "Los chats normales se guardan en tu cuenta para que puedas consultarlos cuando lo necesites. Por el contrario, los chats en modo incógnito no se guardan ni aparecen en tu historial. Puedes borrar tus conversaciones en cualquier momento desde la sección de Ajustes.",
        },
      ],
    },
    {
      id: "anonymous-usage",
      title: "Datos de uso anónimos",
      blocks: [
        {
          type: "paragraph",
          text: "Los datos de uso anónimos se comparten únicamente si tú lo autorizas de forma expresa desde Ajustes. Puedes cambiar esta preferencia en cualquier momento.",
        },
      ],
    },
    {
      id: "model-training",
      title: "Entrenamiento de modelos",
      blocks: [
        {
          type: "paragraph",
          text: "Tus conversaciones no se utilizan para entrenar modelos de inteligencia artificial. Tienes el control total sobre tu historial y puedes eliminar tus chats cuando quieras.",
        },
      ],
    },
    {
      id: "infrastructure",
      title: "Proveedores de infraestructura",
      blocks: [
        {
          type: "paragraph",
          text: "Utilizamos Supabase como proveedor de infraestructura para almacenar de forma segura las cuentas de usuario y los datos necesarios para operar el servicio.",
        },
      ],
    },
    {
      id: "rights",
      title: "Derechos del titular",
      blocks: [
        {
          type: "paragraph",
          text: "Como titular de tus datos personales, tienes derecho a:",
        },
        {
          type: "list",
          items: [
            "Conocer qué datos personales tenemos sobre ti.",
            "Actualizar y rectificar tu información cuando sea necesario.",
            "Solicitar la supresión de tus datos.",
            "Revocar la autorización otorgada para el tratamiento de datos.",
          ],
        },
      ],
    },
    {
      id: "security",
      title: "Seguridad",
      blocks: [
        {
          type: "paragraph",
          text: "Aplicamos medidas técnicas y organizativas razonables para proteger tu información frente a accesos no autorizados, pérdida o alteración. Si detectas cualquier vulnerabilidad o incidente de seguridad, por favor repórtalo de inmediato a security@numination.app.",
        },
      ],
    },
    {
      id: "legal-framework",
      title: "Marco legal",
      blocks: [
        {
          type: "paragraph",
          text: "Esta política se rige por la Ley 1581 de 2012 de protección de datos personales y el Decreto 1377 de 2013 de la República de Colombia, así como por las normas que los complementen o sustituyan.",
        },
      ],
    },
    {
      id: "changes",
      title: "Cambios a esta política",
      blocks: [
        {
          type: "paragraph",
          text: "Podemos actualizar esta política de privacidad ocasionalmente para reflejar mejoras en el servicio o cambios normativos. Cuando lo hagamos, actualizaremos la fecha indicada al inicio de este documento.",
        },
      ],
    },
    {
      id: "contact",
      title: "Contacto",
      blocks: [
        {
          type: "paragraph",
          text: "Si deseas ejercer tus derechos o tienes alguna consulta sobre esta política, escríbenos a security@numination.app.",
        },
      ],
    },
  ],
  contacts: SHARED_CONTACTS,
};