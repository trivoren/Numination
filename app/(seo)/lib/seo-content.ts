import type { Metadata } from "next";
import { urls } from "@/app/shared/lib/urls";

export interface SeoPageContent {
  slug: string;
  title: string;
  description: string;
  h1: string;
  intro: [string, string];
  steps: string[];
  tips: string[];
  numinationHelp: string;
  faq: Array<{ question: string; answer: string }>;
}

const baseUrl = "https://numination.app";

function createMetadata(content: SeoPageContent): Metadata {
  return {
    title: content.title,
    description: content.description,
    alternates: { canonical: `${baseUrl}/${content.slug}` },
    openGraph: {
      title: content.title,
      description: content.description,
      type: "article",
      locale: "es_CO",
      images: [{ url: "/assets/img/imagen-desktop-linux.webp", width: 1200, height: 630, alt: content.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: ["/assets/img/imagen-desktop-linux.webp"],
    },
  };
}

function createBreadcrumbJsonLd(slug: string, title: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: "https://numination.app/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: title,
        item: `https://numination.app/${slug}`,
      },
    ],
  };
}

function createArticleJsonLd(content: SeoPageContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: content.h1,
    description: content.description,
    url: `${baseUrl}/${content.slug}`,
    mainEntityOfPage: `${baseUrl}/${content.slug}`,
    author: {
      "@type": "Organization",
      name: "Numination",
      url: "https://numination.app",
    },
    publisher: {
      "@type": "Organization",
      name: "Numination",
      logo: {
        "@type": "ImageObject",
        url: "https://numination.app/assets/img/imagen-desktop-linux.webp",
      },
    },
    datePublished: new Date().toISOString(),
    dateModified: new Date().toISOString(),
    inLanguage: "es",
  };
}

export const seoPages: SeoPageContent[] = [
  {
    slug: "numination-que-es",
    title: "¿Qué es Numination? | IA para chatear y programar",
    description: "Numination une chat con IA, Coder y contexto de proyecto en una sola app. Disponible en Windows, Linux, Android e iOS. Empieza gratis con 2.000 créditos.",
    h1: "¿Qué es Numination?",
    intro: [
      "Numination es una plataforma que reúne chat con IA, un editor de código con IA (Coder) y la memoria de tus proyectos en un solo lugar. En lugar de saltar entre herramientas, tienes todo integrado: conversas, escribes código, organizas archivos y la IA recuerda el contexto completo.",
      "Está pensada para quienes resuelven problemas con código: desarrolladores, estudiantes, freelancers y cualquiera que use IA en su día a día. Funciona en Windows, Linux, Android e iOS con tu cuenta sincronizada."
    ],
    steps: [
      "Crea tu cuenta en chat.numination.app y recibe 2.000 créditos de bienvenida.",
      "Abre el chat y pregunta lo que necesites: código, explicaciones, planes, resúmenes.",
      "Usa el Coder para editar archivos con IA directamente en el navegador.",
      "Crea un proyecto para dar contexto a la IA: archivos, estructura, dependencias.",
      "Descarga la app nativa para Windows, Linux o Android y lleva tu workspace contigo."
    ],
    tips: [
      "Usa proyectos para que la IA entienda tu código base y no solo el archivo abierto.",
      "Los chats incógnito no se guardan: úsalos para consultas puntuales o datos sensibles.",
      "Los créditos se consumen por tokens; revisa tu saldo en la esquina superior derecha."
    ],
    numinationHelp: "Numination te da chat, Coder y contexto de proyecto unificados, con memoria entre sesiones, proyectos sincronizados y apps nativas para que trabajes desde cualquier dispositivo.",
    faq: [
      { question: "¿Para qué sirve Numination?", answer: "Sirve para chatear con IA, programar con asistencia de IA en el navegador (Coder) y organizar proyectos con contexto para que la IA entienda tu código base." },
      { question: "¿En qué sistemas operativo funciona?", answer: "Funciona en Windows, Linux, Android e iOS. La versión web está disponible en cualquier navegador moderno." },
      { question: "¿Cuánto cuesta empezar?", answer: "Empezar es gratis. Al crear tu cuenta recibes 2.000 créditos para usar la IA sin coste inicial." }
    ]
  },
  {
    slug: "numination-ia-chatear-programar",
    title: "IA para chatear y programar en un solo lugar | Numination",
    description: "Chat con IA y editor de código (Coder) unificados. Cambia de conversar a programar sin cambiar de herramienta. Contexto de proyecto, memoria y apps nativas.",
    h1: "IA para chatear y programar en un solo lugar",
    intro: [
      "La mayoría de herramientas te obligan a elegir: o chateas con IA, o usas un IDE con IA. Numination junta ambas cosas. Puedes empezar una conversación, pedir código, abrir ese código en el Coder, editarlo con IA y guardar el archivo en tu proyecto, todo sin salir de la app.",
      "El contexto se mantiene: la IA sabe en qué proyecto estás, qué archivos tienes abiertos y qué has comentado antes. Así evitas repetir información y la ayuda es más precisa."
    ],
    steps: [
      "Abre el chat y describe lo que necesitas: una función, un fix, una arquitectura.",
      "Cuando la IA proponga código, haz clic en 'Abrir en Coder' para editarlo directamente.",
      "En el Coder, usa el chat lateral para pedir cambios en el archivo abierto.",
      "Guarda el archivo; se sincroniza con tu proyecto y la IA lo recuerda.",
      "Vuelve al chat general para seguir conversando o cambia a otro archivo."
    ],
    tips: [
      "Arrastra archivos al chat para darles contexto instantáneo sin crear un proyecto formal.",
      "El Coder tiene vista previa web: ve tu frontend mientras programas.",
      "Usa atajos de teclado (Ctrl+K en el chat, Ctrl+Enter para enviar) para ir más rápido."
    ],
    numinationHelp: "Numination elimina el cambio de contexto: chat y Coder comparten memoria, proyectos y créditos. Editas código con IA y sigues la conversación en el mismo hilo.",
    faq: [
      { question: "¿Puedo usar el chat y el Coder a la vez?", answer: "Sí. El chat lateral en el Coder te permite hablar con la IA mientras editas el archivo. El chat principal sigue disponible en otra pestaña." },
      { question: "¿Se comparte el contexto entre chat y Coder?", answer: "Sí. Los proyectos, archivos abiertos y el historial de conversación son compartidos. La IA sabe en qué estás trabajando." },
      { question: "¿Hay límite de archivos en un proyecto?", answer: "No hay límite estricto de archivos, pero el contexto que cabe en la ventana de la IA depende de los créditos y del modelo activo." }
    ]
  },
  {
    slug: "numination-como-funciona",
    title: "Cómo funciona Numination paso a paso | Guía rápida",
    description: "Guía paso a paso para empezar con Numination: crear cuenta, chatear, usar el Coder, organizar proyectos y sincronizar entre dispositivos. 2.000 créditos gratis al registrarte.",
    h1: "Cómo funciona Numination paso a paso",
    intro: [
      "Numination tiene tres pilares: chat, Coder y proyectos. El chat es para conversar con la IA. El Coder es un editor de código en el navegador donde la IA edita contigo. Los proyectos dan contexto: la IA ve tu estructura de carpetas, archivos y dependencias.",
      "Todo está sincronizado en la nube. Abres la app en Windows, sigues en Android, retomas en Linux. Tu historial, créditos y proyectos viajan contigo."
    ],
    steps: [
      "Entra a chat.numination.app y regístrate (email o GitHub). Recibes 2.000 créditos al instante.",
      "Escribe tu primera pregunta en el chat: código, dudas, planificación, lo que necesites.",
      "Si la respuesta incluye código, haz clic en 'Abrir en Coder' para trabajarlo.",
      "En el Coder, crea o abre archivos. Usa el chat lateral para pedir cambios.",
      "Crea un proyecto desde el menú lateral: arrastra tu carpeta o vincula un repo. La IA indexa el contenido.",
      "Descarga la app nativa (Windows, Linux, Android) y entra con la misma cuenta."
    ],
    tips: [
      "Los créditos se descuentan por tokens de entrada y salida. Modelos más grandes cuestan más por token.",
      "Los chats incógnito no consumen memoria del proyecto ni quedan en el historial.",
      "La vista previa web en el Coder recarga en caliente: verás tus cambios al guardar."
    ],
    numinationHelp: "Numination unifica el flujo: preguntas en el chat, programas en el Coder, das contexto con proyectos. Todo sincronizado, multiplataforma y con 2.000 créditos de bienvenida.",
    faq: [
      { question: "¿Necesito instalar algo para probarlo?", answer: "No. La versión web funciona en cualquier navegador. Solo entra a chat.numination.app y regístrate." },
      { question: "¿Cómo se sincronizan los proyectos entre dispositivos?", answer: "Los proyectos se guardan en la nube vinculados a tu cuenta. Al abrir la app en otro dispositivo, ves los mismos proyectos, archivos e historial." },
      { question: "¿Puedo usar Numination sin conexión a internet?", answer: "La app nativa permite ver proyectos y historial offline, pero el chat y el Coder requieren conexión para llamar a la IA." }
    ]
  },
  {
    slug: "numination-chat",
    title: "Cómo chatear con IA sin cambiar de herramienta | Numination",
    description: "Chat con IA integrado en Numination: conversación continua, memoria de proyectos, chats incógnito y cambio fluido al Coder. Disponible en web y apps nativas.",
    h1: "Cómo chatear con IA sin cambiar de herramienta",
    intro: [
      "El chat de Numination no es un wrapper genérico. Está diseñado para que la conversación fluya hacia código: cualquier respuesta con código se abre en el Coder con un clic. El historial persiste entre sesiones y la IA recuerda el contexto de tu proyecto activo.",
      "Puedes tener varios hilos a la vez, fijar los importantes y usar el modo incógnito para consultas que no quieras guardar. Todo comparte la misma cuenta y créditos."
    ],
    steps: [
      "Abre el chat principal desde la barra lateral o la página de inicio.",
      "Escribe tu consulta. Usa @ para mencionar archivos o carpetas de tu proyecto activo.",
      "Si la respuesta tiene código, haz clic en 'Abrir en Coder' para editarlo.",
      "Crea nuevos hilos con el botón '+' para separar temas sin perder el anterior.",
      "Activa 'Incógnito' en el menú del hilo para chats que no se guardan ni dan contexto."
    ],
    tips: [
      "Arrastra capturas, logs o archivos de texto al chat: la IA los lee y responde sobre ellos.",
      "Fija hilos importantes (estrella) para tenerlos siempre a mano en la barra lateral.",
      "El atajo Ctrl+K enfoca el input del chat desde cualquier parte de la app."
    ],
    numinationHelp: "El chat de Numination comparte memoria con el Coder y los proyectos. Pasas de preguntar a programar en segundos, sin copiar-pegar ni cambiar de ventana.",
    faq: [
      { question: "¿El chat recuerda conversaciones anteriores?", answer: "Sí. El historial persiste entre sesiones y dispositivos. La IA usa el contexto del proyecto activo y el hilo actual." },
      { question: "¿Qué es el modo incógnito?", answer: "Un hilo que no se guarda en el historial, no alimenta la memoria del proyecto y no aparece en la lista de hilos al cerrarlo." },
      { question: "¿Puedo buscar en el historial?", answer: "Sí. La barra de búsqueda en la barra lateral filtra por título, contenido y fechas." }
    ]
  },
  {
    slug: "numination-coder",
    title: "Cómo editar código con IA en el navegador | Numination Coder",
    description: "Coder de Numination: editor de código en el navegador con IA integrada. Vista previa web, chat lateral, archivos y carpetas, sincronización con proyectos. Gratis para empezar.",
    h1: "Cómo editar código con IA en el navegador",
    intro: [
      "El Coder es un editor completo en el navegador: árbol de archivos, pestañas, terminal, vista previa web y chat lateral con IA. La IA edita el archivo abierto, propone cambios, explica código y escribe tests. Los cambios se guardan en tu proyecto y sincronizan al instante.",
      "No necesitas configurar nada: abre el Coder, crea un archivo o abre uno de tu proyecto y empieza a programar con IA. Funciona en Chrome, Firefox, Safari y Edge."
    ],
    steps: [
      "Desde el chat, haz clic en 'Abrir en Coder' en cualquier bloque de código, o ve directo a chat.numination.app/coder.",
      "Crea un archivo nuevo (Ctrl+N) o abre uno existente del árbol lateral.",
      "Escribe código o usa el chat lateral: 'Añade tipado estricto', 'Refactoriza a async/await', 'Escribe tests'.",
      "La IA muestra un diff. Acepta, rechaza o pide ajustes.",
      "Guarda (Ctrl+S). El archivo se sincroniza con tu proyecto y la vista previa recarga."
    ],
    tips: [
      "Usa la vista previa web (botón 'Abrir preview') para ver tu frontend mientras programas.",
      "El chat lateral entiende el archivo abierto: no hace falta copiar el código al chat.",
      "Atajos: Ctrl+K abre el chat lateral, Ctrl+Enter envía, Alt+Click en una variable muestra su definición."
    ],
    numinationHelp: "El Coder de Numination une editor, IA, vista previa y terminal en el navegador. Editas con IA, ves el resultado al instante y todo queda en tu proyecto sincronizado.",
    faq: [
      { question: "¿Qué lenguajes soporta el Coder?", answer: "Todos los lenguajes habituales: JavaScript, TypeScript, Python, Rust, Go, HTML, CSS, JSON, Markdown, SQL, etc. El resaltado y la IA funcionan en todos." },
      { question: "¿Hay terminal en el Coder?", answer: "Sí. El panel inferior incluye una terminal completa para ejecutar comandos, tests, builds, etc." },
      { question: "¿Puedo usar el Coder sin proyecto?", answer: "Sí. Puedes crear archivos sueltos. Para dar contexto a la IA, vincúlalos a un proyecto o arrástralos al chat." }
    ]
  },
  {
    slug: "numination-proyectos",
    title: "Cómo organizar un proyecto con contexto para la IA | Numination",
    description: "Proyectos en Numination: da contexto a la IA con tu estructura de archivos, dependencias y código base. La IA entiende tu proyecto completo y responde mejor. Sincronización multiplataforma.",
    h1: "Cómo organizar un proyecto con contexto para la IA",
    intro: [
      "Un proyecto en Numination es una carpeta que la IA indexa: ve la estructura, lee archivos, entiende dependencias (package.json, requirements.txt, Cargo.toml, etc.). Cuando chateas o usas el Coder con un proyecto activo, la IA sabe en qué trabajas sin que se lo expliques cada vez.",
      "Puedes crear proyectos vacíos, subir carpetas locales o vincular repositorios Git. La sincronización mantiene todo al día entre la web, la app de escritorio y el móvil."
    ],
    steps: [
      "En la barra lateral, haz clic en 'Nuevo proyecto' y elige: 'Crear vacío', 'Subir carpeta' o 'Vincular repo'.",
      "Si subes una carpeta, el explorador de archivos te pide permiso para leerla (File System Access API).",
      "El proyecto aparece en la lista. Haz clic para activarlo: la IA indexa el contenido en segundos.",
      "Ahora el chat y el Coder usan ese proyecto como contexto. Menciona archivos con @ para referenciarlos rápido.",
      "Los cambios en el Coder se guardan en el proyecto. Los cambios locales (si usas la app nativa) sincronizan automáticamente."
    ],
    tips: [
      "Mantén el proyecto enfocado: un repo o carpeta por proyecto. Mezclar codebases distintos confunde a la IA.",
      "Los archivos grandes se indexan por trozos. Si el proyecto es muy grande, la IA prioriza lo reciente y lo referenciado.",
      "Puedes excluir carpetas (node_modules, .git, dist) en la configuración del proyecto para ahorrar tokens."
    ],
    numinationHelp: "Los proyectos de Numination dan a la IA el contexto real de tu codebase: estructura, dependencias, archivos. Preguntas, programas y depuras sin repetir qué hace cada módulo.",
    faq: [
      { question: "¿Cuántos proyectos puedo tener?", answer: "No hay límite de proyectos. Cada uno se indexa por separado y eliges cuál está activo." },
      { question: "¿La IA lee todos los archivos del proyecto?", answer: "Indexa la estructura y lee archivos bajo demanda o cuando los mencionas. Los archivos muy grandes se trocean." },
      { question: "¿Puedo trabajar en un proyecto desde la app móvil?", answer: "Sí. La app Android (y pronto iOS) muestra tus proyectos, archivos y chat con el mismo contexto." }
    ]
  },
  {
    slug: "numination-memoria",
    title: "Cómo la IA recuerda tus conversaciones | Memoria en Numination",
    description: "Memoria persistente en Numination: la IA recuerda hilos, proyectos y contexto entre sesiones y dispositivos. Chats incógnito para privacidad. Control total sobre qué se guarda.",
    h1: "Cómo la IA recuerda tus conversaciones",
    intro: [
      "Numination guarda el historial de cada hilo de chat y el estado de tus proyectos. Cuando vuelves días después, la IA sabe en qué estabas: qué archivos abriste, qué preguntas hiciste, qué decisiones tomaste. La memoria vincula hilos y proyectos para que el contexto sea rico y útil.",
      "Tienes control total: borra hilos, usa modo incógnito para que nada quede guardado, o exporta tu historial. Los créditos y la cuenta son lo único que persiste obligatoriamente."
    ],
    steps: [
      "Chatea con normalidad: cada hilo se guarda automáticamente con título generado por la IA.",
      "Cambia de dispositivo: entra con la misma cuenta y verás los mismos hilos y proyectos.",
      "Para consultas sensibles, abre un hilo nuevo y activa 'Incógnito' (icono de gafas/máscara).",
      "Borra hilos individuales desde el menú del hilo (tres puntos) o vacía el historial en ajustes.",
      "Exporta tu historial en JSON desde Ajustes > Datos si quieres una copia local."
    ],
    tips: [
      "Fija hilos importantes (estrella) para que no se pierdan en la lista al crear muchos nuevos.",
      "El modo incógnito no consume memoria del proyecto: la IA no verá ese hilo como contexto futuro.",
      "Los proyectos recuerdan qué archivos abriste y en qué carpetas navegaste, aunque cierres la app."
    ],
    numinationHelp: "La memoria de Numination une hilos y proyectos: la IA recuerda tu trabajo entre sesiones y dispositivos. Tú decides qué se guarda (todo, nada, o solo lo fijas).",
    faq: [
      { question: "¿Se usa mi historial para entrenar modelos?", answer: "No. Tus conversaciones y código no se usan para entrenar modelos de IA. Solo tú y la IA en tu sesión acceden a ellos." },
      { question: "¿Puedo desactivar la memoria completamente?", answer: "Puedes usar solo hilos incógnito. No hay un interruptor global 'sin memoria', pero cada hilo incógnito es efímero por diseño." },
      { question: "¿Cuánto se guarda del historial?", answer: "No hay límite de tiempo. Los hilos persisten hasta que los borras. El almacenamiento está incluido en tu cuenta." }
    ]
  },
  {
    slug: "numination-creditos",
    title: "Cómo funcionan los créditos en Numination | Precios y uso",
    description: "Créditos en Numination: se consumen por tokens de entrada y salida. 2.000 créditos gratis al registrarte. Modelos tienen coste distinto por token. Consulta tu saldo en la app.",
    h1: "Cómo funcionan los créditos en Numination",
    intro: [
      "Los créditos son la unidad de consumo de la IA en Numination. Cada petición descuenta créditos según los tokens de entrada (tu prompt + contexto) y salida (respuesta de la IA). Diferentes modelos tienen coste distinto por token; la app muestra el coste estimado antes de enviar.",
      "Al crear tu cuenta recibes 2.000 créditos de bienvenida. No hay suscripción obligatoria: compras créditos cuando los necesitas. El saldo se ve en la esquina superior derecha y en Ajustes > Créditos."
    ],
    steps: [
      "Regístrate y verás 2.000 créditos en tu saldo inicial.",
      "Antes de enviar un mensaje, la app muestra el coste estimado en créditos (tokens × modelo).",
      "Al recibir la respuesta, se descuenta el coste real (entrada + salida).",
      "En Ajustes > Créditos ves el historial de consumo: fecha, modelo, tokens, créditos.",
      "Cuando el saldo baje, compra más desde la misma pantalla (tarjeta, PayPal, etc.)."
    ],
    tips: [
      "Modelos más rápidos/pequeños cuestan menos créditos por token. Elige según la tarea.",
      "Los chats incógnito también consumen créditos (la IA procesa la petición), pero no guardan el historial.",
      "Dar mucho contexto (archivos grandes, muchos hilos) aumenta los tokens de entrada y el coste."
    ],
    numinationHelp: "Numination usa créditos por tokens. 2.000 gratis al empezar. Ves el coste antes de enviar, eliges modelo según presupuesto y compras más cuando quieras. Sin suscripción forzosa.",
    faq: [
      { question: "¿Cuántos créditos gasta una pregunta típica?", answer: "Depende del modelo y la longitud. Una pregunta corta con modelo rápido puede costar 10-50 créditos. Una tarea de código con contexto grande y modelo potente puede costar varios cientos." },
      { question: "¿Los créditos caducan?", answer: "No. Los créditos comprados no caducan. Los de bienvenida (2.000) tampoco tienen fecha de expiración." },
      { question: "¿Hay planes mensuales o solo recargas?", answer: "Actualmente solo recargas bajo demanda. Sin suscripción, sin renovación automática. Compras lo que necesitas, cuando lo necesitas." }
    ]
  },
  {
    slug: "numination-incognito",
    title: "Cómo usar un chat que no se guarda | Modo incógnito en Numination",
    description: "Modo incógnito en Numination: hilos que no quedan en el historial, no alimentan la memoria del proyecto y desaparecen al cerrar. Para consultas privadas o puntuales. Gratis y sin límite.",
    h1: "Cómo usar un chat que no se guarda",
    intro: [
      "El modo incógnito crea un hilo efímero: no aparece en la lista de hilos, no se guarda en el historial, no da contexto a la IA para conversaciones futuras y desaparece al cerrar la pestaña o la app. Sirve para consultas con datos sensibles, pruebas rápidas o cuando no quieres que nada quede registrado.",
      "Funciona igual que un chat normal: mismo modelo, mismos créditos, misma IA. La diferencia es solo la persistencia. Puedes abrir cuantos hilos incógnito quieras, sin límite."
    ],
    steps: [
      "En la lista de hilos (barra lateral), haz clic en el botón '+' y elige 'Nuevo hilo incógnito'.",
      "Verás un indicador visual (icono de gafas/máscara) y el fondo del chat cambia ligeramente.",
      "Chatea con normalidad. La IA responde, consume créditos, pero no guarda nada.",
      "Cierra la pestaña o cambia de hilo: el hilo incógnito desaparece sin dejar rastro.",
      "Si necesitas guardar algo de esa conversación, cópialo manualmente antes de cerrar."
    ],
    tips: [
      "Úsalo para pegar logs, claves, datos personales o código privado que no quieras en tu historial.",
      "El modo incógnito no 'ensucia' la memoria del proyecto: la IA no aprenderá de ese hilo para futuras respuestas.",
      "Puedes tener varios hilos incógnito abiertos a la vez en pestañas distintas."
    ],
    numinationHelp: "El modo incógnito de Numination te da un chat totalmente efímero: misma IA, mismos créditos, cero persistencia. Ideal para privacidad, pruebas y consultas puntuales.",
    faq: [
      { question: "¿El modo incógnito consume créditos?", answer: "Sí. La IA procesa la petición igual, así que descuenta créditos por tokens de entrada y salida. Solo no guarda el resultado." },
      { question: "¿Puedo recuperar un hilo incógnito cerrado por error?", answer: "No. Por diseño no hay forma de recuperar un hilo incógnito cerrado. Si crees que lo necesitarás, usa un hilo normal y fíjalo." },
      { question: "¿La IA en incógnito tiene acceso a mis proyectos?", answer: "No. El hilo incógnito no tiene proyecto activo. La IA solo ve lo que escribas en ese hilo." }
    ]
  },
  {
    slug: "numination-descargar",
    title: "Descargar Numination para Windows, Linux, Android o iOS",
    description: "Descarga la app nativa de Numination: Windows (.exe), Linux (.AppImage/.deb), Android (APK/Play Store) e iOS (TestFlight/App Store). Sincronización total con tu cuenta web.",
    h1: "Descargar Numination para Windows, Linux, Android o iOS",
    intro: [
      "Numination tiene apps nativas para que trabajes sin navegador: Windows, Linux, Android y pronto iOS. Las apps comparten la misma cuenta, créditos, proyectos, historial y hilos que la versión web. Abres un proyecto en el escritorio, sigues en el móvil, retomas en Linux.",
      "La descarga es gratuita. En Windows y Linux se autoactualizan. En Android está en Google Play y como APK directo. iOS llegará vía TestFlight y luego App Store."
    ],
    steps: [
      "Ve a numination.app/downloads o abre el menú de la app web y haz clic en 'Descargar app'.",
      "Elige tu plataforma: Windows (.exe), Linux (.AppImage o .deb), Android (Play Store o APK).",
      "Descarga e instala. En Linux, da permisos de ejecución al .AppImage (chmod +x).",
      "Abre la app, entra con tu cuenta (email/GitHub) o regístrate si es la primera vez.",
      "Verás tus proyectos, hilos, créditos y ajustes sincronizados al instante."
    ],
    tips: [
      "Las apps nativas permiten notificaciones push (cuando la IA termina una tarea larga, por ejemplo).",
      "En Linux, el .AppImage es portable: llévalo en un USB y úsalo en cualquier distro sin instalar.",
      "La vista previa web en el Coder funciona igual en la app de escritorio que en el navegador."
    ],
    numinationHelp: "Las apps nativas de Numination (Windows, Linux, Android, iOS) sincronizan todo con la web: proyectos, chat, Coder, créditos, memoria. Descarga gratis, entra con tu cuenta y sigue donde lo dejaste.",
    faq: [
      { question: "¿La app iOS ya está disponible?", answer: "Está en desarrollo. Llegará primero a TestFlight y luego a la App Store. Mientras, usa la web en Safari (añade a pantalla de inicio para experiencia tipo app)." },
      { question: "¿Diferencias entre app nativa y web?", answer: "La app nativa tiene notificaciones, mejor integración del sistema de archivos (File System Access API nativo), atajos de teclado globales y funciona offline para ver proyectos/historial." },
      { question: "¿Puedo usar la app sin conexión a internet?", answer: "Puedes ver proyectos, archivos e historial offline. El chat y el Coder requieren conexión para llamar a la IA." }
    ]
  },

  // Lote 2 (11-20): IA para programar
  {
    slug: "ia-para-programar",
    title: "IA para programar: guía para empezar | Numination",
    description: "Guía para empezar a programar con IA: conceptos básicos, mejores herramientas, flujo de trabajo y ejemplos prácticos. Incluye Coder de Numination gratis.",
    h1: "IA para programar: guía para empezar",
    intro: [
      "Programar con IA no es solo pedir código. Es un flujo: describes el problema, la IA propone una solución, tú la revisas, la adaptas y la integras. Numination te da el Coder para editar ese código con IA en el navegador, sin configurar nada.",
      "Esta guía cubre lo esencial: qué modelos funcionan bien para código, cómo pedir cosas claras, cómo revisar lo que genera la IA y cómo usar el Coder para iterar rápido."
    ],
    steps: [
      "Define el problema en una frase: qué entra, qué sale, qué restricciones hay.",
      "Pide a la IA una solución paso a paso antes de pedir código.",
      "Copia la propuesta al Coder de Numination y pide ajustes allí mismo.",
      "Ejecuta el código en la terminal del Coder para validar que funciona.",
      "Guarda el archivo en tu proyecto para que la IA lo tenga como contexto futuro."
    ],
    tips: [
      "Pide a la IA que explique su razonamiento antes de darte el código.",
      "Divide tareas grandes en funciones pequeñas y pídelas una a una.",
      "Usa el chat lateral del Coder para refactorizar sin cambiar de ventana."
    ],
    numinationHelp: "El Coder de Numination te deja editar código con IA en el navegador, con terminal, vista previa y sincronización de proyectos. Empiezas gratis con 2.000 créditos.",
    faq: [
      { question: "¿Qué modelo de IA es mejor para programar?", answer: "Los modelos especializados en código (como los de la familia Claude o GPT-4) suelen dar mejores resultados. Numination te deja elegir el modelo según la tarea." },
      { question: "¿Puedo usar IA para programar sin saber programar?", answer: "Sí, pero necesitas entender lo que genera la IA para validarlo. Empieza con tareas pequeñas y pide explicaciones." },
      { question: "¿La IA sustituye a un programador?", answer: "No. La IA acelera tareas repetitivas y sugiere soluciones, pero la arquitectura, decisiones de diseño y validación final siguen siendo tuyas." }
    ]
  },
  {
    slug: "ia-revisar-codigo",
    title: "Cómo usar IA para revisar código | Code review con IA",
    description: "Aprende a usar IA para hacer code review: detectar bugs, mejorar estilo, sugerir tests y refactorizar. Usa el Coder de Numination para aplicar cambios al instante.",
    h1: "Cómo usar IA para revisar código",
    intro: [
      "La IA puede actuar como revisor de código: lee tus archivos, detecta problemas de lógica, estilo, seguridad o rendimiento y sugiere mejoras concretas. En Numination, abres el archivo en el Coder y pides la revisión en el chat lateral.",
      "No sustituye a un code review humano, pero atrapa errores obvios y ahorra tiempo en la primera pasada."
    ],
    steps: [
      "Abre el archivo en el Coder (arrástralo al chat o úsalo desde tu proyecto).",
      "En el chat lateral, escribe: 'Revisa este código: busca bugs, problemas de estilo y sugerencias de mejora'.",
      "La IA devuelve una lista de hallazgos con severidad y ubicación.",
      "Pide a la IA que aplique los fixes directamente (muestra diff, tú aceptas).",
      "Ejecuta los tests en la terminal para confirmar que nada se rompió."
    ],
    tips: [
      "Da contexto: di qué hace el archivo, qué framework usa y qué convenciones sigue el proyecto.",
      "Pide revisión por fases: primero lógica, luego estilo, luego tests.",
      "Configura exclusiones (node_modules, generados) para que la IA no revise ruido."
    ],
    numinationHelp: "En el Coder de Numination, el chat lateral revisa el archivo abierto y propone diffs que aplicas con un clic. Terminal y tests integrados para validar al instante.",
    faq: [
      { question: "¿La IA entiende mi codebase completo?", answer: "Si usas proyectos en Numination, la IA indexa la estructura y dependencias. Para revisión puntual, arrastra solo el archivo relevante." },
      { question: "¿Qué tipo de errores detecta la IA?", answer: "Bugs lógicos, off-by-one, null pointers, race conditions, inyección SQL, secretos hardcodeados, código muerto, duplicación, violaciones de SOLID." },
      { question: "¿Puedo usar esto en un PR real?", answer: "Sí. Copia el diff del PR al chat o abre los archivos cambiados en el Coder. La IA revisa los cambios, no todo el repo." }
    ]
  },
  {
    slug: "ia-explicar-error",
    title: "Cómo pedirle a una IA que explique un error de código | Debugging con IA",
    description: "Aprende a pegar errores, traces y logs a la IA para que te explique qué pasó, por qué y cómo arreglarlo. Funciona en el chat de Numination y en el Coder.",
    h1: "Cómo pedirle a una IA que explique un error de código",
    intro: [
      "Los mensajes de error a veces son crípticos. La IA los traduce: te dice qué significa, por qué ocurre en tu código y cómo solucionarlo. En Numination, pegas el error en el chat o en el chat lateral del Coder si el error viene de un archivo abierto.",
      "Cuanto más contexto des (código alrededor, stack trace, versión de librerías), mejor la explicación."
    ],
    steps: [
      "Copia el mensaje de error completo (incluye el stack trace si hay).",
      "Pégalo en el chat de Numination y añade el fragmento de código donde falla.",
      "Si usas el Coder, abre el archivo y usa el chat lateral: 'Explica este error en la línea X'.",
      "La IA te dirá: qué significa el error, causa probable y cómo arreglarlo.",
      "Aplica la fix sugerida y vuelve a ejecutar para confirmar."
    ],
    tips: [
      "Incluye versión de Node/Python, dependencias clave y SO si el error es de entorno.",
      "Si el error es intermitente, describe cuándo pasa y qué has probado ya.",
      "Pide a la IA que te dé un checklist de depuración para la próxima vez."
    ],
    numinationHelp: "El chat de Numination y el chat lateral del Coder explican errores con tu código como contexto. Pegas el trace, la IA apunta a la línea exacta y propone la fix.",
    faq: [
      { question: "¿Funciona con errores de compilación (TypeScript, Rust)?", answer: "Sí. Pega el output del compilador y el código afectado. La IA entiende errores de tipos, imports, lifetimes, etc." },
      { question: "¿Y con errores de runtime en producción?", answer: "Sí. Los logs de error + el código relevante son suficiente. La IA reconstruye el flujo y encuentra la causa raíz." },
      { question: "¿La IA puede depurar sin ver mi código?", answer: "Puede dar causas genéricas, pero para la fix exacta necesita ver el código donde falla. Arrastra el archivo al chat." }
    ]
  },
  {
    slug: "ia-pruebas-unitarias",
    title: "Cómo usar IA para escribir pruebas unitarias | Testing con IA",
    description: "Genera tests unitarios con IA: casos de borde, mocks, coverage. Pide tests en el chat de Numination o en el Coder y ejecútalos en la terminal integrada.",
    h1: "Cómo usar IA para escribir pruebas unitarias",
    intro: [
      "Escribir tests es repetitivo y la IA lo acelera: le das la función, ella genera casos felices, bordes, errores y mocks. En Numination, abres el archivo en el Coder, pides tests en el chat lateral y los ejecutas en la terminal sin salir.",
      "Los tests generados son un borrador: revisa que cubran tus reglas de negocio y ajusta los mocks."
    ],
    steps: [
      "Abre el archivo a testear en el Coder (o arrástralo al chat).",
      "Escribe: 'Genera tests unitarios para la función X. Usa Jest/Vitest/Pytest. Incluye casos de borde y mocks'.",
      "La IA crea el archivo de test (o lo añade al existente).",
      "Ejecuta 'npm test' o 'pytest' en la terminal del Coder.",
      "Si fallan, pídeles a la IA que los arregle basándose en el output."
    ],
    tips: [
      "Da el nombre del framework de testing y convenciones del proyecto (naming, estructura).",
      "Pide tests parametrizados para cubrir muchas entradas con poco código.",
      "Usa la IA para generar factories/fixtures de datos de prueba realistas."
    ],
    numinationHelp: "El Coder de Numination integra terminal y chat lateral: pides tests, la IA los escribe, los ejecutas al instante y iteras sin cambiar de herramienta.",
    faq: [
      { question: "¿Qué frameworks de testing soporta?", answer: "Jest, Vitest, Mocha, Pytest, unittest, Go test, Rust test, JUnit, etc. Dile cuál usas y la IA se adapta." },
      { question: "¿La IA mockea dependencias correctamente?", answer: "Sí, si le das la interfaz o el módulo a mockear. Para librerías externas, a veces hay que ajustar el mock manualmente." },
      { question: "¿Puedo pedir tests de integración o E2E?", answer: "Sí. Describe el flujo (API, DB, UI) y la IA genera el test con las herramientas adecuadas (Supertest, Playwright, Cypress, etc.)." }
    ]
  },
  {
    slug: "ia-depurar-codigo",
    title: "Cómo depurar código paso a paso con IA | Debugging asistido",
    description: "Depura con IA: breakpoints lógicos, inspección de estado, hipótesis de fallo. Usa el chat lateral del Coder de Numination mientras ejecutas en la terminal.",
    h1: "Cómo depurar código paso a paso con IA",
    intro: [
      "Depurar con IA no es magia: es un compañero que razona en voz alta. Le dices qué esperas, qué ves, y la IA sugiere dónde mirar, qué imprimir, qué hipótesis probar. En Numination, usas el chat lateral del Coder mientras corres el código en la terminal.",
      "El flujo: reproduces el bug, describes el comportamiento esperado vs real, la IA propone checks y vas acotando la causa."
    ],
    steps: [
      "Reproduce el bug y anota: entrada, salida esperada, salida real.",
      "En el Coder, abre el archivo sospechoso y usa el chat lateral: 'Estoy depurando X. Espero Y, obtengo Z. ¿Por dónde empiezo?'.",
      "La IA sugiere: logs intermedios, breakpoints, valores a inspeccionar.",
      "Añade los logs, vuelve a ejecutar, comparte el output con la IA.",
      "Itera hasta aislar la línea exacta. Pide la fix y valida."
    ],
    tips: [
      "Usa 'console.log' / 'print' / 'fmt.Println' generosos: la IA los lee y deduce el estado.",
      "Si el bug es de concurrencia, pide a la IA que busque race conditions y deadlocks.",
      "Para bugs misteriosos, pide a la IA una lista de 'preguntas para aislar el problema'."
    ],
    numinationHelp: "El Coder de Numination une editor, terminal y chat lateral con IA. Depuras sin cambiar de ventana: código, logs y razonamiento de la IA en el mismo sitio.",
    faq: [
      { question: "¿La IA puede usar un debugger real (breakpoints, watch)?", answer: "No directamente. La IA razona sobre el código y los logs que le pasas. Tú pones breakpoints en el editor si tu entorno lo permite." },
      { question: "¿Funciona para bugs de UI (React, Vue)?", answer: "Sí. Describe el renderizado esperado vs real, pasa el componente y props. La IA sugiere ciclos de vida, estado, props drilling, etc." },
      { question: "¿Y para memory leaks o rendimiento?", answer: "Sí. Pasa perfiles (heap snapshots, flamegraphs) y código sospechoso. La IA identifica retenciones, bucles costosos, allocations excesivas." }
    ]
  },
  {
    slug: "ia-refactorizar-codigo",
    title: "Cómo refactorizar código con IA | Mejora continua",
    description: "Refactoriza con IA: extrae funciones, elimina duplicación, aplica patrones, moderniza sintaxis. El Coder de Numination muestra diffs y aplicas con un clic.",
    h1: "Cómo refactorizar código con IA",
    intro: [
      "Refactorizar es cambiar estructura sin cambiar comportamiento. La IA lo hace bien: ve el código, entiende la intención y propone limpieza. En Numination, abres el archivo en el Coder, pides la refactorización en el chat lateral y ves el diff antes de aceptar.",
      "Siempre ejecuta los tests después de cada refactor para asegurar que nada se rompió."
    ],
    steps: [
      "Abre el archivo o carpeta en el Coder (mejor con proyecto activo para contexto).",
      "Pide: 'Refactoriza esto: extrae funciones puras, elimina duplicación, usa early returns, simplifica condicionales'.",
      "La IA muestra un diff por archivo. Revisa cada cambio.",
      "Acepta los diffs que tengan sentido. Rechaza o pide ajustes en los demás.",
      "Ejecuta la suite de tests en la terminal. Si falla, pide a la IA que revierta o arregle."
    ],
    tips: [
      "Refactoriza en pasos pequeños: una técnica por vez (extraer función, luego renombrar, etc.).",
      "Pide a la IA que preserve la API pública y solo toque implementación privada.",
      "Usa 'boy scout rule': deja el código mejor de como lo encontraste, aunque sea una mejora mínima."
    ],
    numinationHelp: "El Coder de Numination muestra diffs lado a lado para cada refactor. Aplicas, ejecutas tests y confirmas en segundos. Proyecto sincronizado para contexto completo.",
    faq: [
      { question: "¿La IA rompe tests al refactorizar?", answer: "A veces. Por eso ejecutas tests tras cada diff. Si fallan, la IA los arregla basándose en el error." },
      { question: "¿Puedo refactorizar toda una carpeta?", answer: "Sí, con proyecto activo. Pide 'Refactoriza todos los archivos en src/utils'. La IA itera archivo a archivo mostrando diffs." },
      { question: "¿Qué patrones conoce la IA?", answer: "Factory, Strategy, Observer, Repository, Builder, Decorator, Command, y patrones funcionales (pipes, composition, lenses). Pide el que necesites." }
    ]
  },
  {
    slug: "ia-aprender-python",
    title: "Cómo aprender Python con IA | Guía práctica",
    description: "Aprende Python con IA: sintaxis, tipos, librerías estándar, proyectos guiados. El Coder de Numination te deja practicar en el navegador sin instalar nada.",
    h1: "Cómo aprender Python con IA",
    intro: [
      "Python es ideal para aprender con IA: sintaxis legible, ecosistema enorme, retroalimentación rápida. En Numination, usas el Coder para escribir y ejecutar Python en el navegador, y el chat te explica conceptos, corrige ejercicios y sugiere proyectos.",
      "No necesitas instalar Python ni configurar entornos. Escribes, ejecutas, aprendes."
    ],
    steps: [
      "Abre el Coder en Numination y crea un archivo .py.",
      "Pide al chat: 'Enséname los básicos de Python: variables, bucles, funciones, clases'.",
      "Escribe los ejemplos que te da la IA, ejecútalos en la terminal (python archivo.py).",
      "Pide ejercicios progresivos: 'Dame 3 ejercicios para practicar listas y diccionarios'.",
      "Haz un mini-proyecto guiado: 'Guíame para hacer un CLI que gestione tareas (argparse, JSON)'."
    ],
    tips: [
      "Pide a la IA que explique el 'porqué' de cada constructo, no solo la sintaxis.",
      "Usa type hints desde el principio: la IA te los pone y te explica mypy.",
      "Explora la librería estándar (pathlib, itertools, collections, dataclasses) con la IA como guía."
    ],
    numinationHelp: "El Coder de Numination corre Python en la terminal integrada. Escribes, ejecutas, ves errores y la IA te explica todo sin salir del navegador. 2.000 créditos gratis al empezar.",
    faq: [
      { question: "¿Necesito instalar Python localmente?", answer: "No. El Coder incluye Python en la terminal. Para proyectos mayores, luego querrás tu entorno local, pero para aprender sobra el navegador." },
      { question: "¿La IA corrige mis ejercicios?", answer: "Sí. Pega tu código y pide: 'Revisa mi solución, corrige errores y sugiere mejoras'. La IA actúa como tutor." },
      { question: "¿Puedo aprender librerías específicas (pandas, requests, fastapi)?", answer: "Sí. Dile qué librería y tu nivel. La IA te da una ruta: conceptos clave, ejemplos mínimos, mini-proyecto integrador." }
    ]
  },
  {
    slug: "ia-aprender-javascript",
    title: "Cómo aprender JavaScript con IA | De cero a prod",
    description: "Aprende JavaScript moderno con IA: ES6+, async/await, módulos, DOM, Node.js. Practica en el Coder de Numination con vista previa web y terminal.",
    h1: "Cómo aprender JavaScript con IA",
    intro: [
      "JavaScript está en todas partes: navegador, servidor, móvil, escritorio. Aprenderlo con IA acelera la curva: la IA te muestra ES6+ moderno, te explica el event loop, promesas, módulos y te hace practicar en el Coder con vista previa web real.",
      "En Numination, el Coder recarga en caliente: cambias el JS y ves el resultado en la preview al instante."
    ],
    steps: [
      "Crea un archivo .js o .html + .js en el Coder.",
      "Pide: 'Enséname JS moderno: const/let, arrow functions, destructuring, modules, async/await'.",
      "Escribe y ejecuta en la terminal (node archivo.js) o abre la vista previa web.",
      "Pide ejercicios: 'Dame 5 retos de manipulación de arrays/objetos con métodos funcionales'.",
      "Haz un proyecto guiado: 'Guíame para hacer una SPA simple con fetch, router y localStorage'."
    ],
    tips: [
      "Distingue entorno: Node.js (CommonModule/ESM, fs, process) vs Navegador (DOM, fetch, APIs web).",
      "Pide a la IA que te explique el event loop, micro/macro tasks y por qué async no es paralelo.",
      "Usa TypeScript desde el principio: la IA te pone tipos y te ahorra horas de depuración."
    ],
    numinationHelp: "El Coder de Numination tiene vista previa web + terminal Node. Escribes JS, ves el resultado en el navegador, la IA te corrige y explica. Todo en el navegador, sin instalar nada.",
    faq: [
      { question: "¿La IA me enseña frameworks (React, Vue, Svelte)?", answer: "Sí. Pero aprende JS vainilla primero. La IA te da la base y luego te guía en el framework que elijas." },
      { question: "¿Puedo practicar APIs reales (fetch, WebSockets)?", answer: "Sí. El Coder corre en el navegador: fetch, WebSockets, Service Workers, IndexedDB funcionan en la preview." },
      { question: "¿La IA me ayuda con bundlers (Vite, Webpack)?", answer: "Te explica la configuración básica y te da un starter. Para configuraciones complejas, mejor copiar un template probado." }
    ]
  },
  {
    slug: "ia-crear-api",
    title: "Cómo crear una API paso a paso con IA | Backend con IA",
    description: "Crea una API REST/GraphQL con IA: diseño, endpoints, validación, auth, tests, deploy. Usa el Coder de Numination para escribir, probar y documentar.",
    h1: "Cómo crear una API paso a paso con IA",
    intro: [
      "Crear una API con IA es iterativo: defines el contrato (OpenAPI/GraphQL schema), la IA genera el esqueleto, tú ajustas lógica de negocio, añades auth, validación, tests. En Numination, el Coder te da editor, terminal y chat lateral para iterar rápido.",
      "Empieza por el diseño: qué recursos, qué operaciones, qué códigos de estado, qué errores."
    ],
    steps: [
      "Define el spec: 'Diseña una API REST para gestionar tareas: CRUD, paginación, filtros, auth JWT'.",
      "La IA genera: rutas, controladores, schemas de validación (Zod/Joi), middleware de auth.",
      "Abre los archivos en el Coder. Ajusta la lógica de negocio en cada endpoint.",
      "Pide tests de integración: 'Genera tests para cada endpoint con Supertest/Jest'.",
      "Ejecuta tests en la terminal. Documenta con OpenAPI (la IA genera el spec YAML)."
    ],
    tips: [
      "Usa validación de entrada estricta (Zod) en cada endpoint. La IA la genera por ti.",
      "Separa capas: rutas -> controladores -> servicios -> repositorio. La IA respeta la arquitectura si se la pides.",
      "Pide a la IA que añada rate limiting, CORS, logging y headers de seguridad (Helmet)."
    ],
    numinationHelp: "El Coder de Numination integra editor, terminal y chat lateral. Escribes la API, la pruebas con curl/Postman desde la terminal, la IA genera tests y docs OpenAPI. Proyecto sincronizado.",
    faq: [
      { question: "¿Qué frameworks soporta la IA para APIs?", answer: "Express, Fastify, Hono, NestJS, FastAPI, Flask, Go Gin, Axum, Spring Boot, .NET Minimal APIs. Dile cuál usas." },
      { question: "¿La IA genera autenticación completa (JWT, refresh, roles)?", answer: "Sí. Pide: 'Auth JWT con access/refresh tokens, roles admin/user, middleware de permisos'. La IA genera todo el flujo." },
      { question: "¿Puedo generar cliente TypeScript desde el OpenAPI?", answer: "Sí. Pide a la IA: 'Genera cliente TypeScript con fetch tipado desde este OpenAPI spec'. Usa openapi-typescript-codegen o similar." }
    ]
  },
  {
    slug: "ia-documentar-codigo",
    title: "Cómo documentar código con IA | Docs vivas",
    description: "Documenta con IA: JSDoc/TSDoc, README, ADR, changelogs, diagramas Mermaid. La IA lee tu código y genera documentación que se mantiene sincronizada.",
    h1: "Cómo documentar código con IA",
    intro: [
      "La documentación buena explica el 'porqué', no el 'qué' (el código ya lo dice). La IA lee tu código base y genera: docstrings (JSDoc/TSDoc), README del proyecto, Architecture Decision Records, diagramas de arquitectura (Mermaid) y changelogs desde git.",
      "En Numination, activas un proyecto y pides a la IA que documente carpetas o archivos completos."
    ],
    steps: [
      "Activa tu proyecto en Numination para dar contexto completo a la IA.",
      "Pide: 'Genera JSDoc para todas las funciones exportadas en src/services'.",
      "La IA recorre los archivos y propone docstrings con params, returns, throws, ejemplos.",
      "Pide README: 'Genera README del proyecto: qué hace, cómo instalar, cómo correr, arquitectura, scripts'.",
      "Pide diagrama: 'Dibuja diagrama de arquitectura en Mermaid: capas, dependencias, flujos de datos'."
    ],
    tips: [
      "Mantén docs cerca del código: JSDoc en funciones, README en raíz, ADR en docs/adr.",
      "Pide a la IA que actualice docs cuando cambias código: 'Actualiza JSDoc de esta función tras mi refactor'.",
      "Usa convencionales commits + IA para generar changelogs automáticos cada release."
    ],
    numinationHelp: "Los proyectos de Numination dan a la IA el codebase completo. Pides docs de cualquier parte y la IA genera JSDoc, README, ADR, Mermaid y changelogs sincronizados con tu código.",
    faq: [
      { question: "¿La IA entiende mi arquitectura para dibujar diagramas?", answer: "Sí, con proyecto activo. Lee imports, estructura de carpetas, configs (package.json, docker-compose) y genera Mermaid preciso." },
      { question: "¿Puedo generar docs de API (OpenAPI/Swagger) desde el código?", answer: "Sí. Si usas decoradores (NestJS, Fastify) o comentarios estructurados, la IA extrae y genera el spec OpenAPI completo." },
      { question: "¿La IA mantiene docs al día automáticamente?", answer: "No automático, pero pides 'Actualiza docs de X tras mi cambio' y la IA lo hace en segundos. Integra en tu flujo de PR." }
    ]
  },

  // Lote 3 (21-30): IDE y estudio
  {
    slug: "ide-con-ia",
    title: "¿Qué es un IDE con IA? | Diferencias vs editor clásico",
    description: "IDE con IA: editor + chat + contexto de proyecto + terminal + vista previa. Compara Cursor, Copilot, Numination Coder. Qué buscar según tu flujo.",
    h1: "¿Qué es un IDE con IA?",
    intro: [
      "Un IDE con IA no es solo autocompletado. Une editor, chat con contexto de codebase, terminal, vista previa y gestión de proyectos. La IA edita archivos, explica código, escribe tests y depura contigo.",
      "Numination Coder es un IDE con IA en el navegador: cero config, sincronizado en la nube, funciona en Windows, Linux, Android, iOS. Mismo entorno en todos tus dispositivos."
    ],
    steps: [
      "Identifica tu necesidad: autocompletado inline (Copilot) vs chat con contexto completo (Cursor, Numination).",
      "Prueba el Coder de Numination: abre chat.numination.app/coder, crea un archivo, usa el chat lateral.",
      "Compara: ¿la IA ve todo tu proyecto o solo el archivo abierto? ¿Hay terminal? ¿Vista previa web?",
      "Evalúa sincronización: ¿tus hilos, proyectos y créditos viajan entre dispositivos?",
      "Elige el que se integre a tu flujo sin fricción."
    ],
    tips: [
      "Para codebases grandes, el contexto de proyecto (indexado) es clave. Sin él, la IA alucina imports y tipos.",
      "La terminal integrada ahorra cambiar de ventana para correr tests, builds, migraciones.",
      "La vista previa web (hot reload) es esencial para frontend. Verifica que la tenga."
    ],
    numinationHelp: "Numination Coder = editor + chat lateral con contexto de proyecto + terminal + vista previa web + sincronización multiplataforma. Gratis para empezar con 2.000 créditos.",
    faq: [
      { question: "¿Diferencia entre Numination Coder y Cursor?", answer: "Cursor es app de escritorio (fork de VS Code). Numination Coder corre en el navegador y apps nativas, sincroniza en la nube, incluye chat general + Coder + proyectos en una cuenta." },
      { question: "¿Y vs GitHub Copilot?", answer: "Copilot es autocompletado inline en tu IDE. Numination Coder es un IDE completo con chat lateral que ve tu proyecto entero, terminal y preview." },
      { question: "¿Puedo usar mi propio modelo (local, Ollama)?", answer: "Actualmente Numination usa modelos en la nube. Soporte para modelos locales está en roadmap." }
    ]
  },
  {
    slug: "editor-codigo-navegador-ia",
    title: "Editor de código en el navegador con IA | Numination Coder",
    description: "Editor web con IA: archivos, pestañas, terminal, preview, chat lateral. Sin instalar nada. Sincroniza con apps nativas. Gratis para empezar.",
    h1: "Editor de código en el navegador con IA",
    intro: [
      "El Coder de Numination es un editor completo en el navegador: árbol de archivos, pestañas, terminal, vista previa web y chat lateral con IA que ve el archivo abierto y el proyecto activo. No instalas nada, abres y programas.",
      "Guarda en la nube vinculado a tu cuenta. Abres en el portátil, sigues en el móvil, retomas en Linux. Mismos archivos, mismo historial, mismos créditos."
    ],
    steps: [
      "Entra a chat.numination.app/coder (o desde el chat, 'Abrir en Coder').",
      "Crea un archivo nuevo (Ctrl+N) o abre uno de tu proyecto activo.",
      "Escribe código. Usa el chat lateral (Ctrl+K) para: 'Añade tipos', 'Refactoriza', 'Escribe tests', 'Explica esto'.",
      "Ejecuta en la terminal integrada: npm run dev, python main.py, cargo run, etc.",
      "Abre la vista previa web para ver tu frontend con hot reload."
    ],
    tips: [
      "Atajos: Ctrl+K (chat lateral), Ctrl+P (buscar archivo), Ctrl+` (terminal), Ctrl+S (guardar + sync).",
      "Arrastra carpetas locales al explorador (File System Access API) para editar con permisos nativos.",
      "El modo incógnito en el chat lateral no guarda la conversación ni da contexto al proyecto."
    ],
    numinationHelp: "Numination Coder = editor web completo con IA, terminal, preview, proyectos sincronizados. Funciona en Chrome, Firefox, Safari, Edge. Apps nativas para Windows, Linux, Android.",
    faq: [
      { question: "¿Funciona offline?", answer: "Puedes ver archivos e historial offline. Para IA, terminal y preview necesitas conexión." },
      { question: "¿Soporta extensiones de VS Code?", answer: "No. Es un editor propio optimizado para IA. Incluye lo esencial: IntelliSnippets, formateo, lint, git, terminal, preview." },
      { question: "¿Puedo hacer git commit/push desde el Coder?", answer: "Sí. La terminal tiene git. Haces commit, push, pull desde la terminal integrada." }
    ]
  },
  {
    slug: "ia-organizar-proyecto",
    title: "Cómo organizar un proyecto de software con IA | Estructura y contexto",
    description: "Organiza tu proyecto con IA: arquitectura por capas, modularización, convenciones, configs. La IA propone estructura y la implementa en el Coder de Numination.",
    h1: "Cómo organizar un proyecto de software con IA",
    intro: [
      "Un proyecto bien organizado escala: la IA entiende la estructura, los imports son limpios, los tests están donde tocan. La IA te ayuda a diseñar y aplicar la arquitectura: capas, módulos, shared kernel, boundaries.",
      "En Numination, creas el proyecto, le dices el stack y la IA genera la estructura inicial (carpetas, configs, archivos base). Luego iteras en el Coder."
    ],
    steps: [
      "Define: lenguaje, framework, tipo de app (API, CLI, frontend, fullstack).",
      "Pide a la IA: 'Genera estructura de carpetas para un proyecto X con arquitectura hexagonal / clean / feature-based'.",
      "La IA crea: src/{domain,application,infrastructure,interfaces}, configs (tsconfig, eslint, prettier, docker), README.",
      "Abre el proyecto en el Coder. Ajusta nombres, añade módulos, refina boundaries.",
      "Pide a la IA que genere un ADR (Architecture Decision Record) documentando las decisiones."
    ],
    tips: [
      "Una carpeta por feature/módulo evita el 'src/utils' cajón de sastre.",
      "Exporta solo lo público (index.ts barrel files). Lo privado queda en carpetas internas.",
      "Configura path aliases (@/domain, @/app) en tsconfig para imports limpios."
    ],
    numinationHelp: "Los proyectos de Numination indexan tu estructura para que la IA proponga organización coherente. El Coder implementa la arquitectura archivo a archivo con diffs. Sincronizado en todos tus dispositivos.",
    faq: [
      { question: "¿Qué arquitecturas conoce la IA?", answer: "Clean, Hexagonal, Onion, Feature-based, Modular Monolith, Microkernel, Plugin-based. Pide la que encaje en tu caso." },
      { question: "¿La IA genera configs (ESLint, Prettier, TypeScript, Docker)?", answer: "Sí. Pide: 'Configs para proyecto React+TS+Vite con ESLint flat, Prettier, Husky, Docker multi-stage'. La IA genera todo." },
      { question: "¿Puedo migrar un proyecto existente a nueva estructura?", answer: "Sí. Activa el proyecto, pide plan de migración paso a paso. La IA mueve archivos, actualiza imports y tests en el Coder." }
    ]
  },
  {
    slug: "ia-arbol-archivos",
    title: "Cómo trabajar con archivos de un proyecto usando IA | Explorador y edición",
    description: "Gestiona archivos con IA: crear, mover, renombrar, buscar, refactorizar imports. El Coder de Numination muestra el árbol y la IA opera sobre él.",
    h1: "Cómo trabajar con archivos de un proyecto usando IA",
    intro: [
      "El explorador de archivos del Coder te deja navegar, crear, borrar, mover. La IA va oltre: 'Renombra esta variable en todo el proyecto', 'Mueve este componente a shared/ui', 'Elimina código muerto en src/legacy'. La IA planea, muestra diffs, tú aceptas.",
      "Con proyecto activo, la IA ve el árbol completo y entiende dependencias entre archivos."
    ],
    steps: [
      "Activa tu proyecto en Numination. El árbol lateral muestra toda la estructura.",
      "Para cambios masivos, usa el chat lateral: 'Renombra UserService a AccountService en todo el proyecto'.",
      "La IA busca referencias, muestra diffs por archivo. Revisa y acepta.",
      "Para crear estructura: 'Crea feature/new-module con component, hook, types, test, index'.",
      "La IA crea carpetas y archivos base. Tú rellenas la lógica."
    ],
    tips: [
      "Usa 'Buscar en archivos' (Ctrl+Shift+F) + IA: 'Encuentra todos los usos de deprecatedFunction y propón migración'.",
      "Para borrar código muerto: 'Analiza imports no usados en src/ y propón eliminaciones seguras'.",
      "El chat lateral entiende rutas relativas: '@/components/Button' resolve automáticamente con proyecto activo."
    ],
    numinationHelp: "El Coder de Numination une explorador de archivos, IA con contexto de proyecto y diffs por archivo. Operas sobre el árbol completo: renombrar, mover, crear, borrar, refactorizar imports.",
    faq: [
      { question: "¿La IA actualiza imports al mover archivos?", answer: "Sí. Con proyecto activo, la IA rastrea referencias y actualiza imports en todos los archivos afectados. Muestra diff de cada cambio." },
      { question: "¿Puedo hacer search/replace con regex + IA?", answer: "Sí. Combina búsqueda del editor con prompt: 'Reemplaza todos los console.log por logger.debug en src/'. La IA valida cada match." },
      { question: "¿Funciona con monorepos (Turborepo, Nx)?", answer: "Sí. Activas la raíz del monorepo. La IA entiende workspaces, dependencias cruzadas y package.json de cada paquete." }
    ]
  },
  {
    slug: "ia-vista-previa-web",
    title: "Cómo ver una web mientras programas con IA | Preview en vivo",
    description: "Vista previa web en el Coder de Numination: hot reload, responsive, consola, network. Desarrollas frontend y ves cambios al instante sin salir del editor.",
    h1: "Cómo ver una web mientras programas con IA",
    intro: [
      "El Coder de Numitation incluye vista previa web integrada: abres la preview, ves tu app (React, Vue, Svelte, HTML/JS vanilla) con hot reload. Cambias código en el editor, la preview recarga al guardar. La IA ve el código y sugiere cambios visuales.",
      "No necesitas configurar Vite, Webpack ni servidor de desarrollo. El Coder lo maneja."
    ],
    steps: [
      "Crea un proyecto frontend en el Coder (o abre uno existente).",
      "Haz clic en 'Abrir preview' (icono de globo/ventana) en la barra superior.",
      "La preview carga tu app en un iframe con hot reload (Vite dev server interno).",
      "Edita componentes en el editor. Guarda (Ctrl+S). La preview actualiza solo lo que cambió.",
      "Usa el chat lateral: 'En la preview no se ve el botón. Revisa el CSS del componente X'."
    ],
    tips: [
      "La preview tiene consola y network: abre DevTools del iframe (clic derecho -> Inspeccionar) para depurar.",
      "Testea responsive: la preview tiene selector de dispositivo (móvil, tablet, desktop).",
      "Para SSR/Next.js, la preview corre el servidor de dev. La IA entiende App Router, Server Components, etc."
    ],
    numinationHelp: "El Coder de Numination integra vista previa web con hot reload, consola y network. Ves tu frontend mientras la IA edita contigo. Cero config, sincronizado en la nube.",
    faq: [
      { question: "¿Funciona con cualquier framework frontend?", answer: "React, Vue, Svelte, Solid, Astro, Next.js (App Router), Remix, HTML/JS vanilla. El Coder detecta package.json y levanta el dev server adecuado." },
      { question: "¿Puedo ver la preview en móvil real?", answer: "La preview es un iframe en el navegador. Para probar en móvil real, usa la app nativa Android o abre la URL del dev server en el móvil (misma red)." },
      { question: "¿La IA ve lo que hay en la preview?", answer: "No visualmente. La IA ve el código (HTML, CSS, JS/TSX) y razona sobre el renderizado. Para bugs visuales, describe qué ves vs qué esperas." }
    ]
  },
  {
    slug: "ia-para-estudiar",
    title: "IA para estudiar: cómo usarla bien | Técnicas y prompts",
    description: "Estudia con IA: resúmenes, mapas conceptuales, flashcards, explicaciones Feynman, planes de repaso. Prompts probados para retener más en menos tiempo.",
    h1: "IA para estudiar: cómo usarla bien",
    intro: [
      "La IA no estudia por ti, pero acelera cada fase: entiendes conceptos (explicaciones Feynman), organizas conocimiento (mapas, esquemas), practicas recall activo (flashcards, preguntas) y planificas repaso espaciado.",
      "En Numination, usas el chat para todo: pides explicaciones, generas material de estudio y la IA recuerda tu progreso entre sesiones."
    ],
    steps: [
      "Elige un tema y di: 'Explícame X como si tuviera 15 años (técnica Feynman)'.",
      "Pide estructura: 'Dame un mapa conceptual de X con 3 niveles de profundidad'.",
      "Genera práctica: 'Crea 10 flashcards (pregunta/respuesta) para repasar X'.",
      "Simula examen: 'Hazme 5 preguntas tipo test sobre X. Corrígeme y explica fallos'.",
      "Planifica repaso: 'Dame un calendario de repaso espaciado para X (hoy, 3 días, 1 semana, 1 mes)'."
    ],
    tips: [
      "No copies respuestas: úsalas para verificar tu comprensión. El aprendizaje es el esfuerzo de recordar.",
      "Pide a la IA que te haga preguntas abiertas, no solo test. El recall libre fija más.",
      "Combina: explica el tema en voz alta -> la IA corrige huecos -> generas flashcards de lo que fallaste."
    ],
    numinationHelp: "El chat de Numination recuerda tus temas de estudio entre sesiones. Generas flashcards, mapas, planes de repaso y la IA te hace seguimiento. 2.000 créditos gratis al empezar.",
    faq: [
      { question: "¿La IA puede crear mapas mentales visuales?", answer: "Genera Mermaid/GraphViz para diagramas, o estructura en Markdown para importar en Obsidian, Notion, Miro." },
      { question: "¿Funciona para idiomas (vocabulario, gramática)?", answer: "Sí. Pide: 'Flashcards de vocabulario B2 inglés: palabra, IPA, ejemplo, traducción'. La IA genera paquetes temáticos." },
      { question: "¿Puedo subir mis apuntes (PDF, imágenes) para que la IA los use?", answer: "Sí. Arrastra PDFs, capturas o texto al chat. La IA extrae contenido y genera resúmenes, flashcards, mapas sobre tu material." }
    ]
  },
  {
    slug: "ia-resumenes",
    title: "Cómo usar IA para hacer resúmenes | Síntesis efectiva",
    description: "Resumen con IA: textos largos, papers, videos, reuniones. Técnicas: resumen ejecutivo, bullets clave, mapa conceptual, acción items. Controla longitud y foco.",
    h1: "Cómo usar IA para hacer resúmenes",
    intro: [
      "Resumir bien no es acortar: es extraer señal, descartar ruido y estructurar para acción. La IA lo hace en segundos: le das el texto (pegado, archivo, URL) y pides el formato que necesitas: ejecutivo, bullets, acción items, mapa conceptual.",
      "En Numination, arrastras PDFs, pegas texto largo o das una URL (si es accesible) y la IA resume con el foco que indiques."
    ],
    steps: [
      "Proporciona la fuente: pega texto, arrastra PDF, comparte URL pública.",
      "Define el objetivo: 'Resumen ejecutivo para directivos (3 bullets)', 'Puntos clave para estudio (10 bullets)', 'Action items y decisiones (lista numerada)'.",
      "Especifica longitud: 'Máximo 150 palabras', 'Una página A4', '3 tweets'.",
      "Pide estructura: 'Incluye: problema, solución, métricas, riesgos, próximos pasos'.",
      "Revisa y pide ajustes: 'Quita jerga técnica', 'Enfoca en implicaciones de negocio'."
    ],
    tips: [
      "Para papers académicos: pide 'Resumen IMRaD: Introduction, Methods, Results, Discussion, Conclusion'.",
      "Para reuniones: pega transcripción y pide 'Decisiones, action items (quién, qué, cuándo), bloqueos, seguimientos'.",
      "Itera: 'Hazlo más corto', 'Añade métricas clave', 'Cambia tono a directo'."
    ],
    numinationHelp: "El chat de Numination acepta PDFs, texto largo y URLs. Resume con el formato y foco que pidas. Historial persistente para volver a resúmenes anteriores.",
    faq: [
      { question: "¿La IA alucina en resúmenes?", answer: "Menos que en generación libre, pero verifica datos críticos (cifras, nombres, fechas) contra la fuente original." },
      { question: "¿Límite de longitud del texto de entrada?", answer: "Depende del modelo y créditos. Textos muy grandes se trocean. Para libros, resume por capítulos." },
      { question: "¿Puedo resumir videos de YouTube?", answer: "Si tienes la transcripción (YouTube -> ... -> Mostrar transcripción), pégala. La IA resume igual que texto." }
    ]
  },
  {
    slug: "ia-preparar-examen",
    title: "Cómo preparar un examen con IA | Simulación y repaso",
    description: "Prepara exámenes con IA: genera preguntas tipo test, casos prácticos, rúbricas, simulacros temporizados. Corrige y explica fallos. Ideal para oposiciones, certificaciones, universidad.",
    h1: "Cómo preparar un examen con IA",
    intro: [
      "La IA simula examinador: genera preguntas al estilo real (test, desarrollo, casos), te cronometra, corrige con rúbrica y explica cada fallo. Tú definies el temario, formato y nivel. En Numination, el chat recuerda tus simulacros y progreso.",
      "Funciona para: oposiciones, certificaciones cloud (AWS, Azure, GCP), Kubernetes (CKA/CKAD), universidad, idiomas, carné de conducir."
    ],
    steps: [
      "Da el temario: lista de temas, peso de cada uno, formato del examen (test, caso práctico, oral).",
      "Pide: 'Genera 20 preguntas tipo test estilo [examen objetivo] sobre [tema]. Incluye explicación de cada opción'.",
      "Haz el simulacro: responde sin mirar respuestas. La IA cronometra si se lo pides.",
      "Pide corrección: 'Corrige mi simulacro. Dame nota, fallos por tema y plan de refuerzo'.",
      "Itera: refuerza temas débiles y repite simulacro hasta nota objetivo."
    ],
    tips: [
      "Pide preguntas de años anteriores si el examen es público (opposiciones, certificaciones). La IA conoce patrones.",
      "Para casos prácticos: 'Dame un caso tipo [examen] con enunciado, datos, preguntas guiadas y solución esperada'.",
      "Usa repaso espaciado: la IA te programa sesiones de refuerzo entre simulacros."
    ],
    numinationHelp: "El chat de Numination genera simulacros, corrige con rúbrica, explica fallos y planifica refuerzo. Historial de intentos para ver tu curva de mejora. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA conoce el temario oficial de mi oposición/certificación?", answer: "Para exámenes públicos conocidos (AWS, Kubernetes, oposiciones comunes), sí. Para temarios privados, pégalo y la IA se adapta." },
      { question: "¿Puedo practicar orales?", answer: "Sí. Pide: 'Simula oral para [tema]. Hazme preguntas una a una, evalúa mi respuesta, sigue con siguiente'. Escribe o usa voz (tu SO)." },
      { question: "¿La IA genera rúbricas de corrección?", answer: "Sí. 'Genera rúbrica para esta pregunta de desarrollo: criterios, pesos, descriptores por nivel'. Úsala para autoevaluarte." }
    ]
  },
  {
    slug: "ia-entender-tema",
    title: "Cómo entender un tema difícil con IA | Desbloqueo cognitivo",
    description: "Entiende temas complejos con IA: analogías, descomposición, ejemplos concretos, FAQ generadas, verificaciones de comprensión. Técnica Feynman asistida.",
    h1: "Cómo entender un tema difícil con IA",
    intro: [
      "Cuando un tema no 'clica', la IA te da ángulos nuevos: analogías a tu dominio, descomposición en subconceptos, ejemplos mínimos ejecutables, preguntas socráticas para autoevaluarte. En Numination, el chat es tu tutor paciente: no juzga, repite mil veces, adapta el nivel.",
      "La clave: di 'no entiendo esto' y la IA cambia la explicación."
    ],
    steps: [
      "Identifica el punto exacto: 'No entiendo por qué X implica Y en [contexto]'.",
      "Pide analogía: 'Explícamelo con una analogía de [tu dominio: cocina, código, deportes, finanzas]'.",
      "Pide descomposición: 'Divide este concepto en 5 subconceptos prerequisitos. Enséñamelos en orden'.",
      "Pide ejemplo mínimo: 'Dame el código/ejemplo más simple que demuestre este concepto funcionando'.",
      "Autoevalúa: 'Hazme 3 preguntas para verificar que lo he pillado. Corrígeme si fallo'."
    ],
    tips: [
      "Si la analogía no funciona, di: 'Esa analogía no me vale. Intenta con [otro dominio]'.",
      "Pide a la IA que detecte tus misconceptions: '¿Qué errores típicos comete la gente al aprender esto?'.",
      "Usa la técnica Feynman inversa: tú explicas, la IA detecta huecos y te los señala."
    ],
    numinationHelp: "El chat de Numination es un tutor infinito: analogías a tu dominio, descomposición, ejemplos ejecutables en el Coder, autoevaluación. Recuerda tus dudas entre sesiones.",
    faq: [
      { question: "¿Funciona para matemáticas avanzadas (álgebra lineal, cálculo, estadística)?", answer: "Sí. Pide derivaciones paso a paso, interpretación geométrica, ejemplos numéricos en Python/JS. El Coder ejecuta los ejemplos." },
      { question: "¿Y para conceptos abstractos de CS (compiladores, sistemas distribuidos, cripto)?", answer: "Sí. La IA descompone: propiedades, invariantes, algoritmos base, analogías. Pide diagramas Mermaid para visualizar flujos." },
      { question: "¿La IA puede generar ejercicios progresivos?", answer: "Sí. 'Genera 5 ejercicios de dificultad creciente para [tema]. Empieza guiado, termina abierto'. Resuelves en el Coder, la IA corrige." }
    ]
  },
  {
    slug: "ia-practicar-idioma",
    title: "Cómo practicar un idioma con IA | Inmersión asistida",
    description: "Practica idiomas con IA: conversación escrita, corrección, vocabulario temático, gramática en contexto, roleplays, simulacros de examen (DELE, DELF, IELTS, TOEFL).",
    h1: "Cómo practicar un idioma con IA",
    intro: [
      "La IA es un compañero de conversación infinito: corrige, sugiere vocabulario más natural, explica gramática en contexto, hace roleplays (entrevista, restaurante, reuniones) y simula exámenes oficiales. En Numination, el chat recuerda tu nivel, errores recurrentes y vocabulario aprendido.",
      "No sustituye a un nativo, pero está disponible 24/7, gratis y se adapta a tu nivel exacto."
    ],
    steps: [
      "Define tu nivel (A1-C2) y objetivo: conversación general, negocio, examen, técnico.",
      "Inicia chat en el idioma objetivo: 'Hablemos en [idioma]. Nivel B1. Corrige mis errores al final de cada mensaje'.",
      "Pide roleplay: 'Simula una entrevista de trabajo en [idioma]. Tú eres el reclutador'.",
      "Pide vocabulario temático: '15 expresiones idiomáticas para reuniones en [idioma] con ejemplos'.",
      "Simula examen: 'Hazme speaking/writing task 2 de IELTS. Cronometra, corrige con rúbrica oficial'."
    ],
    tips: [
      "Pide corrección diferida (al final del turno) para no cortar fluidez, o inmediata para precisión.",
      "Guarda correcciones: 'Añade mis errores de esta sesión a mi lista de repaso'. La IA genera flashcards.",
      "Combina: chat escrito para gramática/vocab + shadowing (repetir audio) para pronunciación."
    ],
    numinationHelp: "El chat de Numination practica idiomas 24/7: corrige, roleplays, vocabulario temático, simulacros de examen oficial. Recuerda tu nivel y errores entre sesiones. 2.000 créditos gratis.",
    faq: [
      { question: "¿Qué idiomas soporta bien la IA?", answer: "Inglés, español, francés, alemán, italiano, portugués, chino, japonés, coreano, ruso, árabe y muchos más. Nivel nativo en los principales." },
      { question: "¿La IA detecta acento o solo texto?", answer: "Solo texto. Para pronunciación, usa tools de speech (Elsa, Speechling) + IA para guion de práctica." },
      { question: "¿Puedo preparar DELE/DELF/IELTS/TOEFL/TOPIK?", answer: "Sí. La IA conoce formatos, rúbricas, tareas tipo. Simula speaking, writing, reading, listening (texto)." }
    ]
  },

  // Lote 4 (31-40): estudio, trabajo y productividad
  {
    slug: "ia-estudiar-matematicas",
    title: "Cómo estudiar matemáticas paso a paso con IA | Derivaciones y práctica",
    description: "Estudia matemáticas con IA: derivaciones paso a paso, interpretación geométrica, ejemplos numéricos en Python, ejercicios progresivos, verificación de pruebas. Álgebra, cálculo, estadística, álgebra lineal.",
    h1: "Cómo estudiar matemáticas paso a paso con IA",
    intro: [
      "Las matemáticas se entienden haciendo: derivaciones, ejemplos numéricos, visualizaciones, ejercicios. La IA te guía: descompone teoremas en pasos, genera código Python/JS para explorar numéricamente, te da ejercicios progresivos y verifica tus demostraciones.",
      "En Numination, usas el chat para la teoría y el Coder para ejecutar ejemplos numéricos, graficar funciones y probar conjeturas."
    ],
    steps: [
      "Elige tema: 'Quiero entender autovalores/autovectores en álgebra lineal'.",
      "Pide descomposición: 'Divide en prerequisitos (espacios vectoriales, transformaciones lineales) y pasos de la demostración'.",
      "Pide ejemplo numérico: 'Genera código Python con NumPy para calcular autovalores de una matriz 3x3 y visualizarlos'.",
      "Ejecuta en el Coder: copia el código, corre en la terminal, modifica matrices, observa patrones.",
      "Pide ejercicios: 'Dame 5 problemas de dificultad creciente sobre autovalores. Corrige mis soluciones'."
    ],
    tips: [
      "Pide interpretación geométrica: '¿Qué significa geométricamente un autovalor negativo?'",
      "Usa la IA para verificar tus pruebas: 'Revisa esta demostración. Señala saltos lógicos o errores'.",
      "Para estadística: pide simulaciones Monte Carlo para intuir distribuciones, teoremas límite, p-values."
    ],
    numinationHelp: "El chat de Numination explica teoría matemática con analogías y descomposición. El Coder ejecuta Python/JS con NumPy, SciPy, Matplotlib para exploración numérica y visual. Todo sincronizado.",
    faq: [
      { question: "¿La IA resuelve integrales/ecuaciones diferenciales simbólicamente?", answer: "Puede intentar derivaciones paso a paso. Para simbólico exacto, usa SymPy en el Coder: la IA te genera el código SymPy." },
      { question: "¿Puedo graficar funciones en 3D?", answer: "Sí. El Coder tiene Matplotlib/Plotly. Pide: 'Grafica f(x,y)=x²-y² en 3D con Plotly interactivo'." },
      { question: "¿Funciona para matemáticas de ML (gradiente descendente, backprop)?", answer: "Sí. Pide derivación de gradientes, código NumPy paso a paso, visualización de landscape de pérdida." }
    ]
  },
  {
    slug: "ia-estudiar-programacion",
    title: "Cómo estudiar programación con IA | Ruta guiada y proyectos",
    description: "Estudia programación con IA: ruta personalizada, proyectos guiados, corrección de ejercicios, code review simulado, preparación de entrevistas técnicas. Desde cero hasta senior.",
    h1: "Cómo estudiar programación con IA",
    intro: [
      "Programar se aprende programando, pero la IA acelera: diseña tu ruta según objetivo (frontend, backend, data, embedded), genera proyectos progresivos, corrige tu código como senior, simula code reviews y entrevistas técnicas.",
      "En Numination, el Coder es tu entorno de práctica: escribes, ejecutas, la IA revisa, refactoriza y explica. Proyectos sincronizados para continuar en cualquier dispositivo."
    ],
    steps: [
      "Define objetivo: 'Quiero ser backend developer en Go en 6 meses'.",
      "Pide ruta: 'Dame plan semanal: fundamentos Go, HTTP, BD, testing, arquitectura, proyecto final'.",
      "Cada semana: la IA genera mini-proyecto guiado. Lo haces en el Coder. La IA hace code review.",
      "Pide simulacro de entrevista: 'Hazme entrevista técnica backend Go: sistema diseño, coding, debugging'.",
      "Itera: refuerza puntos débiles, avanza al siguiente módulo."
    ],
    tips: [
      "Proyectos > tutoriales. La IA te da enunciado, tú codificas, la IA revisa. Así aprendes de verdad.",
      "Pide a la IA que te obligue a escribir tests antes del código (TDD guiado).",
      "Simula code reviews reales: 'Actúa como senior reviewer. Sé estricto: naming, arquitectura, tests, edge cases'."
    ],
    numinationHelp: "Numination une ruta de estudio, Coder para practicar, IA que revisa como senior, simulacros de entrevista. Proyectos y progreso sincronizados en la nube. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA puede actuar como mentor de carrera?", answer: "Sí. Pide: 'Analiza mi GitHub/LinkedIn (si se lo das) y dime qué habilidades faltan para [rol objetivo]'. O describe tu perfil y la IA sugiere ruta." },
      { question: "¿Funciona para lenguajes nicho (Rust, Zig, Elixir, Haskell)?", answer: "Sí. La IA conoce sintaxis, patrones, ecosistema. Genera ruta, proyectos, ejercicios igual que para mainstream." },
      { question: "¿Puedo preparar LeetCode / coding interviews?", answer: "Sí. 'Dame patrón Sliding Window: explicación, plantilla, 3 problemas progresivos, soluciones óptimas'. La IA genera todo." }
    ]
  },
  {
    slug: "ia-plan-estudio",
    title: "Cómo crear un plan de estudio con IA | Calendarizado y seguimiento",
    description: "Crea planes de estudio con IA: objetivos SMART, descomposición en hitos, calendarizado semanal, repaso espaciado, métricas de progreso, ajustes por rendimiento. Plantilla lista para Notion/Google Calendar.",
    h1: "Cómo crear un plan de estudio con IA",
    intro: [
      "Un buen plan no es una lista de temas: es objetivos medibles, hitos semanales, buffer para imprevistos, repaso espaciado integrado y métricas para saber si vas bien. La IA lo genera en minutos: le das objetivo, tiempo disponible y fecha límite, te devuelve plan semanal exportable.",
      "En Numination, el chat recuerda tu plan y te ayuda a ajustar cuando te desvías."
    ],
    steps: [
      "Da inputs: objetivo (certificación, oposiciones, aprender X), horas/semana reales, fecha objetivo, nivel actual.",
      "Pide: 'Genera plan de estudio SMART: hitos mensuales, desglose semanal, sesiones de repaso espaciado, buffer 20%'.",
      "La IA devuelve: tabla semanal (tema, horas, objetivo, entregable), calendario de repaso, métricas semanales.",
      "Exporta: 'Dame en Markdown para Notion / CSV para Google Calendar / ICS para calendario'.",
      "Semanalmente: 'Revisa mi avance (me das lo hecho). Ajusta plan para la semana que viene'."
    ],
    tips: [
      "Incluye 'semana de consolidación' cada 4-6 semanas: solo repaso, sin tema nuevo.",
      "Define 'hecho' por sesión: 'Completar sección 3.2 + 5 flashcards + 1 ejercicio', no 'estudiar 2h'.",
      "Pide a la IA que detecte deriva: 'Si esta semana hice 60% del plan, cómo recupero sin quemarme?'"
    ],
    numinationHelp: "El chat de Numination genera planes calendarizados, exportables y te ayuda a ajustar en revisiones semanales. Historial de planes y avances persistente. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA considera mi ritmo real (horas efectivas vs planificadas)?", answer: "Sí. En la revisión semanal le dices horas reales y % completado. La IA recalcula velocidad y re-planifica." },
      { question: "¿Puedo planificar múltiples objetivos simultáneos?", answer: "Sí. 'Quiero preparar AWS SA (10h/sem) + inglés B2 (5h/sem)'. La IA intercala bloques y evita colisiones cognitivas." },
      { question: "¿El plan incluye descansos y gestión de energía?", answer: "Si se lo pides: 'Incluye pomodoros, pausas activas, día libre semanal, semana de descarga mensual'. La IA lo integra." }
    ]
  },
  {
    slug: "ia-planear-semana",
    title: "Cómo planear tu semana con IA | Time-blocking y prioridades",
    description: "Planifica tu semana con IA: revisión semanal, time-blocking, regla 1-3-5, buffer para imprevistos, revisión diaria de 5 min. Exporta a tu calendario. Productividad realista.",
    h1: "Cómo planear tu semana con IA",
    intro: [
      "Planear la semana no es llenar el calendario: es decidir qué NO hacer, proteger foco para lo importante y dejar margen para lo imprevisto. La IA te guía en la revisión semanal (viernes/lunes), aplica time-blocking realista y exporta a Google Calendar / Outlook / Notion.",
      "En Numination, el chat hace de coach semanal: revisa lo hecho, prioriza lo siguiente, bloquea foco y te recuerda revisión diaria de 5 min."
    ],
    steps: [
      "Viernes/lunes: 'Revisión semanal. Dame plantilla: logros, pendientes, bloqueos, energía, enfoque semana'.",
      "Rellena la plantilla. La IA extrae: 1 objetivo grande, 3 medianos, 5 pequeños (regla 1-3-5).",
      "Pide time-blocking: 'Bloquea 2h foco mañana para objetivo grande. Resto: medianos/pequeños. Buffer 30%'.",
      "Exporta: 'Genera eventos ICS / CSV para Google Calendar con colores: foco (azul), reuniones (gris), buffer (verde)'.",
      "Diario (5 min): 'Revisión día: ¿qué hice? ¿qué sigo? ¿bloqueos? Ajusta bloques de mañana'."
    ],
    tips: [
      "Protege las 2h foco: sin Slack, email, móvil. La IA te ayuda a redactar 'fuera de oficina' automático.",
      "Agrupa tareas similares (email, admin, llamadas) en bloques únicos para reducir context switching.",
      "Si surge imprevisto >30min: 'Re-planifica mi tarde. Qué muevo a mañana, qué delego, qué cancelo'."
    ],
    numinationHelp: "El chat de Numination coach semanal: revisión, 1-3-5, time-blocking con buffer, exporta a calendario, revisión diaria 5 min. Conversación persistente para continuidad.",
    faq: [
      { question: "¿La IA se sincroniza con mi calendario real?", answer: "No automático (requiere OAuth). Exporta ICS/CSV y lo importas. La IA puede leer .ics si se lo pasas para evitar conflictos." },
      { question: "¿Funciona para trabajo por turnos / horarios irregulares?", answer: "Sí. Dale tus bloques de disponibilidad reales. La IA time-blocka dentro de ellos." },
      { question: "¿Puedo usar esto en equipo (planificación compartida)?", answer: "La IA genera el plan. Tú lo compartes (Notion, Calendar). Para coordinación real, usa tools de equipo + IA para preparar la reunión de planning." }
    ]
  },
  {
    slug: "ia-redactar-correos",
    title: "Cómo redactar correos con IA | Profesionales, claros, efectivos",
    description: "Redacta emails con IA: estructura, tono, longitud, CTA claro. Plantillas: frío, seguimiento, rechazo, negociación, disculpa, anuncio. Corrección y pulido de borradores.",
    h1: "Cómo redactar correos con IA",
    intro: [
      "Un buen email: asunto claro, una idea por párrafo, CTA explícito, tono adecuado. La IA transforma tu borrador en email profesional: 'Reescribe esto para que sea conciso, empático y con CTA claro'. O genera desde cero: 'Email en frío a CTO de 50 empleados: vendo auditoría de seguridad'.",
      "En Numination, el chat recuerda tus plantillas y estilo para coherencia."
    ],
    steps: [
      "Da contexto: destinatario, relación, objetivo, información clave que debe incluir.",
      "Elige: 'Genera desde cero' o 'Mejora mi borrador (pegado abajo)'.",
      "Especifica: tono (formal, cercano, directo), longitud (3 líneas, 5 párrafos), CTA (responder, agendar, revisar adjunto).",
      "La IA entrega: asunto + cuerpo. Pide variantes: 'Dame 3 versiones con tonos distintos'.",
      "Revisa, personaliza detalles (nombre, referencia) y envía."
    ],
    tips: [
      "Asunto = resumen + acción: 'Propuesta: auditoría seguridad - 15 min esta semana?'",
      "Regla 'tú' > 'yo': habla de su problema/beneficio, no de tu producto.",
      "Para seguimientos: 'Valor nuevo en cada email (artículo, dato, idea), no solo '¿lo viste?'."
    ],
    numinationHelp: "El chat de Numination genera y pulé emails: estructura, tono, CTA, plantillas reutilizables. Historial de borradores y plantillas guardadas. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA puede redactar en inglés/u otros idiomas?", answer: "Sí. 'Escribe en inglés business formal / casual US / British'. La IA adapta convenciones culturales (sign-off, formalidad)." },
      { question: "¿Plantillas para secuencias (onboarding, nurture, sales)?", answer: "Sí. 'Dame secuencia 5 emails onboarding SaaS: bienvenida, quick win, caso uso, prueba social, CTA trial'. La IA genera la cadena." },
      { question: "¿La IA evita falsos positivos en spam (palabras trigger)?", answer: "Si se lo pides: 'Evita palabras spam (gratis, urgente, garantía, $$$) y usa SPF/DKIM-friendly wording'. La IA limpia el copia." }
    ]
  },
  {
    slug: "ia-mejorar-texto",
    title: "Cómo mejorar un texto con IA | Claridad, tono, estructura",
    description: "Mejora textos con IA: claridad (Flesch-Kincaid), tono, fluidez, eliminación de ruido, estructura lógica, persuasión. Antes/después con diff. Artículos, docs, posts, informes.",
    h1: "Cómo mejorar un texto con IA",
    intro: [
      "Mejorar un texto no es solo corregir ortografía: es claridad, ritmo, tono, estructura al servicio del lector. La IA actúa como editor: te devuelve versión limpia con diff, te explica qué cambió y por qué, y te da variantes por objetivo (más corto, más persuasivo, más técnico, más accesible).",
      "En Numination, pegas el texto en el chat y pides el tipo de mejora. La IA itera contigo."
    ],
    steps: [
      "Pega el texto y di: 'Mejora claridad y fluidez. Mantén mi voz'.",
      "O especifica objetivo: 'Reescribe para audiencia no técnica (nivel lectura 12 años)', 'Hazlo persuasivo para landing page', 'Convierte a documentación técnica con estructura estándar'.",
      "La IA muestra diff (original vs mejorado) y explica cambios clave.",
      "Pide ajustes: 'Recupera este matiz que perdiste', 'Más directo, menos adjetivos', 'Añede transición entre sección 2 y 3'.",
      "Finaliza: 'Dame versión final en Markdown limpio'."
    ],
    tips: [
      "Da muestra de tu 'voz' (3 párrafos tuyos) para que la IA la preserve al reescribir.",
      "Pide métricas: 'Dame Flesch-Kincaid, longitud, % voz pasiva, palabras de relleno antes/después'.",
      "Para SEO: 'Optimiza para keyword X: densidad natural, H2s semánticos, meta description'."
    ],
    numinationHelp: "El chat de Numitation edita textos con diff, explicación de cambios, variantes por objetivo y métricas de legibilidad. Iteras hasta versión final. Historial de versiones.",
    faq: [
      { question: "¿La IA respeta terminología técnica de mi dominio?", answer: "Sí. 'Mantén términos: [lista]. No los sustituyas por sinónimos'. La IA protege glosario." },
      { question: "¿Puedo mejorar código (comentarios, naming, README)?", answer: "Sí. Pega código/documentación. 'Mejora naming, comentarios JSDoc, README'. La IA aplica convención consistente." },
      { question: "¿Funciona para textos muy largos (capítulos, papers)?", answer: "Por secciones. 'Mejora capítulo 1'. La IA mantiene coherencia global si le das outline del libro/paper." }
    ]
  },
  {
    slug: "ia-resumir-documentos",
    title: "Cómo resumir documentos con IA | PDFs, papers, informes",
    description: "Resumen de documentos: arrastra PDF, pega texto, da URL. Formatos: ejecutivo, bullets, action items, mapa conceptual, tabla comparativa. Control de longitud y foco. Verificación anti-alucinación.",
    h1: "Cómo resumir documentos con IA",
    intro: [
      "La IA resume PDFs, papers, informes, actas, transcripciones: arrastras el archivo al chat y pides el formato. Extrae señal, descarta ruido, estructura para decisión. En Numination, subes el PDF (hasta 50MB) y la IA procesa el contenido completo.",
      "Formatos: ejecutivo (3 bullets), estudio (puntos clave + flashcards), acción (decisiones + quién + cuándo), comparativa (tabla pros/contras), mapa conceptual (Mermaid)."
    ],
    steps: [
      "Arrastra el PDF al chat de Numination (o pega texto / da URL pública).",
      "Define objetivo: 'Resumen ejecutivo para CEO (3 bullets, métricas clave)', 'Puntos clave para estudio (10 bullets + 5 flashcards)'.",
      "Especifica foco: 'Enfoca en implicaciones financieras / riesgos / decisiones técnicas / acción items'.",
      "La IA entrega resumen con citas de página/sección para verificación.",
      "Verifica: 'Confirma que la cifra X en página Y es correcta'. Ajusta si hay alucinación."
    ],
    tips: [
      "Para papers: pide formato IMRaD (Intro, Methods, Results, Discussion, Conclusion).",
      "Para actas: 'Decisiones, action items (responsable, fecha), bloqueos, siguiente reunión'.",
      "Para contratos: 'Cláusulas clave: terminación, responsabilidad, confidencialidad, renovación, jurisdicción'."
    ],
    numinationHelp: "El chat de Numination acepta PDFs (hasta 50MB), texto y URLs. Resume con formato y foco a medida. Citas de página para verificación. Historial de resúmenes.",
    faq: [
      { question: "¿Límite de tamaño de PDF?", answer: "Hasta ~50MB / ~100k tokens según modelo. Para documentos mayores, divide por capítulos o pide resumen por secciones." },
      { question: "¿La IA lee tablas e imágenes en PDF?", answer: "Texto sí. Tablas a veces. Imágenes/gráficos: no (salvo OCR externo). Para datos en tablas, mejor pasar a CSV/Excel y dar a la IA." },
      { question: "¿Puedo comparar dos documentos (diff semántico)?", answer: "Sí. Sube ambos: 'Compara v1 y v2 del contrato. ¿Qué cláusulas cambiaron? ¿Impacto?' La IA hace diff semántico." }
    ]
  },
  {
    slug: "ia-organizar-ideas",
    title: "Cómo organizar ideas con IA | Brainstorming, mapas, estructura",
    description: "Organiza ideas con IA: brainstorming guiado, clustering, mapas conceptuales (Mermaid), outline jerárquico, priorización (ICE/RICE), plan de acción. De caos a estructura en minutos.",
    h1: "Cómo organizar ideas con IA",
    intro: [
      "Tienes ideas sueltas. La IA las estructura: agrupa por temas, jerarquiza, prioriza, genera mapa visual (Mermaid), outline para documento/proyecto y plan de primeros pasos. En Numitation, vuelcas todo en el chat (voz -> texto, notas, capturas) y la IA devuelve orden.",
      "Útil para: inicio de proyecto, escritura de artículo, planificación de producto, resolución de problemas complejos, toma de decisiones."
    ],
    steps: [
      "Vuelca todo: pega notas, graba voz (tu SO transcribe), arrastra capturas. Di: 'Aquí están mis ideas en bruto'.",
      "Pide clustering: 'Agrupa por temas. Dame 5-7 clusters con nombre y bullets por cluster'.",
      "Pide priorización: 'Aplica ICE (Impacto, Confianza, Facilidad) a cada idea. Dame top 3'.",
      "Pide mapa visual: 'Genera diagrama Mermaid de clusters y relaciones'.",
      "Pide outline + plan: 'Outline jerárquico para [documento/proyecto]. Primeros 3 pasos accionables'."
    ],
    tips: [
      "No filtres al volcar: cantidad > calidad. La IA filtra y agrupa.",
      "Pide 'Devil's advocate': '¿Qué riesgos/objeciones tiene la idea top?'. La IA te da contrapuntos.",
      "Para decisiones: 'Matriz de decisión: opciones vs criterios (pesados). Puntuación y recomendación'."
    ],
    numinationHelp: "El chat de Numination estructura tu caos: clustering, ICE/RICE, Mermaid, outline, plan de acción. Vuelcas notas/voz/capturas, la IA ordena. Historial de sesiones de ideación.",
    faq: [
      { question: "¿La IA puede facilitar una sesión de brainstorming en grupo?", answer: "Sí. 'Actúa como facilitador: ronda 1 divergente, ronda 2 convergente, votación dot-voting, síntesis'. La IA guía el proceso." },
      { question: "¿Genera presentaciones (slides) desde las ideas organizadas?", answer: "Sí. 'Genera estructura de 10 slides: título, problema, solución, mercado, tracción, equipo, ask'. La IA da contenido por slide." },
      { question: "¿Funciona para investigación de mercado / descubrimiento de cliente?", answer: "Sí. Vuelcas entrevistas/notas: 'Extrae pains, gains, jobs-to-be-done, citas textuales. Agrupa por segmento'. La IA hace síntesis cualitativa." }
    ]
  },
  {
    slug: "ia-para-freelancers",
    title: "IA para freelancers: qué tareas puede hacer | Productividad real",
    description: "IA para freelancers: propuestas, presupuestos, contratos, facturación, comunicación cliente, delivery, portfolio, marketing personal. Tareas concretas, no promesas de ingresos. Ahorro de horas/semana.",
    h1: "IA para freelancers: qué tareas puede hacer",
    intro: [
      "El freelancer lleva todos los sombreros: comercial, legal, admin, delivery, marketing. La IA quita carga de las tareas repetitivas: redacta propuestas desde brief, genera presupuestos con desglose, adapta contratos, pulsa comunicación con cliente, documenta delivery, actualiza portfolio.",
      "En Numination, el chat recuerda tu perfil, tarifas, plantillas y cliente actual para coherencia."
    ],
    steps: [
      "Define tu perfil: stack, tarifas (hora/proyecto), tipo de clientes, plantillas base.",
      "Propuesta: 'Genera propuesta para [cliente/brief]: alcance, hitos, precio, timeline, términos, CTA'.",
      "Presupuesto: 'Desglosa en tabla: fases, entregables, horas, rate, total, asumptions, exclusiones'.",
      "Contrato: 'Adapta mi plantilla de contrato para este proyecto: IP, confidencialidad, pagos, terminación'.",
      "Comunicación: 'Redacta update semanal para cliente: hecho, en progreso, bloqueos, decisiones necesarias'."
    ],
    tips: [
      "Guarda tus plantillas en el chat: 'Guarda esta propuesta como plantilla base para [tipo proyecto]'.",
      "Para facturación: 'Genera factura profesional con mis datos, datos cliente, líneas, IVA, total, pago'.",
      "Portfolio: 'Genera case study: problema, solución, stack, métricas, testimonio (placeholder), CTA contacto'."
    ],
    numinationHelp: "El chat de Numination actúa como asistente freelance: propuestas, presupuestos, contratos, updates, facturas, portfolio. Recuerda tu perfil, tarifas y plantillas. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA negocia por mí?", answer: "No. La IA prepara argumentos, contrapuntos, emails de negociación. Tú decides y envías." },
      { question: "¿Puede gestionar impuestos/contabilidad?", answer: "No. La IA explica conceptos (IVA, IRPF, deducibles, modelo 130/303) y genera recordatorios. Para declaraciones, usa gestor/software contable." },
      { question: "¿Funciona para plataformas (Upwork, Malt, Toptal)?", answer: "Sí. 'Genera proposal Upwork: cover letter + preguntas cliente + precio'. La IA adapta a formato de cada plataforma." }
    ]
  },
  {
    slug: "ia-propuesta-trabajo",
    title: "Cómo preparar una propuesta de trabajo con IA | Estructura ganadora",
    description: "Prepara propuestas con IA: análisis de brief, estructura (problema, solución, prueba, precio, siguiente paso), personalización, objeciones anticipadas, CTA claro. Plantillas por tipo de proyecto.",
    h1: "Cómo preparar una propuesta de trabajo con IA",
    intro: [
      "Una propuesta ganadora no vende horas: vende resultado. Estructura: 1) Problema del cliente (demuestras que escuchaste), 2) Tu solución (qué + cómo), 3) Prueba (caso similar, testimonio, demo), 4) Inversión (precio + ROI estimado), 5) Siguiente paso (CTA bajo fricción). La IA la redacta desde tu brief.",
      "En Numination, guardas plantillas por tipo de proyecto y la IA las personaliza en minutos."
    ],
    steps: [
      "Pega el brief / notas de la llamada / requisitos del cliente.",
      "Pide: 'Analiza el brief: extrae problema real, restricciones, criterios de decisión, stakeholders'.",
      "Genera propuesta: 'Redacta propuesta con estructura problema-solución-prueba-precio-paso. Tono profesional directo. 1 página'.",
      "Personaliza: 'Adapta para [cliente]: usa su jerga, referencia su sector, alinea con sus KPIs'.",
      "Pulido: 'Añade objeciones anticipadas (precio, tiempo, confianza) con respuestas. CTA: llamada 15 min esta semana'."
    ],
    tips: [
      "Ancla el precio en valor: 'Este proyecto ahorra X€/mes / genera Y leads / reduce Z% riesgo'.",
      "Incluye 'fuera de alcance' explícito: evita scope creep y protege tu margen.",
      "CTA de bajo fricción: '¿15 min el jueves 10-11h para resolver dudas? Elige slot: [Calendly]'."
    ],
    numinationHelp: "El chat de Numination genera propuestas estructuradas, personalizadas, con objeciones anticipadas y CTA claro. Plantillas guardadas por tipo de proyecto. Historial de propuestas enviadas.",
    faq: [
      { question: "¿La IA calcula el precio óptimo?", answer: "No. Tú das tu rate / precio objetivo. La IA ayuda a justificarlo (ROI, comparativa mercado, desglose) y a presentarlo sin disculparse." },
      { question: "¿Plantillas por tipo (web, app, API, data, consulting)?", answer: "Sí. 'Dame plantilla propuesta para: desarrollo web / API backend / pipeline data / consulting estratégico'. La IA adapta estructura y secciones." },
      { question: "¿Funciona para RFPs / licitaciones formales?", answer: "Sí. 'Analiza pliego: requisitos obligatorios, criterios evaluación, formato respuesta. Genera matriz de cumplimiento + propuesta técnica + económica'." }
    ]
  },

  // Lote 5 (41-50): contenido, guías y glosario
  {
    slug: "ia-crear-contenido",
    title: "Cómo crear contenido con IA: guía básica | Blog, social, video, newsletter",
    description: "Crea contenido con IA: ideación, outline, redacción, edición, repurposing, calendario editorial, SEO básico. Flujo completo sin alucinaciones. Control de voz y hechos.",
    h1: "Cómo crear contenido con IA: guía básica",
    intro: [
      "Crear contenido con IA no es 'escribe un post sobre X'. Es un flujo: investigación -> ángulo único -> outline -> redacción por secciones -> edición -> repurposing (hilo X, LinkedIn, newsletter, script video) -> calendario. La IA acelera cada paso, tú aportas experiencia y verificación.",
      "En Numination, el chat recuerda tu nicho, voz, pilares de contenido y calendario para coherencia."
    ],
    steps: [
      "Define pilares: 3-5 temas centrales de tu nicho (ej: 'IA para devs', 'productividad técnica', 'carrera dev').",
      "Ideación: 'Dame 10 ángulos frescos para [pilar] esta semana. Evita lo obvio'.",
      "Outline: 'Outline para artículo 1500 palabras: H2s, bullets clave, datos a verificar, CTA'.",
      "Redacción: 'Escribe intro + H2 1 + H2 2...' (por secciones, iterando). Tú verificas datos.",
      "Repurposing: 'De este artículo: hilo X 10 tweets, post LinkedIn, script Reels 60s, asunto newsletter'."
    ],
    tips: [
      "Da 'voz de marca' (3 ejemplos tuyos) para que la IA la replique: 'Mi voz: directa, datos > opiniones, humor seco'.",
      "Verifica siempre: 'Cita fuente para esta cifra'. La IA alucina menos si le exiges cita.",
      "Calendario: 'Genera 4 semanas de contenido: 2 artículos, 8 hilos, 4 LinkedIn, 4 Reels, 4 newsletters'."
    ],
    numinationHelp: "El chat de Numination gestiona tu contenido: ideación, outline, redacción por secciones, repurposing multi-formato, calendario editorial. Voz y pilares persistentes. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA optimiza para SEO (keywords, estructura, meta)?", answer: "Sí. 'Optimiza para keyword X: densidad natural, H2s semánticos, meta description 150 chars, FAQ schema'. La IA entrega listo para publicar." },
      { question: "¿Puedo generar imágenes/prompts para Midjourney/DALL-E?", answer: "Sí. 'Genera 5 prompts Midjourney v6 para ilustraciones de este artículo: estilo, composición, paleta'. La IA da prompts listos." },
      { question: "¿Funciona para video (guion, storyboard, títulos, descripciones)?", answer: "Sí. 'Guion YouTube 10 min: hook, intro, 3 actos, CTA, timestamps. Título CTR-alto. Descripción SEO. Tags'." }
    ]
  },
  {
    slug: "ia-investigar-mercado",
    title: "Cómo investigar un mercado con IA | TAM/SAM/SOM, competidores, tendencias",
    description: "Investiga mercados con IA: sizing (TAM/SAM/SOM), mapa competitivo, tendencias, jobs-to-be-done, pricing, barreras entrada. Fuentes: datos públicos, reports, reviews, SEO. Verificación obligatoria.",
    h1: "Cómo investigar un mercado con IA",
    intro: [
      "La IA acelera research: estructura el marco (TAM/SAM/SOM, 5 fuerzas Porter, PESTEL), extrae señales de fuentes públicas (Gartner, Statista, Crunchbase, reviews G2, SEO keywords), mapea competidores y su positioning. Tú verificas cifras clave en fuentes primarias.",
      "En Numination, el chat recuerda tu mercado objetivo y va construyendo el dossier iterativamente."
    ],
    steps: [
      "Define mercado: 'SaaS B2B de observabilidad para Kubernetes en Europa'.",
      "Sizing: 'Estima TAM/SAM/SOM con metodología bottom-up. Dame supuestos y fuentes para cada cifra'.",
      "Competidores: 'Lista top 10: pricing, positioning, features clave, reviews G2/Capterra, keywords SEO'.",
      "Tendencias: 'Señales emergentes 2024-25: funding, lanzamientos, hiring, papers, regulatory'.",
      "Síntesis: 'Matriz de oportunidad: huecos, barreras, ventana de entrada, go/no-go preliminar'."
    ],
    tips: [
      "Exige citas: 'Para cada cifra, dame fuente (URL, informe, página)'. Verifica en fuente primaria.",
      "Usa SEO como proxy de demanda: 'Keywords 'observabilidad kubernetes' volúmenes, dificultad, intención'.",
      "Jobs-to-be-done: 'Entrevista simulada a 3 perfiles buyer: pains, gains, current solutions, switch triggers'."
    ],
    numinationHelp: "El chat de Numination estructura research de mercado: sizing, competitive mapping, tendencias, JTBD, pricing. Exige citas y verifica. Dossier persistente y actualizable. 2.000 créditos gratis.",
    faq: [
      { question: "¿La IA accede a datos de pago (Gartner, IDC, Statista)?", answer: "No. Solo fuentes públicas. Tú pasas extractos de reports de pago y la IA los integra en el análisis." },
      { question: "¿Puedo analizar competidores privados (sin funding público)?", answer: "Sí. Con señales indirectas: hiring (LinkedIn), traffic (Similarweb), reviews, SEO keywords, hiring keywords, glassdoor." },
      { question: "¿La IA hace research cualitativo (entrevistas cliente)?", answer: "Diseña guión y analiza transcripciones que le pases. 'Extrae pains, gains, JTBD, quotes, segmentos'. No hace las llamadas." }
    ]
  },
  {
    slug: "glosario-ia",
    title: "Glosario de IA para principiantes | Términos clave explicados",
    description: "Glosario de IA: LLM, RAG, fine-tuning, embedding, token, context window, temperature, hallucination, prompt engineering, agent, chain-of-thought, multimodal. Definiciones claras, ejemplos, analogías.",
    h1: "Glosario de IA para principiantes",
    intro: [
      "La jerga de IA frena el aprendizaje. Este glosario define los términos esenciales en lenguaje llano: qué significa, para qué sirve, analogía cotidiana y ejemplo técnico mínimo. No es exhaustivo: cubre lo que necesitas para leer docs, papers y hablar con IA sin perderte.",
      "En Numination, el chat te explica cualquier término en contexto: '¿Qué es RAG? Explícamelo como si tuviera 15 años'."
    ],
    steps: [
      "Lee la tabla de términos (abajo). Marca los que no conoces.",
      "Para cada término dudoso, pide al chat: 'Explícame [término] con analogía de [tu dominio] y ejemplo de código si aplica'.",
      "Usa el glosario como referencia: vuelve cuando veas un término nuevo en docs o papers.",
      "Profundiza: '¿Cómo se relacionan embedding, vector DB y RAG? Dame diagrama Mermaid'.",
      "Aplica: identifica qué términos afectan tu uso diario de IA (temperature, context window, tokens)."
    ],
    tips: [
      "No memorices: entiende la intuición. 'Temperature = creatividad vs determinismo' es más útil que la fórmula matemática.",
      "Context window = memoria de trabajo de la IA. Tokens = unidades de facturación y capacidad.",
      "RAG = buscar en tus docs + pasar a la IA. Fine-tuning = enseñar patrones a la IA. Son complementarios."
    ],
    numinationHelp: "El chat de Numination explica cualquier término de IA en tu lenguaje, con analogías a tu dominio y ejemplos ejecutables en el Coder. Glosario vivo que crece con tus dudas.",
    faq: [
      { question: "¿Qué es un token exactamente?", answer: "Unidad de texto (~0.75 palabras en inglés, ~0.5 en español). La IA procesa y factura por tokens. 1k tokens ≈ 750 palabras EN / 500 ES." },
      { question: "Diferencia entre RAG y fine-tuning", answer: "RAG: buscas en tu base de conocimiento y pasas contexto a la IA (dinámico, citable, barato). Fine-tuning: entrenas el modelo con tus datos (estático, internaliza patrones, caro)." },
      { question: "¿Qué es chain-of-thought?", answer: "Técnica: obligas a la IA a razonar paso a paso antes de responder. Mejora lógica, matemáticas, código. 'Piensa paso a paso' en el prompt activa CoT." }
    ]
  },
  {
    slug: "que-es-chat-ia",
    title: "¿Qué es un chat con IA? | Definición, funcionamiento, límites",
    description: "Chat con IA: interfaz conversacional sobre LLM. Contexto, memoria, tokens, temperature, system prompt, streaming. Qué hace bien, qué no, cómo usarlo eficazmente. Ejemplos de uso real.",
    h1: "¿Qué es un chat con IA?",
    intro: [
      "Un chat con IA es una interfaz que envía tus mensajes a un LLM (Large Language Model) y muestra su respuesta en streaming. El LLM predice el siguiente token basándose en: system prompt (instrucciones), historial de conversación (contexto) y tu mensaje actual. No 'piensa', 'sabe' ni 'recuerda' como humano: procesa patrones estadísticos aprendidos en entrenamiento masivo.",
      "En Numination, el chat añade: memoria persistente entre sesiones, proyectos con contexto de código, modo incógnito, Coder integrado y apps nativas multiplataforma."
    ],
    steps: [
      "Entiende el flujo: tú escribes -> se añade al contexto -> LLM genera respuesta token a token -> ves streaming.",
      "Controla: system prompt (comportamiento), temperature (creatividad), context window (memoria).",
      "Úsalo bien: da contexto, pide razonamiento (CoT), verifica hechos, itera en lugar de esperar perfección.",
      "Conoce límites: alucina, no navega web (salvo tools), no ejecuta código (salvo tools), sesgo de entrenamiento.",
      "En Numination: usa proyectos para contexto de código, Coder para ejecutar, incógnito para privacidad."
    ],
    tips: [
      "Contexto = calidad. 'Actúa como senior React dev. Stack: Next.js 14, Tailwind, TypeScript estricto'.",
      "Temperature 0 = determinista (código, extracción). Temperature 0.7-1 = creativo (ideas, redacción).",
      "Si la IA se pierde: 'Reinicia contexto. Empezamos de nuevo con: [resumen de lo importante]'."
    ],
    numinationHelp: "El chat de Numination = LLM + memoria persistente + proyectos (contexto código) + Coder (ejecución) + incógnito + apps nativas. 2.000 créditos gratis para probar.",
    faq: [
      { question: "¿El chat 'aprende' de mis conversaciones?", answer: "No en el sentido de entrenamiento. En Numination, el historial persiste como contexto para sesiones futuras (memoria), pero no modifica los pesos del modelo." },
      { question: "¿Por qué a veces la IA se contradice?", answer: "Genera token a token sin 'verdad' interna. Si el contexto es ambiguo o largo, puede contradecirse. Pide: 'Verifica coherencia con tu respuesta anterior'." },
      { question: "¿Diferencia entre chat web y API?", answer: "Chat web = interfaz lista (system prompt fijo, memoria gestionada). API = tú controlas todo: system prompt, historial, temperature, tools, streaming." }
    ]
  },
  {
    slug: "que-es-agente-ia",
    title: "¿Qué es un agente de IA? | Definición, arquitectura, casos de uso",
    description: "Agente de IA: sistema que percibe, decide y actúa en bucle (ReAct, planificación, tools, memoria). Diferencia vs chat simple. Niveles de autonomía. Ejemplos: coding agent, research agent, personal assistant. Riesgos y guardrails.",
    h1: "¿Qué es un agente de IA?",
    intro: [
      "Un agente de IA no solo responde: actúa. Bucle: observa (input/estado) -> planifica (razonamiento, CoT) -> actúa (tools: código, web, API, archivos) -> observa resultado -> repite hasta objetivo. Tiene: memoria (corto/largo plazo), tools (funciones ejecutables), planificador (descompone objetivo en pasos), criterio de parada.",
      "En Numination, el Coder con chat lateral es un agente de coding: percibe tu código/terminal, planifica edits/tests, actúa (aplica diffs, corre tests), itera hasta pasar."
    ],
    steps: [
      "Identifica componentes: LLM (cerebro) + Tools (manos) + Memoria (contexto) + Planificador (estrategia) + Loop (bucle).",
      "Niveles: 1) Chat con tools (tú pides, él ejecuta uno). 2) Agente supervisado (planifica, tú apruebas pasos). 3) Agente autónomo (objetivo alto, él itera solo).",
      "Patrones: ReAct (Reason+Act), Plan-and-Execute, Multi-agent (especialistas coordinados).",
      "Casos uso: coding agent (escribe/testea/debugea), research agent (busca/sintetiza/entrega), personal assistant (calendar/email/tasks).",
      "Riesgos: loops infinitos, acciones irreversibles, costo tokens, alucinación en tools. Guardrails: aprobación humana, timeouts, presupuestos, sandbox."
    ],
    tips: [
      "Empieza con agente supervisado: tú apruebas cada tool call. Sube autonomía solo cuando confías.",
      "Define 'done' explícito: criterios de parada medibles (tests pasan, archivo creado, métrica alcanzada).",
      "Sandbox: ejecuta código agente en contenedor aislado (el Coder de Numination ya aísla)."
    ],
    numinationHelp: "El Coder de Numination con chat lateral es un agente de coding supervisado: ve código/terminal, planifica diffs/tests, tú apruebas, él aplica. Memoria de proyecto para contexto. Sandbox incluido.",
    faq: [
      { question: "¿Numination tiene agentes autónomos?", answer: "Actualmente: agente de coding supervisado (Coder + chat lateral). Agentes autónomos multi-paso en roadmap." },
      { question: "¿Diferencia entre agente y workflow (n8n, Zapier)?", answer: "Workflow = pasos fijos determinísticos. Agente = LLM decide qué herramienta usar y cuándo, basándose en razonamiento. Flexibilidad vs control." },
      { question: "¿Puedo construir mi propio agente con Numination?", answer: "Puedes usar el chat + Coder como base: das objetivo alto, la IA planifica y propone pasos, tú apruebas/ejecutas en el Coder. Para agentes propios, usa la API de Numination (próximamente)." }
    ]
  },
  {
    slug: "elegir-ia-programar",
    title: "Cómo elegir una IA para programar | Criterios y comparativa honesta",
    description: "Elige IA para programar: calidad de código, contexto de proyecto, integración (IDE, CLI, web), privacidad, coste, modelos disponibles, latencia. Preguntas clave para tu caso. Sin sesgos de marca.",
    h1: "Cómo elegir una IA para programar",
    intro: [
      "No hay 'mejor IA' universal: hay la mejor para TU caso. Criterios: 1) Calidad en TU stack (prueba con tu código real), 2) Contexto: ¿ve tu proyecto entero o solo archivo?, 3) Integración: ¿dónde programa? (IDE, CLI, web, móvil), 4) Privacidad: ¿tus datos entrenan modelos?, 5) Coste: suscripción vs créditos vs local, 6) Modelos: ¿acceso a mejores modelos (Claude, GPT-4, especializados)?.",
      "Numitation Coder: contexto de proyecto completo, web + apps nativas, sin entrenamiento con tus datos, créditos por uso (2.000 gratis), modelos top accesibles."
    ],
    steps: [
      "Define tu prioridad: calidad código > coste, o privacidad > comodidad, o contexto proyecto > velocidad.",
      "Prueba con TU código: abre un archivo real en cada candidato. Pide: 'Refactoriza', 'Escribe tests', 'Explica este bug'. Compara.",
      "Verifica contexto: ¿la IA ve imports, tipos, configs del proyecto? ¿O alucina rutas?",
      "Comprueba integración: ¿funciona en tu IDE? ¿CLI? ¿Web? ¿Móvil? ¿Offline?",
      "Revisa privacidad y coste: ¿tus datos entrenan? ¿Suscripción fija o pay-per-use? ¿Modelo local?"
    ],
    tips: [
      "Haz 'test drive' de 30 min con tarea real antes de comprometerte. No confíes en benchmarks genéricos.",
      "Para equipos: ¿comparte contexto entre miembros? ¿Políticas de privacidad empresariales?",
      "Modelos especializados (code-specific) suelen ganar a generalistas en tareas de código puro."
    ],
    numinationHelp: "Numination Coder: contexto proyecto completo, web + apps nativas (Win/Linux/Android/iOS), privacidad (no entrenamiento), créditos por uso (2.000 gratis), modelos top. Pruébalo en chat.numination.app/coder.",
    faq: [
      { question: "¿Qué modelo de IA usa Numination?", answer: "Acceso a modelos de última generación (familia Claude, GPT-4, especializados code). Eliges según tarea: rápido/barato vs potente/caro." },
      { question: "¿Puedo usar modelo local (Ollama, LM Studio) con Numination?", answer: "En roadmap. Actualmente modelos en la nube para calidad y latencia óptimas sin requerir GPU local." },
      { question: "¿Hay versión enterprise/equipos?", answer: "En desarrollo: workspace compartido, políticas privacidad, SSO, facturación centralizada, auditoría. Contacta para early access." }
    ]
  },
  {
    slug: "verificar-respuestas-ia",
    title: "Cómo verificar las respuestas de una IA | Anti-alucinación práctica",
    description: "Verifica respuestas de IA: cita fuentes, cross-check, prueba código, validación lógica, red teaming. Checklist: hechos, código, matemáticas, referencias. Cuándo confiar y cuándo dudar.",
    h1: "Cómo verificar las respuestas de una IA",
    intro: [
      "La IA alucina: inventa hechos, cita papers inexistentes, escribe código que no compila, da matemáticas rotas. Verificar no es opcional. Checklist práctico: 1) Hechos: exige cita + verifica en fuente. 2) Código: ejecuta en sandbox (Coder). 3) Matemáticas: recalcula con Python/calculadora. 4) Lógica: pide razonamiento paso a paso (CoT) y verifica cada paso. 5) Consistencia: '¿Esto contradice tu respuesta anterior?'.",
      "En Numination, el Coder ejecuta código al instante. El chat pide citas y razonamiento CoT por defecto."
    ],
    steps: [
      "Hechos (cifras, fechas, nombres): 'Cita fuente exacta (URL, paper, página)'. Verifica en fuente primaria.",
      "Código: copia al Coder, ejecuta. Si falla, pega error -> la IA arregla. Repite hasta pasar.",
      "Matemáticas: 'Genera código Python para verificar este cálculo'. Ejecuta en Coder.",
      "Referencias (papers, docs, leyes): 'Dame DOI / URL oficial / artículo exacto'. Busca en Google Scholar / web oficial.",
      "Lógica: 'Razonamiento paso a paso (Chain-of-Thought)'. Verifica cada inferencia."
    ],
    tips: [
      "Regla: confía en la estructura, verifica el contenido. La IA acierta patrones, falla en detalles.",
      "Para código: pide tests + ejecuta. Tests que pasan > 'te aseguro que funciona'.",
      "Red teaming: 'Ataca tu propia respuesta: ¿dónde falla? ¿qué asunciones son frágiles?'."
    ],
    numinationHelp: "Numination Coder = sandbox de verificación instantánea. Ejecutas código, pruebas, cálculos en la terminal integrada. Chat pide CoT y citas. Verificas sin salir de la app.",
    faq: [
      { question: "¿La IA puede auto-verificarse?", answer: "Parcial. 'Critica tu respuesta anterior' ayuda, pero no sustituye verificación externa (ejecución, fuente primaria)." },
      { question: "¿Herramientas para fact-checking automático?", answer: "Existen (Consensus, Elicit, Perplexity con citations), pero para decisiones críticas: verificación manual en fuente primaria." },
      { question: "¿Umbral de confianza: cuándo aceptar sin verificar?", answer: "Tareas de bajo riesgo (ideas, borradores, refactor simple con tests). Alto riesgo (prod, legal, médico, financiero, seguridad): verifica siempre." }
    ]
  },
  {
    slug: "privacidad-ia",
    title: "Privacidad al usar IA: qué debes saber | Datos, entrenamiento, soberanía",
    description: "Privacidad en IA: qué datos se envían, si entrenan modelos, retención, cumplimiento GDPR, opciones locales, enterprise. Numination: no entrenamiento, datos tuyos, borrado bajo demanda, apps nativas sandbox.",
    h1: "Privacidad al usar IA",
    intro: [
      "Usar IA envía tus prompts (y a veces contexto) a servidores de inferencia. Riesgos: entrenamiento con tus datos, retención indefinida, acceso por proveedor/subprocesadores, fuga en logs, jurisdicciones (EE.UU. Cloud Act). Mitigaciones: no envíes secretos/PII, usa modo incógnito/ephemeral, elige proveedores con 'no training' contractual, evalúa modelos locales (Ollama) para datos sensibles.",
      "Numination: no usa tus datos para entrenar. Historial y proyectos son tuyos. Borrado bajo demanda. Modo incógnito = cero persistencia. Apps nativas con sandbox local."
    ],
    steps: [
      "Clasifica tus datos: público, interno, confidencial, secreto (claves, PII, código propietario).",
      "Regla: nunca pegues secretos (API keys, passwords, tokens) en chat. Usa variables de entorno / secret managers.",
      "Elige proveedor: 'no training' en términos (Numination, Anthropic API, OpenAI API enterprise). Evita chat web gratuito para datos sensibles.",
      "Usa modos efímeros: incógnito en Numination, chat temporal en otros. Sin historial = sin riesgo de fuga posterior.",
      "Para máximo control: modelos locales (Ollama, LM Studio) en tu máquina. Sin red, sin proveedor externo."
    ],
    tips: [
      "Redacta código sensible: sustituye claves por placeholders (process.env.API_KEY) antes de pegar a IA.",
      "Revisa política de retención: ¿cuánto guardan logs? ¿Pides borrado? ¿Certifican borrado?",
      "Enterprise: exige DPA (Data Processing Agreement), SCCs, certificación SOC2/ISO27001, región de datos (EU)."
    ],
    numinationHelp: "Numination: no entrenamiento con tus datos. Historial y proyectos tuyos (borrado bajo demanda). Modo incógnito = cero persistencia. Apps nativas sandbox. 2.000 créditos gratis.",
    faq: [
      { question: "¿Mis conversaciones en Numination se usan para entrenar modelos?", answer: "No. Explícito en términos: tus conversaciones, código y proyectos no se usan para entrenar modelos de IA." },
      { question: "¿Puedo borrar todo mi historial de golpe?", answer: "Sí. Ajustes > Datos > Borrar todo mi historial. O usa solo hilos incógnito para cero persistencia por diseño." },
      { question: "¿Dónde se alojan los datos de Numination?", answer: "Infraestructura cloud en UE (GCP/AWS EU regions). Cumplimiento GDPR. DPA disponible para empresas." }
    ]
  },
  {
    slug: "preguntas-frecuentes-numination",
    title: "Preguntas frecuentes sobre Numination | FAQ oficial",
    description: "FAQ oficial de Numination: qué es, precios, plataformas, privacidad, sincronización, modelos, límites, soporte, roadmap. Respuestas directas, sin marketing. Actualizado continuamente.",
    h1: "Preguntas frecuentes sobre Numination",
    intro: [
      "Esta FAQ cubre las dudas más comunes sobre Numination. Respuestas directas, sin rodeos. Se actualiza con cada release. Si no está tu pregunta, abre un hilo en el chat de soporte o email a soporte@numination.app.",
      "Numination = chat IA + Coder + proyectos + memoria + apps nativas. Una cuenta, una factura, 2.000 créditos gratis al empezar."
    ],
    steps: [
      "Lee las preguntas por categorías (abajo). Usa búsqueda del navegador (Ctrl+F) para términos clave.",
      "Si tu duda no está aquí, pregunta en el chat de Numination: la IA de soporte accede a docs y FAQ en tiempo real.",
      "Para temas de facturación/cuenta: email a facturacion@numination.app.",
      "Para bugs/feedback: botón 'Reportar' en la app o GitHub Issues (repo público).",
      "Roadmap público: numination.app/roadmap (próximas features, votos de usuarios, ETAs)."
    ],
    tips: [
      "Guarda esta página en favoritos: se actualiza semanalmente.",
      "Para dudas técnicas rápidas: usa el chat incógnito (no guarda, no consume memoria de proyecto).",
      "Suscríbete al changelog (footer) para recibir updates por email."
    ],
    numinationHelp: "Numination une chat, Coder, proyectos, memoria y apps nativas en una cuenta. 2.000 créditos gratis. Soporte real por email y chat. Roadmap público.",
    faq: [
      { question: "¿Qué incluye la cuenta gratis (2.000 créditos)?", answer: "Acceso completo: chat, Coder, proyectos, memoria, apps nativas, sincronización. Sin límite de tiempo. Créditos se consumen por tokens (entrada+salida)." },
      { question: "¿Hay suscripción mensual obligatoria?", answer: "No. Modelo pay-per-use: compras créditos cuando los necesitas. Sin renovación automática, sin compromiso." },
      { question: "¿En qué plataformas funciona?", answer: "Web (cualquier navegador), Windows (.exe), Linux (.AppImage/.deb), Android (Play Store/APK), iOS (TestFlight -> App Store)." },
      { question: "¿Mis datos se usan para entrenar IA?", answer: "No. Tus conversaciones, código, proyectos y archivos no se usan para entrenar modelos." },
      { question: "¿Cómo funciona la sincronización?", answer: "Cuenta única. Proyectos, hilos, créditos, ajustes se sincronizan en tiempo real entre web, apps de escritorio y móvil." },
      { question: "¿Qué modelos de IA están disponibles?", answer: "Familia Claude (Sonnet, Opus), GPT-4o, modelos especializados code. Eliges por tarea: velocidad/coste vs potencia." },
      { question: "¿Hay límite de proyectos / hilos / archivos?", answer: "No hay límites duros. Límites blandos por créditos (tokens) y tamaño de contexto del modelo activo." },
      { question: "¿Puedo usar Numination offline?", answer: "Apps nativas: ves proyectos, archivos, historial offline. Chat y Coder requieren conexión para inferencia." },
      { question: "¿Dónde reporto bugs o pido features?", answer: "Botón 'Reportar' en la app, GitHub Issues, o email a soporte@numination.app. Roadmap público en numination.app/roadmap." }
    ]
  },
  {
    slug: "empezar-ia-sin-experiencia",
    title: "Cómo empezar a usar IA sin experiencia | Primeros pasos guiados",
    description: "Empieza con IA sin saber nada: crea cuenta, primer prompt, entiende respuestas, itera, descubre casos de uso. Guía paso a paso sin jerga. Incluye ejercicios prácticos en Numination Coder.",
    h1: "Cómo empezar a usar IA sin experiencia",
    intro: [
      "No necesitas saber programar, ni matemáticas, ni 'prompt engineering'. La IA te entiende en lenguaje natural. Empiezas: creas cuenta, escribes lo que necesitas como se lo pedirías a una persona, lees la respuesta, pides ajustes. En Numination, 2.000 créditos gratis te dan margen para explorar sin presión.",
      "Esta guía te lleva de cero a uso útil en 15 minutos: cuenta, primer chat, entiendes tokens, descubres 3 casos de uso para tu día a día."
    ],
    steps: [
      "Cuenta: entra a chat.numination.app, regístrate (email/GitHub). Verás 2.000 créditos en la esquina.",
      "Primer prompt: escribe 'Hola, ¿qué puedes hacer por mí?'. Lee la respuesta. No te preocupes por 'hacerlo bien'.",
      "Entiende tokens: esquina superior derecha = créditos. Cada mensaje gasta unos cuantos. 2.000 = muchas conversaciones.",
      "Descubre 3 usos: 1) 'Resumí este texto [pega texto]'. 2) 'Explícame [tema] como si tuviera 15 años'. 3) 'Ayúdame a redactar un email para [situación]'.",
      "Itera: 'Más corto', 'Más formal', 'Dame 3 opciones', 'Corrige esto'. La IA se adapta."
    ],
    tips: [
      "No hay prompts 'mágicos'. Habla natural. Si no te entiende, reformula como lo harías con una persona.",
      "Usa modo incógnito (icono gafas) para pruebas sin que queden en historial.",
      "Cuando te sientas cómodo, prueba el Coder: 'Escribe un script Python que me salude por nombre'."
    ],
    numinationHelp: "Numination te da 2.000 créditos gratis, chat natural, Coder para código, apps nativas. Sin curva de aprendizaje: hablas, la IA responde, iteras. Soporte real si te atascas.",
    faq: [
      { question: "¿Necesito tarjeta de crédito para registrarme?", answer: "No. Registro gratis con email o GitHub. 2.000 créditos instantáneos. Tarjeta solo si compras más créditos después." },
      { question: "¿Puedo romper algo probando?", answer: "No. El chat solo genera texto. El Coder corre en sandbox aislado. Nada afecta tu máquina ni datos reales." },
      { question: "¿Dónde pido ayuda si me quedo atascado?", answer: "Botón 'Ayuda' en la app -> chat de soporte (humano en horario laboral, IA 24/7). Email: soporte@numination.app." }
    ]
  },
];

export function getPageContent(slug: string): SeoPageContent | undefined {
  return seoPages.find((p) => p.slug === slug);
}

export function getPageMetadata(slug: string): Metadata {
  const content = getPageContent(slug);
  if (!content) {
    return { title: "Numination", description: "IA para chatear y programar" };
  }
  return createMetadata(content);
}

export function getPageJsonLd(slug: string): object[] {
  const content = getPageContent(slug);
  if (!content) return [];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  const breadcrumbJsonLd = createBreadcrumbJsonLd(content.slug, content.h1);
  const articleJsonLd = createArticleJsonLd(content);
  return [faqJsonLd, breadcrumbJsonLd, articleJsonLd];
}

export function getAllSlugs(): string[] {
  return seoPages.map((p) => p.slug);
}