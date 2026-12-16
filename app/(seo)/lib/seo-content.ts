import type { Metadata } from "next";
import { urls } from "@/app/shared/lib/urls";

export interface SeoPageContent {
  slug: string;
  title: string;
  description: string;
  h1: string;
  intro: [string, string];
  prerequisites: string[];
  steps: string[];
  examplePrompt: string;
  mistakes: Array<{ title: string; description: string }>;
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
      locale: "es_ES",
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
    prerequisites: [
      "Una cuenta en Numination (registro gratis con email o GitHub)",
      "Navegador moderno (Chrome, Firefox, Safari, Edge)",
      "Opcional: app nativa para Windows, Linux, Android o iOS"
    ],
    steps: [
      "Crea tu cuenta en chat.numination.app y recibe 2.000 créditos de bienvenida al instante.",
      "Abre el chat y pregunta lo que necesites: código, explicaciones, planes, resúmenes o depuración.",
      "Usa el Coder para editar archivos con IA directamente en el navegador, con terminal y vista previa integrados.",
      "Crea un proyecto para dar contexto a la IA: arrastra tu carpeta o vincula un repositorio Git.",
      "Descarga la app nativa para Windows, Linux o Android y lleva tu workspace contigo a cualquier dispositivo."
    ],
    examplePrompt: "Explícame cómo funciona la autenticación JWT en Node.js con un ejemplo completo de login y refresh token.",
    mistakes: [
      {
        title: "No dar contexto a la IA",
        description: "Preguntar sin activar un proyecto ni compartir archivos hace que la IA alucine imports, tipos y rutas. Siempre activa tu proyecto o arrastra los archivos relevantes al chat antes de preguntar."
      },
      {
        title: "Confiar ciegamente en el código generado",
        description: "La IA puede cometer errores de lógica, seguridad o estilo. Ejecuta siempre el código en la terminal del Coder, pasa los tests y revisa el diff antes de aceptar cambios."
      },
      {
        title: "Ignorar el modo incógnito para datos sensibles",
        description: "Si vas a pegar claves, tokens, datos personales o código propietario, usa un hilo incógnito. No se guarda en el historial, no alimenta la memoria del proyecto y desaparece al cerrar."
      }
    ],
    numinationHelp: "Numination te da chat, Coder y contexto de proyecto unificados, con memoria entre sesiones, proyectos sincronizados y apps nativas para que trabajes desde cualquier dispositivo.",
    faq: [
      {
        question: "¿Para qué sirve Numination?",
        answer: "Sirve para chatear con IA, programar con asistencia de IA en el navegador (Coder) y organizar proyectos con contexto para que la IA entienda tu código base."
      },
      {
        question: "¿En qué sistemas operativos funciona?",
        answer: "Funciona en Windows, Linux, Android e iOS. La versión web está disponible en cualquier navegador moderno."
      },
      {
        question: "¿Cuánto cuesta empezar?",
        answer: "Empezar es gratis. Al crear tu cuenta recibes 2.000 créditos para usar la IA sin coste inicial."
      },
      {
        question: "¿Mis datos se usan para entrenar modelos?",
        answer: "No. Tus conversaciones, código, proyectos y archivos no se usan para entrenar modelos de IA. Solo tú y la IA en tu sesión acceden a ellos."
      }
    ]
  },
  {
    slug: "ia-para-programar",
    title: "IA para programar: guía para empezar | Numination",
    description: "Guía para empezar a programar con IA: conceptos básicos, mejores herramientas, flujo de trabajo y ejemplos prácticos. Incluye Coder de Numination gratis.",
    h1: "IA para programar: guía para empezar",
    intro: [
      "Programar con IA no es solo pedir código. Es un flujo: describes el problema, la IA propone una solución, tú la revisas, la adaptas y la integras. Numination te da el Coder para editar ese código con IA en el navegador, sin configurar nada.",
      "Esta guía cubre lo esencial: qué modelos funcionan bien para código, cómo pedir cosas claras, cómo revisar lo que genera la IA y cómo usar el Coder para iterar rápido."
    ],
    prerequisites: [
      "Conocimientos básicos de programación (variables, funciones, bucles)",
      "Cuenta en Numination con 2.000 créditos gratis",
      "Navegador moderno para usar el Coder"
    ],
    steps: [
      "Define el problema en una frase clara: qué entra, qué sale, qué restricciones hay (rendimiento, librerías, estilo).",
      "Pide a la IA una solución paso a paso antes de pedir código: 'Describe el algoritmo para X sin escribir código aún'.",
      "Copia la propuesta al Coder de Numination y pide ajustes allí mismo usando el chat lateral.",
      "Ejecuta el código en la terminal del Coder para validar que funciona y no rompe nada.",
      "Guarda el archivo en tu proyecto para que la IA lo tenga como contexto en futuras consultas."
    ],
    examplePrompt: "Necesito una función en TypeScript que valide un email según RFC 5322, sea performante y no use regex complejas. Devuelve tu razonamiento y luego el código.",
    mistakes: [
      {
        title: "Pedir código sin especificar el contexto",
        description: "No decir el lenguaje, framework, versión de Node, dependencias permitidas o convenciones del proyecto genera código que no encaja. Siempre da el contexto mínimo necesario."
      },
      {
        title: "No pedir explicación antes del código",
        description: "Saltar directo al código impide validar la lógica. Pide primero el algoritmo o razonamiento (Chain-of-Thought) y solo luego la implementación."
      },
      {
        title: "Copiar y pegar sin ejecutar ni testear",
        description: "El código generado puede tener bugs sutiles, imports rotos o casos de borde no cubiertos. Ejecuta en el Coder, corre tests y pide a la IA que los genere si no existen."
      }
    ],
    numinationHelp: "El Coder de Numination te deja editar código con IA en el navegador, con terminal, vista previa y sincronización de proyectos. Empiezas gratis con 2.000 créditos.",
    faq: [
      {
        question: "¿Qué modelo de IA es mejor para programar?",
        answer: "Los modelos especializados en código (como los de la familia Claude o GPT-4) suelen dar mejores resultados. Numination te deja elegir el modelo según la tarea."
      },
      {
        question: "¿Puedo usar IA para programar sin saber programar?",
        answer: "Sí, pero necesitas entender lo que genera la IA para validarlo. Empieza con tareas pequeñas y pide explicaciones de cada parte."
      },
      {
        question: "¿La IA sustituye a un programador?",
        answer: "No. La IA acelera tareas repetitivas y sugiere soluciones, pero la arquitectura, decisiones de diseño y validación final siguen siendo tuyas."
      },
      {
        question: "¿Cómo evito que la IA alucine librerías inexistentes?",
        answer: "Pide que use solo dependencias de tu package.json o librería estándar. Di: 'Solo usa lo que ya está en el proyecto, no inventes imports'."
      }
    ]
  },
  {
    slug: "ia-revisar-codigo",
    title: "Cómo usar IA para revisar código | Code review con IA",
    description: "Aprende a usar IA para hacer code review: detectar bugs, mejorar estilo, sugerir tests y refactorizar. Usa el Coder de Numination para aplicar cambios al instante.",
    h1: "Cómo usar IA para revisar código",
    intro: [
      "La IA puede actuar como revisor de código: lee tus archivos, detecta problemas de lógica, estilo, seguridad o rendimiento y sugiere mejoras concretas. En Numination, abres el archivo en el Coder y pides la revisión en el chat lateral.",
      "No sustituye a un code review humano, pero atrapa errores obvios y ahorra tiempo en la primera pasada, especialmente en proyectos personales o PRs pequeños."
    ],
    prerequisites: [
      "Archivo o carpeta de código para revisar",
      "Cuenta en Numination con acceso al Coder",
      "Conocimiento básico del lenguaje para validar sugerencias"
    ],
    steps: [
      "Abre el archivo en el Coder (arrástralo al chat o úsalo desde tu proyecto activo).",
      "En el chat lateral, escribe: 'Revisa este código: busca bugs, problemas de estilo, seguridad y sugerencias de mejora'.",
      "La IA devuelve una lista de hallazgos con severidad (crítico, mayor, menor) y ubicación exacta.",
      "Pide a la IA que aplique los fixes directamente: muestra un diff, tú aceptas o rechazas cada cambio.",
      "Ejecuta los tests en la terminal para confirmar que nada se rompió tras los cambios."
    ],
    examplePrompt: "Revisa este archivo TypeScript de un middleware de autenticación JWT. Busca: validación de expiración, manejo de errores, inyección de dependencias, y sugiere mejoras de tipado estricto.",
    mistakes: [
      {
        title: "No dar contexto del proyecto",
        description: "Sin saber qué framework, qué convenciones de naming, qué librerías de testing o qué arquitectura sigue el código, la IA sugiere cambios que rompen consistencia. Activa el proyecto en Numination o explica el stack."
      },
      {
        title: "Aceptar todos los diffs sin leer",
        description: "La IA puede proponer refactors que cambian semántica, rompen APIs públicas o introducen dependencias innecesarias. Revisa cada diff: ¿mantiene el comportamiento? ¿Mejora legibilidad? ¿Respeta la arquitectura?"
      },
      {
        title: "No ejecutar tests tras la revisión",
        description: "Incluso fixes de estilo pueden romper lógica si la IA toca condiciones o early returns. Ejecuta la suite completa (npm test, pytest, cargo test) antes de commitear."
      }
    ],
    numinationHelp: "En el Coder de Numination, el chat lateral revisa el archivo abierto y propone diffs que aplicas con un clic. Terminal y tests integrados para validar al instante.",
    faq: [
      {
        question: "¿La IA entiende mi codebase completo?",
        answer: "Si usas proyectos en Numination, la IA indexa la estructura y dependencias. Para revisión puntual, arrastra solo el archivo relevante al chat."
      },
      {
        question: "¿Qué tipo de errores detecta la IA?",
        answer: "Bugs lógicos, off-by-one, null pointers, race conditions, inyección SQL, secretos hardcodeados, código muerto, duplicación, violaciones de SOLID, tipado laxo."
      },
      {
        question: "¿Puedo usar esto en un PR real?",
        answer: "Sí. Copia el diff del PR al chat o abre los archivos cambiados en el Coder. La IA revisa los cambios, no todo el repo."
      },
      {
        question: "¿La IA sugiere tests que falten?",
        answer: "Sí. Pide: '¿Qué tests faltan para cubrir este archivo? Genera los casos de borde'. La IA propone tests parametrizados con mocks."
      }
    ]
  },
  {
    slug: "ia-explicar-error",
    title: "Cómo pedirle a una IA que explique un error de código | Debugging con IA",
    description: "Aprende a pegar errores, traces y logs a la IA para que te explique qué pasó, por qué y cómo arreglarlo. Funciona en el chat de Numination y en el Coder.",
    h1: "Cómo pedirle a una IA que explique un error de código",
    intro: [
      "Los mensajes de error a veces son crípticos. La IA los traduce: te dice qué significa, por qué ocurre en tu código y cómo solucionarlo. En Numination, pegas el error en el chat o en el chat lateral del Coder si el error viene de un archivo abierto.",
      "Cuanto más contexto des (código alrededor, stack trace completo, versión de librerías, sistema operativo), mejor y más precisa será la explicación."
    ],
    prerequisites: [
      "Mensaje de error completo (incluye stack trace si existe)",
      "Fragmento de código donde ocurre el fallo",
      "Versión del lenguaje, framework y dependencias clave"
    ],
    steps: [
      "Copia el mensaje de error completo, incluyendo el stack trace si lo hay. No lo recortes.",
      "Pégalo en el chat de Numination y añade el fragmento de código donde falla (unas 20-30 líneas alrededor).",
      "Si usas el Coder, abre el archivo y usa el chat lateral: 'Explica este error en la línea X'.",
      "La IA te dirá: qué significa el error en lenguaje claro, causa probable en tu código y cómo arreglarlo paso a paso.",
      "Aplica la fix sugerida y vuelve a ejecutar para confirmar que el error desaparece."
    ],
    examplePrompt: "TypeError: Cannot read properties of undefined (reading 'map') at UserList.tsx:23. Aquí el código:\n\nconst UserList = ({ users }) => (\n  <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>\n);\n\nExplica por qué falla y cómo arreglarlo con tipado estricto.",
    mistakes: [
      {
        title: "Pegar solo el mensaje de error sin código",
        description: "Sin el código que falla, la IA solo da causas genéricas. Siempre incluye el fragmento relevante y, si es posible, el archivo completo."
      },
      {
        title: "Omitir versiones de dependencias y entorno",
        description: "Un error en React 18 vs 19, Node 20 vs 22, o TypeScript 5.3 vs 5.5 puede tener causas y fixes distintos. Di: 'Node 20, React 18.2, TS 5.4'."
      },
      {
        title: "No verificar la fix antes de asumir que funciona",
        description: "La IA puede proponer una fix que rompa otra parte o no cubra el caso real. Ejecuta el código, reproduce el escenario original y confirma que no hay regresiones."
      }
    ],
    numinationHelp: "El chat de Numination y el chat lateral del Coder explican errores con tu código como contexto. Pegas el trace, la IA apunta a la línea exacta y propone la fix.",
    faq: [
      {
        question: "¿Funciona con errores de compilación (TypeScript, Rust)?",
        answer: "Sí. Pega el output del compilador y el código afectado. La IA entiende errores de tipos, imports, lifetimes, borrow checker, etc."
      },
      {
        question: "¿Y con errores de runtime en producción?",
        answer: "Sí. Los logs de error + el código relevante son suficiente. La IA reconstruye el flujo y encuentra la causa raíz aunque no tengas el stack trace completo."
      },
      {
        question: "¿La IA puede depurar sin ver mi código?",
        answer: "Puede dar causas genéricas, pero para la fix exacta necesita ver el código donde falla. Arrastra el archivo al chat o abre el proyecto."
      },
      {
        question: "¿Funciona para errores de base de datos (SQL, migraciones)?",
        answer: "Sí. Pega el error de Postgres, MySQL, SQLite o el output de la migración fallida. La IA explica constraints, foreign keys, deadlocks, sintaxis."
      }
    ]
  },
  {
    slug: "ia-para-estudiar",
    title: "IA para estudiar: cómo usarla bien | Técnicas y prompts",
    description: "Estudia con IA: resúmenes, mapas conceptuales, flashcards, explicaciones Feynman, planes de repaso. Prompts probados para retener más en menos tiempo.",
    h1: "IA para estudiar: cómo usarla bien",
    intro: [
      "La IA no estudia por ti, pero acelera cada fase: entiendes conceptos (explicaciones Feynman), organizas conocimiento (mapas, esquemas), practicas recall activo (flashcards, preguntas) y planificas repaso espaciado.",
      "En Numination, usas el chat para todo: pides explicaciones, generas material de estudio y la IA recuerda tu progreso entre sesiones gracias a la memoria persistente."
    ],
    prerequisites: [
      "Tema o temario definido (asignatura, certificación, habilidad)",
      "Cuenta en Numination para guardar historial y progreso",
      "Disposición a hacer el esfuerzo cognitivo (la IA guía, tú aprendes)"
    ],
    steps: [
      "Elige un tema y di: 'Explícame X como si tuviera 15 años (técnica Feynman)'. La IA desglosa sin jerga.",
      "Pide estructura: 'Dame un mapa conceptual de X con 3 niveles de profundidad en formato Mermaid'.",
      "Genera práctica: 'Crea 10 flashcards (pregunta/respuesta) para repasar X. Incluye dificultad media/alta'.",
      "Simula examen: 'Hazme 5 preguntas tipo test sobre X. Corrígeme y explica cada fallo'.",
      "Planifica repaso: 'Dame un calendario de repaso espaciado para X (hoy, 3 días, 1 semana, 1 mes).'"
    ],
    examplePrompt: "Estoy preparando la certificación AWS Solutions Architect Associate. Dame un mapa conceptual de los servicios core (EC2, S3, RDS, VPC, IAM, Lambda, CloudWatch) con sus relaciones, y 15 flashcards de nivel examen.",
    mistakes: [
      {
        title: "Copiar respuestas sin procesarlas",
        description: "Leer la explicación de la IA no es estudiar. El aprendizaje ocurre cuando tú intentas recordar, explicas en voz alta o resuelves sin mirar. Usa la IA para verificar, no para sustituir el esfuerzo."
      },
      {
        title: "No pedir preguntas abiertas ni recall libre",
        description: "Las flashcards de opción múltiple dan falsa confianza. Pide a la IA: 'Hazme 5 preguntas abiertas sobre X. No des opciones, quiero recordar yo'. El recall libre fija más."
      },
      {
        title: "Ignorar el repaso espaciado",
        description: "Estudiar un tema una vez y no volver a él en días/semanas hace que se olvide. Pide a la IA que te genere un calendario de repaso espaciado y síguelo. Numination recuerda tus sesiones anteriores."
      }
    ],
    numinationHelp: "El chat de Numination recuerda tus temas de estudio entre sesiones. Generas flashcards, mapas, planes de repaso y la IA te hace seguimiento. 2.000 créditos gratis al empezar.",
    faq: [
      {
        question: "¿La IA puede crear mapas mentales visuales?",
        answer: "Genera código Mermaid/GraphViz para diagramas, o estructura en Markdown para importar en Obsidian, Notion, Miro. Pide: 'Mapa conceptual de X en Mermaid con 3 niveles'."
      },
      {
        question: "¿Funciona para idiomas (vocabulario, gramática)?",
        answer: "Sí. Pide: 'Flashcards de vocabulario B2 inglés: palabra, IPA, ejemplo, traducción'. La IA genera paquetes temáticos y simula conversación."
      },
      {
        question: "¿Puedo subir mis apuntes (PDF, imágenes) para que la IA los use?",
        answer: "Sí. Arrastra PDFs, capturas o texto al chat. La IA extrae contenido y genera resúmenes, flashcards, mapas sobre tu material propio."
      },
      {
        question: "¿La IA me hace un plan de estudio para una certificación?",
        answer: "Sí. Da el temario oficial, horas/semana y fecha objetivo. La IA genera plan semanal con hitos, repaso espaciado y exporta a Notion/Calendar/ICS."
      }
    ]
  },
  {
    slug: "numination-proyectos",
    title: "Cómo organizar un proyecto con contexto para la IA | Numination",
    description: "Aprende a estructurar proyectos con archivos, notas y conversaciones para que la IA entienda el contexto completo. Guía práctica con ejemplos.",
    h1: "Cómo organizar un proyecto con contexto para la IA",
    intro: [
      "Un proyecto bien organizado permite que la IA entienda tu trabajo sin que tengas que explicarlo cada vez. En Numination, un proyecto agrupa archivos, notas y conversaciones relacionadas para que la IA tenga el contexto completo cuando le pidas ayuda.",
      "Esta guía te muestra cómo estructurar tu proyecto desde el principio: qué carpetas crear, cómo nombrar archivos, dónde guardar notas y cómo vincular conversaciones para que todo quede conectado."
    ],
    prerequisites: [
      "Cuenta en Numitation con acceso a proyectos",
      "Una idea clara del objetivo del proyecto (app, script, investigación, etc.)",
      "Archivos o notas existentes que quieras incorporar (opcional)"
    ],
    steps: [
      "Crea el proyecto en Numination y dale un nombre descriptivo que identifique su propósito.",
      "Define una estructura de carpetas lógica: código, documentación, recursos, pruebas. Usa nombres en minúsculas con guiones.",
      "Sube o crea los archivos base en sus carpetas correspondientes. Arrastra carpetas enteras desde tu equipo si ya tienes código.",
      "Añade notas del proyecto: objetivos, decisiones técnicas, dependencias, referencias. Usa el editor de notas integrado.",
      "Inicia conversaciones dentro del proyecto para que queden vinculadas automáticamente. La IA usará todo el contexto al responder.",
      "Revisa y ajusta la estructura cada semana: mueve archivos, actualiza notas, archiva lo obsoleto."
    ],
    examplePrompt: "Tengo un proyecto React con esta estructura: src/components, src/hooks, src/utils, src/pages. Quiero añadir autenticación con JWT. Genera los archivos necesarios y explica dónde va cada uno.",
    mistakes: [
      {
        title: "Mezclar todo en una sola carpeta",
        description: "Guardar código, docs, imágenes y notas sin orden hace que la IA no distinga qué es relevante. Separa por tipo y propósito desde el primer día."
      },
      {
        title: "No actualizar las notas del proyecto",
        description: "Las decisiones técnicas cambian. Si no actualizas las notas, la IA trabajará con información obsoleta y propondrá soluciones que ya no aplican."
      },
      {
        title: "Crear proyectos demasiado grandes",
        description: "Un proyecto con cientos de archivos no relacionados confunde a la IA. Divide en subproyectos si abordas áreas distintas (frontend, backend, infraestructura)."
      }
    ],
    numinationHelp: "Los proyectos de Numination agrupan archivos, notas y conversaciones para que la IA tenga contexto completo. Chat, Coder y memoria comparten la misma información del proyecto.",
    faq: [
      {
        question: "¿Cuántos proyectos puedo tener?",
        answer: "No hay límite. Puedes crear tantos proyectos como necesites y alternar entre ellos desde la barra lateral."
      },
      {
        question: "¿Puedo mover archivos entre proyectos?",
        answer: "Sí. Arrastra archivos de un proyecto a otro o duplica carpetas. El historial de conversaciones se mantiene en el proyecto original."
      },
      {
        question: "¿La IA ve todos los archivos del proyecto a la vez?",
        answer: "La IA accede a los archivos relevantes según la conversación. Para proyectos grandes, menciona qué archivos o carpetas son importantes en ese momento."
      },
      {
        question: "¿Se pueden compartir proyectos con otras personas?",
        answer: "Actualmente los proyectos son personales. Para colaborar, comparte los archivos exportados o usa control de versiones externo."
      }
    ]
  },
  {
    slug: "numination-memoria",
    title: "Cómo la IA recuerda tus conversaciones | Memoria en Numination",
    description: "Entiende cómo funciona la memoria de la IA en Numination: qué guarda, cómo la usa para responder mejor y qué control tienes sobre tus datos.",
    h1: "Cómo la IA recuerda tus conversaciones",
    intro: [
      "La memoria en Numination permite que la IA use el historial de tus conversaciones para dar respuestas más precisas y coherentes. No es una base de datos externa: es el contexto que la IA recibe al procesar cada mensaje nuevo.",
      "Esta página explica qué se guarda, cómo influye en las respuestas y qué opciones tienes para gestionar tu privacidad sin perder la utilidad del contexto."
    ],
    prerequisites: [
      "Cuenta en Numination con conversaciones previas",
      "Entender la diferencia entre memoria de proyecto e historial de chat",
      "Saber qué son los chats incógnito (para comparar)"
    ],
    steps: [
      "Cada conversación en un hilo normal se guarda automáticamente. La IA la usa como contexto en mensajes siguientes del mismo hilo.",
      "Si activas un proyecto, la IA también recibe como contexto los archivos, notas y conversaciones vinculadas a ese proyecto.",
      "La memoria persiste entre sesiones: cierras la app, vuelves días después y la IA recuerda de qué hablabais.",
      "Puedes borrar hilos individuales desde el menú del hilo. Al borrar, ese contexto deja de estar disponible para la IA.",
      "Usa chats incógnito para conversaciones que no quieres que queden en memoria ni en historial.",
      "Revisa periódicamente tus hilos y borra los que ya no necesites para mantener el contexto limpio y relevante."
    ],
    examplePrompt: "Llevo tres semanas trabajando en la API de pagos. ¿Me recuerdas qué endpoints definimos la semana pasada y qué validaciones faltaban?",
    mistakes: [
      {
        title: "Asumir que la IA recuerda todo perfectamente",
        description: "La memoria tiene límites de contexto. Conversaciones muy largas o proyectos con muchos archivos pueden hacer que la IA pierda detalles antiguos. Resume lo clave si notas que olvida cosas."
      },
      {
        title: "Mezclar temas distintos en un mismo hilo",
        description: "Si en un hilo hablas de React, luego de base de datos y luego de Docker, la IA recibe todo como contexto aunque solo preguntes por uno. Usa hilos separados por tema."
      },
      {
        title: "No usar proyectos para trabajo recurrente",
        description: "Si trabajas en el mismo código base cada día sin activar el proyecto, la IA no tiene el contexto de archivos y notas. Activa el proyecto al empezar cada sesión."
      }
    ],
    numinationHelp: "La memoria de Numination une historial de chat y contexto de proyecto. Tú decides qué se guarda (hilos normales) y qué no (incógnito). Chat y Coder comparten la misma memoria.",
    faq: [
      {
        question: "¿Se borra la memoria automáticamente?",
        answer: "No. Los hilos y proyectos persisten hasta que tú los borras. No hay caducidad automática."
      },
      {
        question: "¿Puedo exportar mi historial?",
        answer: "Sí. Desde ajustes puedes exportar tus conversaciones en formato JSON para tener una copia local."
      },
      {
        question: "¿La memoria de un proyecto afecta a otros proyectos?",
        answer: "No. Cada proyecto tiene su contexto aislado. La IA solo usa la información del proyecto activo."
      },
      {
        question: "¿Qué pasa si borro un hilo por error?",
        answer: "No hay papelera. Una vez borrado, el hilo y su contexto se eliminan definitivamente. Usa incógnito si no estás seguro de querer guardar la conversación."
      }
    ]
  },
  {
    slug: "numination-creditos",
    title: "Cómo funcionan los créditos en Numination | Sistema de uso",
    description: "Entiende el sistema de créditos: 2.000 gratis al registrarte, consumo al usar la IA, recargas opcionales. Sin suscripciones obligatorias.",
    h1: "Cómo funcionan los créditos en Numination",
    intro: [
      "Los créditos son la unidad que mide el uso de la IA en Numination. Al crear tu cuenta recibes 2.000 créditos de bienvenida para empezar gratis. Cada vez que envías un mensaje a la IA, se consumen créditos según la longitud de la conversación y el modelo usado.",
      "No hay suscripciones obligatorias ni pagos recurrentes. Recargas créditos solo cuando los necesitas y el saldo no caduca. Esta página explica cómo se calcula el consumo y cómo gestionar tu saldo."
    ],
    prerequisites: [
      "Cuenta en Numination (para ver tu saldo real)",
      "Entender que el consumo depende de la longitud de tus mensajes y respuestas",
      "Saber qué modelos están disponibles (algunos consumen más que otros)"
    ],
    steps: [
      "Regístrate en Numination y verás 2.000 créditos en tu saldo inicial, visible en la esquina superior derecha.",
      "Cada mensaje que envíes a la IA consume créditos: tu pregunta + el contexto enviado + la respuesta generada.",
      "Los modelos más potentes consumen más créditos por token. Elige el modelo según la tarea: rápido para consultas simples, potente para código complejo.",
      "Antes de enviar, la interfaz muestra una estimación del consumo. Puedes cancelar si te parece alto.",
      "Cuando el saldo baje, recarga desde la misma pantalla. No hay suscripción: pagas solo lo que usas.",
      "Revisa tu historial de consumo en ajustes para ver en qué se fueron los créditos y ajustar tu uso."
    ],
    examplePrompt: "Tengo 500 créditos restantes. Quiero refactorizar este archivo de 300 líneas. ¿Me alcanzará con el modelo rápido o necesito recargar?",
    mistakes: [
      {
        title: "Enviar mensajes muy largos sin necesidad",
        description: "Cada token cuenta. Pegar archivos enteros o repetir contexto innecesario gasta créditos rápido. Comparte solo lo relevante o usa proyectos para dar contexto persistente."
      },
      {
        title: "Usar siempre el modelo más potente",
        description: "El modelo más capaz cuesta más por token. Para tareas simples (resumir, formatear, explicar), el modelo rápido da buenos resultados y ahorra créditos."
      },
      {
        title: "No vigilar el saldo antes de tareas grandes",
        description: "Empezar una refactorización larga o generar tests masivos sin verificar créditos puede dejar la tarea a medias. Mira el saldo y la estimación antes de enviar."
      }
    ],
    numinationHelp: "El sistema de créditos de Numination es pay-per-use: 2.000 gratis al inicio, sin suscripción, recargas cuando quieras. Chat y Coder usan el mismo saldo.",
    faq: [
      {
        question: "¿Cuántos créditos gasta un mensaje típico?",
        answer: "Varía según longitud y modelo. Una pregunta corta con modelo rápido puede costar pocas decenas de créditos. Tareas de código con contexto grande y modelo potente cuestan más."
      },
      {
        question: "¿Los créditos caducan?",
        answer: "No. Los créditos de bienvenida y los recargados no tienen fecha de expiración. Tu saldo permanece hasta que lo uses."
      },
      {
        question: "¿Hay planes mensuales o suscripciones?",
        answer: "No. Es un sistema de recargas bajo demanda. Compras créditos cuando los necesitas, sin compromiso mensual ni renovación automática."
      },
      {
        question: "¿Puedo ver en qué se gastaron mis créditos?",
        answer: "Sí. En Ajustes > Créditos tienes un historial detallado con fecha, modelo usado, tokens y créditos consumidos por cada interacción."
      }
    ]
  },
  {
    slug: "numination-incognito",
    title: "Cómo usar un chat que no se guarda | Modo incógnito en Numination",
    description: "Los chats incógnito no se guardan en el historial ni alimentan la memoria del proyecto. Úsalos para consultas privadas o puntuales. Gratis e ilimitados.",
    h1: "Cómo usar un chat que no se guarda",
    intro: [
      "El modo incógnito crea hilos efímeros: no aparecen en la lista de hilos, no se guardan en el historial, no dan contexto a la IA para conversaciones futuras y desaparecen al cerrar la pestaña o la app. Sirven para consultas con datos sensibles, pruebas rápidas o cuando no quieres que nada quede registrado.",
      "Funcionan igual que un chat normal: mismo modelo, mismos créditos, misma IA. La diferencia es solo la persistencia. Puedes abrir cuantos hilos incógnito quieras, sin límite."
    ],
    prerequisites: [
      "Cuenta en Numination",
      "Saber cuándo necesitas privacidad (claves, datos personales, código propietario)",
      "Entender que no podrás recuperar la conversación después"
    ],
    steps: [
      "En la lista de hilos (barra lateral), haz clic en el botón '+' y elige 'Nuevo hilo incógnito'.",
      "Verás un indicador visual (icono de gafas/máscara) y el fondo del chat cambia ligeramente para recordarte que es incógnito.",
      "Chatea con normalidad. La IA responde, consume créditos, pero no guarda nada en el historial ni en la memoria del proyecto.",
      "Cierra la pestaña o cambia de hilo: el hilo incógnito desaparece sin dejar rastro en la lista ni en la memoria.",
      "Si necesitas guardar algo de esa conversación, cópialo manualmente antes de cerrar.",
      "Puedes tener varios hilos incógnito abiertos a la vez en pestañas distintas del navegador."
    ],
    examplePrompt: "Analiza esta clave API y dime si tiene formato válido: sk_live_abc123... (no guardes esta conversación)",
    mistakes: [
      {
        title: "Usar incógnito para trabajo que necesitas continuar",
        description: "Si vas a necesitar el contexto mañana, no uses incógnito. Al cerrar se pierde todo. Usa un hilo normal y fíjalo si es importante."
      },
      {
        title: "Creer que incógnito es gratis en créditos",
        description: "El modo incógnito consume créditos igual que un chat normal (la IA procesa la petición). Solo no guarda el resultado. Vigila tu saldo igual."
      },
      {
        title: "Pegar secretos en incógnito pensando que es 100% seguro",
        description: "Incógnito evita persistencia local, pero la petición viaja a los servidores de inferencia. Para máxima seguridad, no pegues claves reales en ningún chat; usa variables de entorno."
      }
    ],
    numinationHelp: "El modo incógnito de Numination da un chat efímero: misma IA, mismos créditos, cero persistencia. Ideal para privacidad, pruebas y consultas puntuales sin rastro.",
    faq: [
      {
        question: "¿El modo incógnito consume créditos?",
        answer: "Sí. La IA procesa la petición igual, así que descuenta créditos por tokens de entrada y salida. Solo no guarda el resultado en el historial."
      },
      {
        question: "¿Puedo recuperar un hilo incógnito cerrado por error?",
        answer: "No. Por diseño no hay forma de recuperar un hilo incógnito cerrado. Si crees que lo necesitarás, usa un hilo normal y fíjalo."
      },
      {
        question: "¿La IA en incógnito tiene acceso a mis proyectos?",
        answer: "No. El hilo incógnito no tiene proyecto activo. La IA solo ve lo que escribas en ese hilo, sin contexto de archivos ni notas."
      },
      {
        question: "¿Hay límite de hilos incógnito simultáneos?",
        answer: "No. Puedes abrir tantos como quieras en pestañas distintas. Cada uno es independiente y efímero."
      }
    ]
  },
  {
    slug: "numination-descargar",
    title: "Descargar Numination para Windows, Linux, Android o iOS",
    description: "Apps nativas para Windows, Linux (AppImage, .deb, .rpm), Android e iOS. Sincronización total con tu cuenta web. Descarga gratis.",
    h1: "Descargar Numination para Windows, Linux, Android o iOS",
    intro: [
      "Numination tiene apps nativas para que trabajes sin navegador: Windows, Linux, Android e iOS. Las apps comparten la misma cuenta, créditos, proyectos, historial y hilos que la versión web. Abres un proyecto en el escritorio, sigues en el móvil, retomas en Linux.",
      "La descarga es gratuita. En Windows y Linux se autoactualizan. En Android está en Google Play y como APK directo. iOS llegará próximamente en la App Store."
    ],
    prerequisites: [
      "Cuenta en Numination (la misma para web y apps)",
      "Conexión a internet para la descarga inicial y sincronización",
      "Permisos de instalación según tu sistema operativo"
    ],
    steps: [
      "Ve a numination.app/downloads o abre el menú de la app web y haz clic en 'Descargar app'.",
      "Elige tu plataforma: Windows (.exe), Linux (.AppImage, .deb o .rpm), Android (Google Play o APK), iOS (próximamente en la App Store).",
      "Descarga e instala. En Linux, da permisos de ejecución al .AppImage (chmod +x) o usa tu gestor de paquetes para .deb/.rpm.",
      "Abre la app, entra con tu cuenta (email/GitHub) o regístrate si es la primera vez.",
      "Verás tus proyectos, hilos, créditos y ajustes sincronizados al instante. Empieza a trabajar.",
      "Activa las notificaciones si quieres avisos cuando la IA termine tareas largas (opcional)."
    ],
    examplePrompt: "Acabo de instalar Numination en Linux vía AppImage. ¿Cómo verifico que la sincronización con mi cuenta web funciona?",
    mistakes: [
      {
        title: "Descargar de fuentes no oficiales",
        description: "Solo descarga desde numination.app/downloads, Google Play o la App Store. Evita sitios de terceros que puedan distribuir versiones modificadas."
      },
      {
        title: "No dar permisos de ejecución en Linux",
        description: "El .AppImage necesita permisos de ejecución (chmod +x Numination.AppImage). Sin ellos, no se abrirá al hacer doble clic."
      },
      {
        title: "Esperar funcionalidad offline completa",
        description: "Las apps nativas permiten ver proyectos, archivos e historial sin conexión. Pero el chat y el Coder requieren internet para llamar a la IA. Planifica tus sesiones offline sabiendo esto."
      }
    ],
    numinationHelp: "Las apps nativas de Numination (Windows, Linux, Android, iOS) sincronizan todo con la web: proyectos, chat, Coder, créditos, memoria. Descarga gratis, entra con tu cuenta y sigue donde lo dejaste.",
    faq: [
      {
        question: "¿La app iOS ya está disponible?",
        answer: "Está en desarrollo. Llegará próximamente a la App Store. Mientras, usa la web en Safari (añade a pantalla de inicio para experiencia tipo app)."
      },
      {
        question: "¿Qué formatos hay para Linux?",
        answer: "Tres: .AppImage (portable, funciona en cualquier distro), .deb (Debian, Ubuntu, derivados) y .rpm (Fedora, openSUSE, RHEL). Elige el que prefieras."
      },
      {
        question: "¿Diferencias entre app nativa y web?",
        answer: "La app nativa tiene notificaciones push, mejor integración del sistema de archivos, atajos globales y funciona offline para ver proyectos e historial. El chat y Coder son iguales."
      },
      {
        question: "¿Puedo usar la app sin conexión a internet?",
        answer: "Puedes ver proyectos, archivos e historial offline. El chat y el Coder requieren conexión para llamar a la IA."
      }
    ]
  },
  {
    slug: "ia-pruebas-unitarias",
    title: "Cómo usar IA para escribir pruebas unitarias | Testing con IA",
    description: "Aprende a generar tests unitarios con IA: casos de borde, mocks, coverage. Pide tests en el chat o Coder y ejecútalos al instante.",
    h1: "Cómo usar IA para escribir pruebas unitarias",
    intro: [
      "Escribir tests unitarios es repetitivo y la IA lo acelera: le das la función a testear y ella genera casos felices, bordes, errores y mocks. En Numination, abres el archivo en el Coder, pides tests en el chat lateral y los ejecutas en la terminal integrada sin salir.",
      "Los tests generados son un borrador: revisa que cubran tus reglas de negocio, ajusta los mocks y completa los casos que la IA no anticipa. La IA ayuda, pero la responsabilidad de la calidad es tuya."
    ],
    prerequisites: [
      "Código a testear (función, clase o módulo)",
      "Framework de testing instalado (Jest, Vitest, Pytest, etc.)",
      "Cuenta en Numination con acceso al Coder"
    ],
    steps: [
      "Abre el archivo a testear en el Coder (arrástralo al chat o úsalo desde tu proyecto activo).",
      "En el chat lateral, escribe: 'Genera tests unitarios para la función X. Usa Jest/Vitest/Pytest. Incluye casos de borde y mocks'.",
      "La IA crea el archivo de test (o lo añade al existente) con describe, it/expect, mocks y setup necesario.",
      "Ejecuta los tests en la terminal del Coder (npm test, pytest, etc.) para ver si pasan.",
      "Si fallan, pega el error al chat y pide a la IA que los arregle basándose en el output.",
      "Añade tests manuales para lógica de negocio específica que solo tú conoces."
    ],
    examplePrompt: "Genera tests para esta función TypeScript:\n\nexport function calculateDiscount(price: number, tier: 'basic' | 'premium' | 'vip'): number {\n  const discounts = { basic: 0.05, premium: 0.15, vip: 0.25 };\n  if (price < 0) throw new Error('Price cannot be negative');\n  return price * (1 - discounts[tier]);\n}\n\nUsa Vitest. Cubre: precio negativo, cada tier, edge case price=0.",
    mistakes: [
      {
        title: "Confiar ciegamente en los tests generados",
        description: "La IA no conoce tus reglas de negocio implícitas. Sus tests cubren la firma de la función, no la intención. Revisa cada aserción y añade tests para casos que solo tú sabes que importan."
      },
      {
        title: "No proporcionar el framework y convenciones",
        description: "Sin decir qué framework (Jest, Vitest, Pytest), naming convention (test vs spec), o estructura de carpetas, la IA genera código que no encaja. Especifica: 'Vitest, archivo .test.ts, AAA pattern'."
      },
      {
        title: "No ejecutar los tests tras generarlos",
        description: "Tests que no se ejecutan no valen nada. Siempre corre la suite tras la generación. Si fallan, itera con la IA pegando el error hasta que pasen."
      }
    ],
    numinationHelp: "El Coder de Numination integra terminal y chat lateral: pides tests, la IA los escribe, los ejecutas al instante y iteras sin cambiar de herramienta.",
    faq: [
      {
        question: "¿Qué frameworks de testing soporta la IA?",
        answer: "Jest, Vitest, Mocha, Pytest, unittest, Go test, Rust test, JUnit, etc. Dile cuál usas y la IA se adapta a su sintaxis y APIs."
      },
      {
        question: "¿La IA mockea dependencias correctamente?",
        answer: "Sí, si le das la interfaz o el módulo a mockear. Para librerías externas, a veces hay que ajustar el mock manualmente porque la IA no ve la implementación real."
      },
      {
        question: "¿Puedo pedir tests de integración o E2E?",
        answer: "Sí. Describe el flujo (API, BD, UI) y la IA genera el test con las herramientas adecuadas (Supertest, Playwright, Cypress, etc.)."
      },
      {
        question: "¿La IA mejora coverage automáticamente?",
        answer: "Pide: 'Analiza coverage actual y genera tests para líneas no cubiertas'. La IA lee el reporte y propone tests faltantes."
      }
    ]
  },
  {
    slug: "ia-depurar-codigo",
    title: "Cómo depurar código paso a paso con IA | Debugging asistido",
    description: "Depura con IA: breakpoints lógicos, inspección de estado, hipótesis de fallo. Usa el chat lateral del Coder mientras ejecutas código.",
    h1: "Cómo depurar código paso a paso con IA",
    intro: [
      "Depurar con IA no es magia: es un compañero que razona en voz alta. Le dices qué esperas, qué ves, y la IA sugiere dónde mirar, qué imprimir, qué hipótesis probar. En Numination, usas el chat lateral del Coder mientras corres el código en la terminal.",
      "El flujo: reproduces el bug, describes el comportamiento esperado vs real, la IA propone checks y vas acotando la causa hasta aislar la línea exacta."
    ],
    prerequisites: [
      "Código que falla (puedes reproducir el error)",
      "Mensaje de error, logs o comportamiento inesperado",
      "Acceso al Coder de Numination para terminal y chat lateral"
    ],
    steps: [
      "Reproduce el bug y anota: entrada, salida esperada, salida real.",
      "En el Coder, abre el archivo sospechoso y usa el chat lateral: 'Estoy depurando X. Espero Y, obtengo Z. ¿Por dónde empiezo?'.",
      "La IA sugiere: logs intermedios, breakpoints, valores a inspeccionar, hipótesis de causa raíz.",
      "Añade los logs sugeridos, vuelve a ejecutar, comparte el output con la IA.",
      "Itera: la IA acota la zona, pides más logs o inspeccionas variables, hasta aislar la línea exacta.",
      "Pide la fix, aplícala y valida que el bug desaparece sin romper nada más."
    ],
    examplePrompt: "Este código Python falla silenciosamente:\n\ndef process_items(items):\n    result = []\n    for item in items:\n        if item.active:\n            result.append(item.transform())\n    return result\n\nprocess_items([Item(active=True), Item(active=False)]) devuelve lista vacía. ¿Por qué? Añade logs para depurar.",
    mistakes: [
      {
        title: "No reproducir el bug antes de pedir ayuda",
        description: "Si no puedes reproducirlo, la IA adivina. Primero aísla el caso mínimo que falla: entrada exacta, output real, output esperado. Sin eso, pierdes tiempo en hipótesis inútiles."
      },
      {
        title: "Pegar solo el error sin contexto de código",
        description: "Un stack trace sin el código alrededor no sirve. La IA necesita ver la función que falla, sus llamadas y los tipos de datos. Arrastra el archivo al chat o abre el proyecto."
      },
      {
        title: "Aplicar la primera fix que sugiere la IA sin validar",
        description: "La IA propone hipótesis, no verdades. Cada fix candidata debe probarse: ejecuta, verifica que el bug desaparece y que no hay regresiones. Itera hasta confirmar."
      }
    ],
    numinationHelp: "El Coder de Numination une editor, terminal y chat lateral con IA. Depuras sin cambiar de ventana: código, logs y razonamiento de la IA en el mismo sitio.",
    faq: [
      {
        question: "¿La IA puede usar un debugger real (breakpoints, watch)?",
        answer: "No directamente. La IA razona sobre el código y los logs que le pasas. Tú pones breakpoints en el editor si tu entorno lo permite; la IA interpreta lo que ves."
      },
      {
        question: "¿Funciona para bugs de UI (React, Vue)?",
        answer: "Sí. Describe el renderizado esperado vs real, pasa el componente y props. La IA sugiere ciclos de vida, estado, props drilling, keys duplicadas, etc."
      },
      {
        question: "¿Y para memory leaks o rendimiento?",
        answer: "Sí. Pasa perfiles (heap snapshots, flamegraphs) y código sospechoso. La IA identifica retenciones, bucles costosos, allocations excesivas."
      },
      {
        question: "¿La IA entiende código asíncrono (promesas, async/await)?",
        answer: "Sí. Pide: 'Revisa este código async: hay race conditions? Manejo de errores correcto?'. La IA detecta promise leaks, try/catch faltantes, concurrencia no controlada."
      }
    ]
  },
  {
    slug: "ia-refactorizar-codigo",
    title: "Cómo refactorizar código con IA | Mejora continua",
    description: "Refactoriza con IA: extrae funciones, elimina duplicación, aplica patrones, moderniza sintaxis. El Coder muestra diffs y aplicas con un clic.",
    h1: "Cómo refactorizar código con IA",
    intro: [
      "Refactorizar es cambiar estructura sin cambiar comportamiento. La IA lo hace bien: ve el código, entiende la intención y propone limpieza. En Numination, abres el archivo en el Coder, pides la refactorización en el chat lateral y ves el diff antes de aceptar.",
      "Siempre ejecuta los tests después de cada refactor para asegurar que nada se rompió. La IA acelera la mecánica, tú validas la semántica."
    ],
    prerequisites: [
      "Código a refactorizar (archivo, carpeta o módulo)",
      "Tests que cubran la funcionalidad (para validar)",
      "Proyecto activo en Numination para contexto completo (opcional pero recomendado)"
    ],
    steps: [
      "Abre el archivo o carpeta en el Coder (mejor con proyecto activo para contexto).",
      "Pide: 'Refactoriza esto: extrae funciones puras, elimina duplicación, usa early returns, simplifica condicionales, aplica patrón Strategy si encaja'.",
      "La IA muestra un diff por archivo. Revisa cada cambio: ¿mantiene el comportamiento? ¿Mejora legibilidad?",
      "Acepta los diffs que tengan sentido. Rechaza o pide ajustes en los demás (ej: 'No cambies la API pública').",
      "Ejecuta la suite de tests en la terminal. Si falla, pide a la IA que revierta o arregle basándose en el error.",
      "Commit con mensaje descriptivo: 'refactor: extrae validateUser en UserService, elimina duplicación en auth'."
    ],
    examplePrompt: "Refactoriza este código JavaScript eliminando duplicación y usando early returns:\n\nfunction processOrder(order) {\n  if (!order) return null;\n  if (!order.items) return null;\n  if (order.items.length === 0) return null;\n  let total = 0;\n  for (const item of order.items) {\n    if (item.price > 0) {\n      total += item.price * item.quantity;\n    }\n  }\n  if (total === 0) return null;\n  return { orderId: order.id, total };\n}",
    mistakes: [
      {
        title: "Refactorizar sin tests que cubran la funcionalidad",
        description: "Sin tests, no sabes si la refactorización rompió algo. Si no hay tests, escríbelos primero (la IA te ayuda) o haz refactors mínimos y valida manualmente cada paso."
      },
      {
        title: "Aceptar diffs masivos sin leer",
        description: "La IA puede cambiar nombres públicos, mover lógica entre módulos o alterar semántica sutil. Revisa cada diff: ¿la API pública es igual? ¿Los efectos secundarios se mantienen?"
      },
      {
        title: "No ejecutar tests tras cada refactor aceptado",
        description: "Incluso un cambio de naming puede romper imports en otros archivos. Corre tests tras cada accept. Si fallan, la IA arregla el diff basándose en el error del test."
      }
    ],
    numinationHelp: "El Coder de Numination muestra diffs lado a lado para cada refactor. Aplicas, ejecutas tests y confirmas en segundos. Proyecto sincronizado para contexto completo.",
    faq: [
      {
        question: "¿La IA rompe tests al refactorizar?",
        answer: "A veces. Por eso ejecutas tests tras cada diff. Si fallan, la IA los arregla basándose en el error. Con tests buenos, el riesgo es bajo."
      },
      {
        question: "¿Puedo refactorizar toda una carpeta?",
        answer: "Sí, con proyecto activo. Pide 'Refactoriza todos los archivos en src/utils'. La IA itera archivo a archivo mostrando diffs por cada uno."
      },
      {
        question: "¿Qué patrones conoce la IA?",
        answer: "Factory, Strategy, Observer, Repository, Builder, Decorator, Command, y patrones funcionales (pipes, composition, lenses). Pide el que necesites."
      },
      {
        question: "¿Puedo pedir refactor a TypeScript estricto?",
        answer: "Sí. 'Migra este JS a TS con strict: true, añade tipos explícitos, elimina any'. La IA añade interfaces, type guards, discriminated unions, etc."
      }
    ]
  },
  {
    slug: "ia-aprender-python",
    title: "Cómo aprender Python con IA | Guía práctica",
    description: "Aprende Python con IA: sintaxis, tipos, librería estándar, proyectos guiados. El Coder de Numination te deja practicar en el navegador sin instalar nada.",
    h1: "Cómo aprender Python con IA",
    intro: [
      "Python es ideal para aprender con IA: sintaxis legible, ecosistema enorme, retroalimentación rápida. En Numination, usas el Coder para escribir y ejecutar Python en el navegador, y el chat te explica conceptos, corrige ejercicios y sugiere proyectos.",
      "No necesitas instalar Python ni configurar entornos. Escribes, ejecutas, ves errores y la IA te explica todo sin salir del navegador. Ideal para empezar hoy mismo."
    ],
    prerequisites: [
      "Cuenta en Numination (2.000 créditos gratis)",
      "Navegador moderno para el Coder",
      "Ganas de escribir código y leer errores"
    ],
    steps: [
      "Abre el Coder en Numination y crea un archivo .py.",
      "Pide al chat: 'Enséñame los básicos de Python: variables, bucles, funciones, clases, type hints'. La IA da ejemplos y tú los copias al Coder.",
      "Ejecuta los ejemplos en la terminal (python archivo.py). Modifica valores, rompe cosas, ve qué pasa. La IA explica cada error.",
      "Pide ejercicios progresivos: 'Dame 3 ejercicios para practicar listas y diccionarios. Corrige mis soluciones'.",
      "Haz un mini-proyecto guiado: 'Guíame para hacer un CLI que gestione tareas (argparse, JSON, funciones puras)'.",
      "Explora la librería estándar con la IA: '¿Qué hace pathlib? Dame 5 ejemplos útiles'."
    ],
    examplePrompt: "Quiero aprender comprensión de listas en Python. Dame:\n1. Explicación breve con analogía\n2. 5 ejemplos de simple a complejo\n3. 2 ejercicios para que yo resuelva\n4. Corrige mis respuestas cuando las pegue",
    mistakes: [
      {
        title: "Solo leer explicaciones sin escribir código",
        description: "Python se aprende tecleando. Copia los ejemplos, cámbialos, rómpelos, arregla. La IA corrige tus intentos, pero el esfuerzo de escribir es lo que fija el conocimiento."
      },
      {
        title: "Ignorar type hints desde el principio",
        description: "Python moderno usa type hints (def f(x: int) -> str:). La IA te los pone si se lo pides. Aprenderlos ya ahorra horas de depuración después y mejora la ayuda de la IA."
      },
      {
        title: "Saltar la librería estándar",
        description: "Muchos reinventan ruedas (pathlib, itertools, collections, dataclasses, json, csv). Pide a la IA: 'Enséñame pathlib para rutas' y usa lo que ya viene con Python."
      }
    ],
    numinationHelp: "El Coder de Numination corre Python en la terminal integrada. Escribes, ejecutas, ves errores y la IA te explica todo sin salir del navegador. 2.000 créditos gratis al empezar.",
    faq: [
      {
        question: "¿Necesito instalar Python localmente?",
        answer: "No. El Coder incluye Python en la terminal. Para proyectos mayores, luego querrás tu entorno local (venv, pip), pero para aprender sobra el navegador."
      },
      {
        question: "¿La IA corrige mis ejercicios?",
        answer: "Sí. Pega tu código y pide: 'Revisa mi solución, corrige errores y sugiere mejoras'. La IA actúa como tutor: explica qué está mal y por qué."
      },
      {
        question: "¿Puedo aprender librerías específicas (pandas, requests, fastapi)?",
        answer: "Sí. Dile qué librería y tu nivel. La IA te da una ruta: conceptos clave, ejemplos mínimos, mini-proyecto integrador. Para data science, pide pandas + matplotlib paso a paso."
      },
      {
        question: "¿Funciona para Python asíncrono (asyncio, aiohttp)?",
        answer: "Sí. Pide: 'Explícame async/await en Python con ejemplos de aiohttp'. La IA muestra event loop, tasks, gather, semáforos y patrones de concurrencia."
      }
    ]
  },
  {
    slug: "ia-aprender-javascript",
    title: "Cómo aprender JavaScript con IA | De cero a prod",
    description: "Aprende JavaScript moderno con IA: ES6+, async/await, módulos, DOM, Node.js. Practica en el Coder con vista previa web y terminal.",
    h1: "Cómo aprender JavaScript con IA",
    intro: [
      "JavaScript está en todas partes: navegador, servidor, móvil, escritorio. Aprenderlo con IA acelera la curva: la IA te muestra ES6+ moderno, te explica el event loop, promesas, módulos y te hace practicar en el Coder con vista previa web real.",
      "En Numination, el Coder recarga en caliente: cambias el JS y ves el resultado en la preview al instante. Terminal Node.js y consola del navegador disponibles para depurar."
    ],
    prerequisites: [
      "Cuenta en Numination (2.000 créditos gratis)",
      "Navegador moderno para el Coder (vista previa web + terminal)",
      "Conceptos básicos de programación (variables, bucles, funciones) - opcional"
    ],
    steps: [
      "Crea un archivo .js o .html + .js en el Coder.",
      "Pide: 'Enséñame JS moderno: const/let, arrow functions, destructuring, modules, async/await, Promise.all, map/filter/reduce'.",
      "Escribe y ejecuta en la terminal (node archivo.js) o abre la vista previa web para código de navegador.",
      "Pide ejercicios: 'Dame 5 retos de manipulación de arrays/objetos con métodos funcionales. Corrige mis soluciones'.",
      "Haz un proyecto guiado: 'Guíame para hacer una SPA simple con fetch, router casero, localStorage y componentes'.",
      "Profundiza: 'Explícame el event loop, micro/macro tasks, por qué async no es paralelo, y cómo evitar callback hell'."
    ],
    examplePrompt: "Quiero aprender fetch y manejo de errores en JS moderno. Dame:\n1. Ejemplo GET con async/await, try/catch, response.ok\n2. Ejemplo POST con JSON, headers, validación de respuesta\n3. Wrapper reutilizable fetchJson(url, options)\n4. 2 ejercicios para practicar",
    mistakes: [
      {
        title: "Confundir Node.js y navegador",
        description: "Node (CommonJS/ESM, fs, process, require) y navegador (DOM, fetch, APIs web, import) son entornos distintos. La IA te enseña la diferencia si se lo pides: '¿Qué código corre dónde?'."
      },
      {
        title: "No aprender el event loop",
        description: "JS es single-threaded con event loop. Entender microtask vs macrotask, por qué Promise.resolve().then() corre antes que setTimeout, evita bugs de orden de ejecución. Pide a la IA que lo explique con diagramas."
      },
      {
        title: "Saltarse TypeScript",
        description: "JS dinámico permite errores que TScatcha en compile-time. Pide a la IA: 'Enséñame TS básico: tipos, interfaces, generics, utility types'. Aprender TS junto a JS ahorra horas de depuración en producción."
      }
    ],
    numinationHelp: "El Coder de Numination tiene vista previa web + terminal Node. Escribes JS, ves el resultado en el navegador, la IA te corrige y explica. Todo en el navegador, sin instalar nada.",
    faq: [
      {
        question: "¿La IA me enseña frameworks (React, Vue, Svelte)?",
        answer: "Sí. Pero aprende JS vainilla primero. La IA te da la base y luego te guía en el framework que elijas: 'Ahora React: componentes, hooks, estado, efectos'."
      },
      {
        question: "¿Puedo practicar APIs reales (fetch, WebSockets)?",
        answer: "Sí. El Coder corre en el navegador: fetch, WebSockets, Service Workers, IndexedDB funcionan en la preview. Para Node.js APIs, usa la terminal."
      },
      {
        question: "¿La IA me ayuda con bundlers (Vite, Webpack)?",
        answer: "Te explica la configuración básica y te da un starter. Para configuraciones complejas, mejor copiar un template probado (create-vite, next.js) y preguntar dudas puntuales."
      },
      {
        question: "¿Funciona para JavaScript del lado servidor (Node.js, Express, Fastify)?",
        answer: "Sí. Pide: 'Enséñame Express: routing, middleware, validación, error handling'. La IA genera código servidor que ejecutas en la terminal del Coder."
      }
    ]
  },
  {
    slug: "ia-crear-api",
    title: "Cómo crear una API paso a paso con IA | Backend con IA",
    description: "Crea una API REST/GraphQL con IA: diseño, endpoints, validación, auth, tests, deploy. Usa el Coder de Numination para escribir, probar y documentar.",
    h1: "Cómo crear una API paso a paso con IA",
    intro: [
      "Crear una API con IA es iterativo: defines el contrato (OpenAPI/GraphQL schema), la IA genera el esqueleto, tú ajustas lógica de negocio, añades auth, validación, tests. En Numination, el Coder te da editor, terminal y chat lateral para iterar rápido.",
      "Empieza por el diseño: qué recursos, qué operaciones, qué códigos de estado, qué errores. La IA genera código, pero la arquitectura y decisiones de dominio son tuyas."
    ],
    prerequisites: [
      "Conocimientos básicos de HTTP, REST, JSON",
      "Framework backend elegido (Express, Fastify, FastAPI, etc.)",
      "Cuenta en Numination con acceso al Coder"
    ],
    steps: [
      "Define el spec: 'Diseña una API REST para gestionar tareas: CRUD, paginación, filtros, auth JWT'. La IA devuelve rutas, modelos, esquemas.",
      "La IA genera: rutas, controladores, esquemas de validación (Zod/Joi), middleware de auth, configuración de base de datos.",
      "Abre los archivos en el Coder. Ajusta la lógica de negocio en cada endpoint según tus reglas.",
      "Pide tests de integración: 'Genera tests para cada endpoint con Supertest/Jest'. Ejecuta en la terminal del Coder.",
      "Pide documentación OpenAPI: 'Genera spec OpenAPI 3.1 YAML desde el código'. La IA crea el archivo spec.",
      "Despliega: 'Dame Dockerfile y docker-compose para esta API'. La IA genera configs de producción."
    ],
    examplePrompt: "Diseña una API REST para un sistema de tareas (todos):\n- CRUD completo con paginación y filtros (estado, prioridad)\n- Auth JWT con access/refresh tokens\n- Validación Zod en entrada\n- OpenAPI spec al final\n\nFramework: Fastify + TypeScript + Prisma + PostgreSQL",
    mistakes: [
      {
        title: "No definir el contrato antes de generar código",
        description: "Si pides 'haz una API' sin spec, la IA inventa endpoints y modelos. Define primero: recursos, operaciones, códigos de estado, errores, auth. La IA genera desde el contrato."
      },
      {
        title: "No validar la lógica de negocio generada",
        description: "La IA genera estructura, pero no conoce tus reglas de negocio (ej: 'un usuario no puede borrar tarea de otro'). Revisa cada endpoint y añade checks de autorización/validación."
      },
      {
        title: "Saltarse tests y docs",
        description: "API sin tests ni spec OpenAPI es deuda técnica. Pide a la IA que genere tests y spec en el mismo flujo. Ejecuta tests antes de considerar la API lista."
      }
    ],
    numinationHelp: "El Coder de Numination integra editor, terminal y chat lateral. Escribes la API, la pruebas con curl/Postman desde la terminal, la IA genera tests y docs OpenAPI. Proyecto sincronizado.",
    faq: [
      {
        question: "¿Qué frameworks soporta la IA para APIs?",
        answer: "Express, Fastify, Hono, NestJS, FastAPI, Flask, Go Gin, Axum, Spring Boot, .NET Minimal APIs. Dile cuál usas y la IA adapta el código."
      },
      {
        question: "¿La IA genera autenticación completa (JWT, refresh, roles)?",
        answer: "Sí. Pide: 'Auth JWT con access/refresh tokens, roles admin/user, middleware de permisos'. La IA genera todo el flujo: login, register, refresh, protected routes."
      },
      {
        question: "¿Puedo generar cliente TypeScript desde el OpenAPI?",
        answer: "Sí. Pide a la IA: 'Genera cliente TypeScript con fetch tipado desde este OpenAPI spec'. Usa openapi-typescript-codegen o similar."
      },
      {
        question: "¿La IA hace GraphQL también?",
        answer: "Sí. 'Diseña schema GraphQL para tareas: Query, Mutation, Subscription. Genera resolvers con Apollo Server'. La IA entrega schema + resolvers tipados."
      }
    ]
  },
  {
    slug: "ia-documentar-codigo",
    title: "Cómo documentar código con IA | Docs vivas",
    description: "Documenta con IA: JSDoc/TSDoc, README, ADR, changelogs, diagramas Mermaid. La IA lee tu código y genera documentación que se mantiene sincronizada.",
    h1: "Cómo documentar código con IA",
    intro: [
      "La documentación buena explica el 'porqué', no el 'qué' (el código ya lo dice). La IA lee tu código base y genera: docstrings (JSDoc/TSDoc), README del proyecto, Architecture Decision Records, diagramas de arquitectura (Mermaid) y changelogs desde git.",
      "En Numination, activas un proyecto y pides a la IA que documente carpetas o archivos completos. La IA entiende el contexto y produce docs consistentes."
    ],
    prerequisites: [
      "Proyecto con código existente en Numination",
      "Saber qué tipos de doc necesitas (API, arquitectura, onboarding, etc.)",
      "Cuenta en Numination con proyecto activo"
    ],
    steps: [
      "Activa tu proyecto en Numination para dar contexto completo a la IA.",
      "Pide: 'Genera JSDoc para todas las funciones exportadas en src/services'. La IA recorre los archivos y propone docstrings con params, returns, throws, ejemplos.",
      "Pide README: 'Genera README del proyecto: qué hace, cómo instalar, cómo correr, arquitectura, scripts, variables de entorno'.",
      "Pide diagrama: 'Dibuja diagrama de arquitectura en Mermaid: capas, dependencias, flujos de datos'. La IA genera código Mermaid renderizable.",
      "Pide ADR: 'Documenta la decisión de usar Prisma vs TypeORM en ADR'. La IA crea archivo en docs/adr con contexto, decisión, consecuencias.",
      "Configura actualización: 'Cuando cambie código en src/, actualiza JSDoc afectado'. La IA puede integrarse en tu flujo de PR."
    ],
    examplePrompt: "Genera JSDoc completo para esta función TypeScript:\n\nexport async function createUser(data: CreateUserDTO): Promise<User> {\n  const existing = await prisma.user.findUnique({ where: { email: data.email } });\n  if (existing) throw new ConflictError('Email already registered');\n  const hashed = await hashPassword(data.password);\n  return prisma.user.create({ data: { ...data, password: hashed } });\n}\n\nIncluye: @param, @returns, @throws, @example",
    mistakes: [
      {
        title: "Generar docs sin contexto de proyecto",
        description: "Si la IA no ve imports, tipos, arquitectura, produce docs genéricos. Activa el proyecto en Numination o pega archivos clave para que la IA entienda el contexto real."
      },
      {
        title: "No actualizar docs al cambiar código",
        description: "Docs desactualizados son peores que no tener docs. Integra en tu flujo: al hacer PR, pide a la IA 'Actualiza JSDoc de archivos modificados en este PR'. Automatiza con git hooks si puedes."
      },
      {
        title: "Documentar lo obvio, ignorar lo importante",
        description: "No pidas docs para getters/setters triviales. Pide: 'Documenta solo funciones públicas con lógica de negocio, decisiones de arquitectura, edge cases, efectos secundarios'."
      }
    ],
    numinationHelp: "Los proyectos de Numination dan a la IA el codebase completo. Pides docs de cualquier parte y la IA genera JSDoc, README, ADR, Mermaid y changelogs sincronizados con tu código.",
    faq: [
      {
        question: "¿La IA entiende mi arquitectura para dibujar diagramas?",
        answer: "Sí, con proyecto activo. Lee imports, estructura de carpetas, configs (package.json, docker-compose) y genera Mermaid preciso de capas, dependencias, flujos."
      },
      {
        question: "¿Puedo generar docs de API (OpenAPI/Swagger) desde el código?",
        answer: "Sí. Si usas decoradores (NestJS, Fastify) o comentarios estructurados, la IA extrae y genera el spec OpenAPI completo."
      },
      {
        question: "¿La IA mantiene docs al día automáticamente?",
        answer: "No automático, pero pides 'Actualiza docs de X tras mi cambio' y la IA lo hace en segundos. Integra en tu flujo de PR o CI/CD."
      },
      {
        question: "¿Funciona para documentar bases de datos (esquemas, migraciones)?",
        answer: "Sí. Pega schema.prisma o migraciones SQL: 'Genera diccionario de datos Markdown: tabla, columna, tipo, descripción, relaciones'."
      }
    ]
  },
  {
    slug: "ide-con-ia",
    title: "¿Qué es un IDE con IA? | Diferencias vs editor clásico",
    description: "IDE con IA: editor + chat + contexto de proyecto + terminal + vista previa. Compara Cursor, Copilot, Numination Coder. Qué buscar según tu flujo.",
    h1: "¿Qué es un IDE con IA?",
    intro: [
      "Un IDE con IA no es solo autocompletado. Une editor, chat con contexto de codebase, terminal, vista previa y gestión de proyectos. La IA edita archivos, explica código, escribe tests y depura contigo.",
      "Numination Coder es un IDE con IA en el navegador: cero config, sincronizado en la nube, funciona en Windows, Linux, Android, iOS. Mismo entorno en todos tus dispositivos."
    ],
    prerequisites: [
      "Experiencia básica con editores de código (VS Code, IntelliJ, etc.)",
      "Saber qué buscas: autocompletado inline vs chat con contexto vs agente completo",
      "Cuenta en Numination para probar el Coder gratis"
    ],
    steps: [
      "Identifica tu necesidad: autocompletado inline (Copilot) vs chat con contexto completo (Cursor, Numination).",
      "Prueba el Coder de Numination: abre chat.numination.app/coder, crea un archivo, usa el chat lateral.",
      "Compara: ¿la IA ve todo tu proyecto o solo el archivo abierto? ¿Hay terminal? ¿Vista previa web?",
      "Evalúa sincronización: ¿tus hilos, proyectos y créditos viajan entre dispositivos?",
      "Elige el que se integre a tu flujo sin fricción: web, escritorio, móvil, o todo a la vez."
    ],
    examplePrompt: "Tengo un proyecto React+TypeScript+Vite. Quiero un IDE con IA que:\n1. Vea todo el proyecto (imports, tipos, config)\n2. Tenga terminal y vista previa web\n3. Sincronice entre portátil y móvil\n4. No use mi código para entrenar\n\n¿Cumple Numination Coder? ¿Qué diferencias hay con Cursor y Copilot?",
    mistakes: [
      {
        title: "Confundir autocompletado con IDE con IA",
        description: "Copilot = inline suggestions. IDE con IA = chat que ve tu proyecto, terminal, preview, gestiona archivos. Son categorías distintas. Define qué necesitas antes de comparar."
      },
      {
        title: "Ignorar el contexto de proyecto",
        description: "Sin indexado de codebase, la IA alucina imports, tipos y rutas. Para codebases reales, el contexto de proyecto (indexado) es obligatorio. Verifica que el IDE lo tenga."
      },
      {
        title: "Elegir solo por precio o marca",
        description: "El mejor IDE es el que se adapta a TU flujo. Prueba 30 min con tu código real: abre un archivo, pide refactor, test, explicación. Compara la experiencia real, no la landing page."
      }
    ],
    numinationHelp: "Numination Coder = editor + chat lateral con contexto de proyecto + terminal + vista previa web + sincronización multiplataforma. Gratis para empezar con 2.000 créditos.",
    faq: [
      {
        question: "Diferencia entre Numination Coder y Cursor?",
        answer: "Cursor es app de escritorio (fork de VS Code). Numination Coder corre en el navegador y apps nativas, sincroniza en la nube, incluye chat general + Coder + proyectos en una cuenta."
      },
      {
        question: "Y vs GitHub Copilot?",
        answer: "Copilot es autocompletado inline en tu IDE. Numination Coder es un IDE completo con chat lateral que ve tu proyecto entero, terminal y preview."
      },
      {
        question: "¿Puedo usar mi propio modelo (local, Ollama)?",
        answer: "Actualmente Numination usa modelos en la nube. Soporte para modelos locales está en roadmap."
      },
      {
        question: "¿Funciona offline?",
        answer: "Puedes ver archivos e historial offline. Para IA, terminal y preview necesitas conexión."
      }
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
    prerequisites: [
      "Navegador moderno (Chrome, Firefox, Safari, Edge)",
      "Cuenta en Numination (2.000 créditos gratis al registrarte)",
      "Conexión a internet para IA, terminal y preview"
    ],
    steps: [
      "Entra a chat.numination.app/coder (o desde el chat, 'Abrir en Coder').",
      "Crea un archivo nuevo (Ctrl+N) o abre uno de tu proyecto activo.",
      "Escribe código. Usa el chat lateral (Ctrl+K) para: 'Añade tipos', 'Refactoriza', 'Escribe tests', 'Explica esto'.",
      "Ejecuta en la terminal integrada: npm run dev, python main.py, cargo run, etc.",
      "Abre la vista previa web para ver tu frontend con hot reload.",
      "Guarda (Ctrl+S): se sincroniza al instante con tu cuenta y apps nativas."
    ],
    examplePrompt: 'En el chat lateral del Coder, escribe:\n\n"Crea un componente React TypeScript \'Button\' con:\n- Props: variant (primary/secondary/ghost), size (sm/md/lg), children, onClick\n- Tailwind CSS\n- ForwardRef para ref externo\n- Tests con Vitest + Testing Library"\n\nLa IA genera el archivo, tú lo ajustas, guardas y sincronizas.',
    mistakes: [
      {
        title: "Esperar experiencia idéntica a VS Code local",
        description: "El navegador tiene límites: no hay extensiones VS Code, APIs de sistema limitadas, rendimiento distinto para proyectos gigantes. El Coder brilla en: cero config, sincronización, IA integrada, movilidad."
      },
      {
        title: "No usar atajos de teclado",
        description: "El Coder tiene atajos potentes: Ctrl+K (chat lateral), Ctrl+P (buscar archivo), Ctrl+\` (terminal), Ctrl+S (guardar+sync). Apréndelos: marcan la diferencia entre 'usable' y 'rápido'."
      },
      {
        title: "Ignorar la vista previa web",
        description: "Para frontend, la preview con hot reload es clave. Abre la preview, codea, ve cambios al instante. La IA ve el código y sugiere fixes visuales. No la trates como solo editor."
      }
    ],
    numinationHelp: "Numination Coder = editor web completo con IA, terminal, preview, proyectos sincronizados. Funciona en Chrome, Firefox, Safari, Edge. Apps nativas para Windows, Linux, Android.",
    faq: [
      {
        question: "¿Funciona offline?",
        answer: "Puedes ver archivos e historial offline. Para IA, terminal y preview necesitas conexión."
      },
      {
        question: "¿Soporta extensiones de VS Code?",
        answer: "No. Es un editor propio optimizado para IA. Incluye lo esencial: IntelliSnippets, formateo, lint, git, terminal, preview."
      },
      {
        question: "¿Puedo hacer git commit/push desde el Coder?",
        answer: "Sí. La terminal tiene git. Haces commit, push, pull desde la terminal integrada."
      },
      {
        question: "¿Qué lenguajes soporta?",
        answer: "Todos los habituales: JavaScript, TypeScript, Python, Rust, Go, HTML, CSS, JSON, Markdown, SQL, etc. El resaltado y la IA funcionan en todos."
      }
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
    prerequisites: [
      "Idea clara del proyecto: tipo (API, CLI, frontend, fullstack), stack, alcance",
      "Cuenta en Numination con acceso a proyectos y Coder",
      "Conocimientos básicos de arquitectura de software (capas, módulos, dependencias)"
    ],
    steps: [
      "Define: lenguaje, framework, tipo de app (API, CLI, frontend, fullstack).",
      "Pide a la IA: 'Genera estructura de carpetas para un proyecto X con arquitectura hexagonal / clean / feature-based'.",
      "La IA crea: src/{domain,application,infrastructure,interfaces}, configs (tsconfig, eslint, prettier, docker), README, .gitignore.",
      "Abre el proyecto en el Coder. Ajusta nombres, añade módulos, refina boundaries.",
      "Pide a la IA que genere un ADR (Architecture Decision Record) documentando las decisiones clave.",
      "Itera: añade features, refactoriza, la IA mantiene la estructura coherente."
    ],
    examplePrompt: "Genera estructura inicial para una API REST en Node.js + TypeScript + Fastify + Prisma:\n- Arquitectura: Clean Architecture (domain, application, infrastructure, interfaces)\n- Configs: tsconfig strict, ESLint flat, Prettier, Husky, lint-staged\n- Docker: multi-stage para prod, dev con hot reload\n- Scripts: dev, build, test, lint, db:migrate, db:seed\n- README con arquitectura y cómo empezar",
    mistakes: [
      {
        title: "Dejar que la IA decida la arquitectura sin revisar",
        description: "La IA propone patrones estándar, pero tu proyecto puede necesitar adaptaciones. Revisa la estructura: ¿encaja tu dominio? ¿Los boundaries son claros? Ajusta antes de generar código."
      },
      {
        title: "Mezclar todo en src/ sin modularizar",
        description: "Un src/ plano con 100 archivos no escala. Pide a la IA: 'Organiza por features/módulos, no por tipo técnico'. Una carpeta por feature evita el 'src/utils' cajón de sastre."
      },
      {
        title: "No configurar path aliases y tooling",
        description: "Sin path aliases (@/domain, @/app), los imports se vuelven relativos infinitos (../../../). Pide a la IA que configure tsconfig paths, ESLint, Prettier, Husky desde el inicio."
      }
    ],
    numinationHelp: "Los proyectos de Numination indexan tu estructura para que la IA proponga organización coherente. El Coder implementa la arquitectura archivo a archivo con diffs. Sincronizado en todos tus dispositivos.",
    faq: [
      {
        question: "¿Qué arquitecturas conoce la IA?",
        answer: "Clean, Hexagonal, Onion, Feature-based, Modular Monolith, Microkernel, Plugin-based. Pide la que encaje en tu caso."
      },
      {
        question: "¿La IA genera configs (ESLint, Prettier, TypeScript, Docker)?",
        answer: "Sí. Pide: 'Configs para proyecto React+TS+Vite con ESLint flat, Prettier, Husky, Docker multi-stage'. La IA genera todo."
      },
      {
        question: "¿Puedo migrar un proyecto existente a nueva estructura?",
        answer: "Sí. Activa el proyecto, pide plan de migración paso a paso. La IA mueve archivos, actualiza imports y tests en el Coder."
      },
      {
        question: "¿Funciona con monorepos (Turborepo, Nx)?",
        answer: "Sí. Activas la raíz del monorepo. La IA entiende workspaces, dependencias cruzadas y package.json de cada paquete."
      }
    ]
  },
  {
    slug: "ia-arbol-archivos",
    title: "Cómo trabajar con archivos de un proyecto usando IA | Explorador y edición",
    description: "Gestiona archivos con IA: crear, mover, renombrar, buscar, refactorizar imports. El Coder de Numination muestra el árbol y la IA opera sobre él.",
    h1: "Cómo trabajar con archivos de un proyecto usando IA",
    intro: [
      "El explorador de archivos del Coder te deja navegar, crear, borrar, mover. La IA va más allá: 'Renombra esta variable en todo el proyecto', 'Mueve este componente a shared/ui', 'Elimina código muerto en src/legacy'. La IA planea, muestra diffs, tú aceptas.",
      "Con proyecto activo, la IA ve el árbol completo y entiende dependencias entre archivos. No es solo un editor: es un asistente que opera sobre la estructura completa."
    ],
    prerequisites: [
      "Proyecto activo en Numination con archivos para gestionar",
      "Conocer la estructura básica de tu proyecto (carpetas, convenciones)",
      "Cuenta en Numination con acceso al Coder"
    ],
    steps: [
      "Activa tu proyecto en Numination. El árbol lateral muestra toda la estructura.",
      "Para cambios masivos, usa el chat lateral: 'Renombra UserService a AccountService en todo el proyecto'.",
      "La IA busca referencias, muestra diffs por archivo. Revisa y acepta.",
      "Para crear estructura: 'Crea feature/new-module con component, hook, types, test, index'.",
      "La IA crea carpetas y archivos base. Tú rellenas la lógica.",
      "Para limpieza: 'Analiza imports no usados en src/ y propón eliminaciones seguras'."
    ],
    examplePrompt: "Renombra la función calculateTotal a computeTotal en todo el proyecto TypeScript. Busca en src/, actualiza imports, tests y documentación. Muestra diffs por archivo antes de aplicar.",
    mistakes: [
      {
        title: "Ejecutar cambios masivos sin revisar diffs",
        description: "La IA puede renombrar en archivos generados, tests snapshot, o comentarios donde no debe. Revisa cada diff: ¿es código propio? ¿rompe algo? Acepta selectivamente."
      },
      {
        title: "No dar contexto de convenciones del proyecto",
        description: "Sin saber naming (camelCase vs PascalCase), estructura de barrel exports, o patrones de testing, la IA aplica estándares genéricos que rompen consistencia. Explica tus convenciones."
      },
      {
        title: "Ignorar archivos generados o de build",
        description: "La IA puede tocar dist/, build/, .generated/, node_modules/. Exclúyelos: 'Solo toca src/, ignora dist/ y node_modules/'."
      }
    ],
    numinationHelp: "El Coder de Numination une explorador de archivos, IA con contexto de proyecto y diffs por archivo. Operas sobre el árbol completo: renombrar, mover, crear, borrar, refactorizar imports.",
    faq: [
      {
        question: "¿La IA actualiza imports al mover archivos?",
        answer: "Sí. Con proyecto activo, la IA rastrea referencias y actualiza imports en todos los archivos afectados. Muestra diff de cada cambio."
      },
      {
        question: "¿Puedo hacer search/replace con regex + IA?",
        answer: "Sí. Combina búsqueda del editor con prompt: 'Reemplaza todos los console.log por logger.debug en src/'. La IA valida cada match."
      },
      {
        question: "¿Funciona con monorepos (Turborepo, Nx)?",
        answer: "Sí. Activas la raíz del monorepo. La IA entiende workspaces, dependencias cruzadas y package.json de cada paquete."
      },
      {
        question: "¿La IA puede borrar código muerto automáticamente?",
        answer: "Propone eliminaciones tras análisis de imports no usados. Tú revisas y aceptas. No borra sin confirmación."
      }
    ]
  },
  {
    slug: "ia-vista-previa-web",
    title: "Cómo ver una web mientras programas con IA | Preview en vivo",
    description: "Vista previa web en el Coder de Numination: hot reload, responsive, consola, network. Desarrollas frontend y ves cambios al instante sin salir del editor.",
    h1: "Cómo ver una web mientras programas con IA",
    intro: [
      "El Coder de Numination incluye vista previa web integrada: abres la preview, ves tu app (React, Vue, Svelte, HTML/JS vanilla) con hot reload. Cambias código en el editor, la preview recarga al guardar. La IA ve el código y sugiere cambios visuales.",
      "No necesitas configurar Vite, Webpack ni servidor de desarrollo. El Coder lo maneja. Escribes, guardas, ves el resultado. La IA colabora en tiempo real."
    ],
    prerequisites: [
      "Proyecto frontend en el Coder (React, Vue, Svelte, HTML/JS, etc.)",
      "Cuenta en Numination con acceso al Coder",
      "Navegador moderno para la preview (iframe)"
    ],
    steps: [
      "Crea un proyecto frontend en el Coder (o abre uno existente).",
      "Haz clic en 'Abrir preview' (icono de globo/ventana) en la barra superior.",
      "La preview carga tu app en un iframe con hot reload (Vite dev server interno).",
      "Edita componentes en el editor. Guarda (Ctrl+S). La preview actualiza solo lo que cambió.",
      "Usa el chat lateral: 'En la preview no se ve el botón. Revisa el CSS del componente X'.",
      "Testea responsive: la preview tiene selector de dispositivo (móvil, tablet, desktop)."
    ],
    examplePrompt: "En el chat lateral del Coder:\n'Mi componente Card no se ve centrado en móvil. Aquí el código:\n\n<div class=\"card\">\n  <h3>Título</h3>\n  <p>Contenido</p>\n</div>\n\n.card { display: flex; flex-direction: column; }\n\nDame el CSS corregido para centrar en móvil y desktop.'",
    mistakes: [
      {
        title: "No probar en móvil real",
        description: "El selector de dispositivo emula viewport, pero no touch, scroll ni rendimiento real. Para validar UX móvil, abre la URL del dev server en tu móvil (misma red) o usa la app nativa Android."
      },
      {
        title: "Esperar que la IA 'vea' la preview visualmente",
        description: "La IA no renderiza ni hace OCR de la preview. Ve el código (HTML, CSS, JS/TSX) y razona sobre el renderizado. Describe qué ves vs qué esperas: 'El botón está a la izquierda, debería estar centrado'."
      },
      {
        title: "Olvidar que la preview es un iframe",
        description: "Cookies, localStorage, permisos (cámara, micrófono) pueden comportarse distinto en iframe. Para flujos de auth o pagos, prueba en pestaña real del dev server."
      }
    ],
    numinationHelp: "El Coder de Numination integra vista previa web con hot reload, consola y network. Ves tu frontend mientras la IA edita contigo. Cero config, sincronizado en la nube.",
    faq: [
      {
        question: "¿Funciona con cualquier framework frontend?",
        answer: "React, Vue, Svelte, Solid, Astro, Next.js (App Router), Remix, HTML/JS vanilla. El Coder detecta package.json y levanta el dev server adecuado."
      },
      {
        question: "¿Puedo ver la preview en móvil real?",
        answer: "La preview es un iframe en el navegador. Para probar en móvil real, usa la app nativa Android o abre la URL del dev server en el móvil (misma red)."
      },
      {
        question: "¿La IA ve lo que hay en la preview?",
        answer: "No visualmente. La IA ve el código (HTML, CSS, JS/TSX) y razona sobre el renderizado. Para bugs visuales, describe qué ves vs qué esperas."
      },
      {
        question: "¿Funciona para SSR/Next.js App Router?",
        answer: "Sí. La preview corre el servidor de dev de Next.js. La IA entiende Server Components, Server Actions, layout.tsx, page.tsx, etc."
      }
    ]
  },
  {
    slug: "ia-resumenes",
    title: "Cómo usar IA para hacer resúmenes | Síntesis efectiva",
    description: "Resumen con IA: textos largos, papers, videos, reuniones. Técnicas: resumen ejecutivo, bullets clave, mapa conceptual, acción items. Controla longitud y foco.",
    h1: "Cómo usar IA para hacer resúmenes",
    intro: [
      "Resumir bien no es acortar: es extraer señal, descartar ruido y estructurar para acción. La IA lo hace en segundos: le das el texto (pegado, archivo, URL) y pides el formato que necesitas: ejecutivo, bullets, acción items, mapa conceptual.",
      "En Numination, arrastras PDFs, pegas texto largo o das una URL (si es accesible) y la IA resume con el foco que indiques. Tú verificas los puntos clave contra la fuente original."
    ],
    prerequisites: [
      "Texto, PDF, documento o URL a resumir",
      "Definir objetivo: ejecutivo, estudio, acción, comparativa",
      "Cuenta en Numination para subir archivos y guardar historial"
    ],
    steps: [
      "Proporciona la fuente: pega texto, arrastra PDF, comparte URL pública.",
      "Define el objetivo: 'Resumen ejecutivo para directivos (3 bullets)', 'Puntos clave para estudio (10 bullets)', 'Action items y decisiones (lista numerada)'.",
      "Especifica longitud: 'Máximo 150 palabras', 'Una página A4', '3 tweets'.",
      "Pide estructura: 'Incluye: problema, solución, métricas, riesgos, próximos pasos'.",
      "Revisa y pide ajustes: 'Quita jerga técnica', 'Enfoca en implicaciones de negocio', 'Más detalle en riesgos'.",
      "Verifica puntos críticos contra la fuente original antes de usar el resumen."
    ],
    examplePrompt: "Resume este paper de 30 páginas sobre transformers en visión por computadora:\n- Formato: ejecutivo (5 bullets) + puntos clave (10 bullets)\n- Foco: arquitectura novedosa, métricas SOTA, limitaciones declaradas\n- Longitud: máx 300 palabras total\n- Incluye: tabla comparativa con ViT, Swin, ConvNeXt si aparece en el paper",
    mistakes: [
      {
        title: "Confiar ciegamente en cifras y nombres propios",
        description: "La IA alucina números, fechas y nombres en resúmenes. Verifica cada cifra crítica (porcentajes, métricas, autores, años) contra el original antes de compartir."
      },
      {
        title: "No definir el foco y audiencia",
        description: "Un resumen para CTO (métricas, ROI) difiere de uno para devs (arquitectura, trade-offs). Sin foco, la IA da resumen genérico que no sirve a nadie. Di para quién y qué decisión apoya."
      },
      {
        title: "Resumir documentos muy largos de una vez",
        description: "PDFs de 100+ páginas exceden ventana de contexto. Divide: 'Resume capítulo 1', 'Resume capítulo 2', luego 'Une resúmenes en uno coherente'. O usa IA con ventana grande."
      }
    ],
    numinationHelp: "El chat de Numination acepta PDFs, texto largo y URLs. Resume con el formato y foco que pidas. Historial persistente para volver a resúmenes anteriores.",
    faq: [
      {
        question: "¿La IA alucina en resúmenes?",
        answer: "Menos que en generación libre, pero verifica datos críticos (cifras, nombres, fechas) contra la fuente original."
      },
      {
        question: "¿Límite de longitud del texto de entrada?",
        answer: "Depende del modelo y créditos. Textos muy grandes se trocean. Para libros, resume por capítulos."
      },
      {
        question: "¿Puedo resumir videos de YouTube?",
        answer: "Si tienes la transcripción (YouTube -> ... -> Mostrar transcripción), pégala. La IA resume igual que texto."
      },
      {
        question: "¿Puedo comparar dos documentos (diff semántico)?",
        answer: "Sí. Sube ambos: 'Compara v1 y v2 del contrato. ¿Qué cláusulas cambiaron? ¿Impacto?' La IA hace diff semántico."
      }
    ]
  },
  {
    slug: "ia-preparar-examen",
    title: "Cómo preparar un examen con IA | Simulación y repaso",
    description: "Prepara exámenes con IA: genera preguntas tipo test, casos prácticos, rúbricas, simulacros temporizados. Corrige y explica fallos. Ideal para oposiciones, certificaciones, universidad.",
    h1: "Cómo preparar un examen con IA",
    intro: [
      "La IA simula examinador: genera preguntas al estilo real (test, desarrollo, casos), te cronometra, corrige con rúbrica y explica cada fallo. Tú defines el temario, formato y nivel. En Numination, el chat recuerda tus simulacros y progreso.",
      "Funciona para: oposiciones, certificaciones cloud (AWS, Azure, GCP), Kubernetes (CKA/CKAD), universidad, idiomas, carné de conducir. La IA no garantiza aprobar: tú estudias, ella acelera el repaso."
    ],
    prerequisites: [
      "Temario oficial o lista de temas del examen",
      "Formato conocido: test, desarrollo, casos prácticos, oral",
      "Cuenta en Numination para guardar simulacros y progreso"
    ],
    steps: [
      "Da el temario: lista de temas, peso de cada uno, formato del examen (test, caso práctico, oral).",
      "Pide: 'Genera 20 preguntas tipo test estilo [examen objetivo] sobre [tema]. Incluye explicación de cada opción'.",
      "Haz el simulacro: responde sin mirar respuestas. La IA cronometra si se lo pides.",
      "Pide corrección: 'Corrige mi simulacro. Dame nota, fallos por tema y plan de refuerzo'.",
      "Itera: refuerza temas débiles y repite simulacro hasta nota objetivo.",
      "Simula condiciones reales: tiempo límite, sin apuntes, mismo dispositivo."
    ],
    examplePrompt: "Preparando AWS Solutions Architect Associate:\n- Temario: 4 dominios (diseño seguro, resiliente, alto rendimiento, optimizado costes)\n- Genera 15 preguntas tipo test estilo examen real\n- Incluye explicación de por qué cada opción es correcta/incorrecta\n- Al final, dame rúbrica de autoevaluación por dominio",
    mistakes: [
      {
        title: "Usar IA como sustituto de estudiar",
        description: "Hacer simulacros sin haber repasado el temario da falsa confianza. La IA genera preguntas, pero el aprendizaje ocurre cuando tú lees, entiendes y memorizas. Estudia primero, simula después."
      },
      {
        title: "No verificar que la IA conoce el examen objetivo",
        description: "Para exámenes niche, la IA puede inventar formato o temario obsoleto. Verifica: '¿Conoces el temario oficial de [examen] versión 2024?'. Si no, pégale el temario oficial."
      },
      {
        title: "Ignorar la explicación de fallos",
        description: "Lo valioso no es la nota, sino entender por qué fallaste. Pide: 'Explícame por qué la opción B es incorrecta y cuál es el concepto clave'. Repite ese concepto hasta dominarlo."
      }
    ],
    numinationHelp: "El chat de Numination genera simulacros, corrige con rúbrica, explica fallos y planifica refuerzo. Historial de intentos para ver tu curva de mejora. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA conoce el temario oficial de mi oposición/certificación?",
        answer: "Para exámenes públicos conocidos (AWS, Kubernetes, oposiciones comunes), sí. Para temarios privados, pégalo y la IA se adapta."
      },
      {
        question: "¿Puedo practicar orales?",
        answer: "Sí. Pide: 'Simula oral para [tema]. Hazme preguntas una a una, evalúa mi respuesta, sigue con siguiente'. Escribe o usa voz (tu SO)."
      },
      {
        question: "¿La IA genera rúbricas de corrección?",
        answer: "Sí. 'Genera rúbrica para esta pregunta de desarrollo: criterios, pesos, descriptores por nivel'. Úsala para autoevaluarte."
      },
      {
        question: "¿Funciona para exámenes de código (LeetCode, coding interview)?",
        answer: "Sí. 'Dame patrón Sliding Window: explicación, plantilla, 3 problemas progresivos, soluciones óptimas'. La IA genera todo."
      }
    ]
  },
  {
    slug: "ia-entender-tema",
    title: "Cómo entender un tema difícil con IA | Desbloqueo cognitivo",
    description: "Entiende temas complejos con IA: analogías, descomposición, ejemplos concretos, FAQ generadas, verificaciones de comprensión. Técnica Feynman asistida.",
    h1: "Cómo entender un tema difícil con IA",
    intro: [
      "Cuando un tema no 'clica', la IA te da ángulos nuevos: analogías a tu dominio, descomposición en subconceptos, ejemplos mínimos ejecutables, preguntas socráticas para autoevaluarte. En Numination, el chat es tu tutor paciente: no juzga, repite mil veces, adapta el nivel.",
      "La clave: di 'no entiendo esto' y la IA cambia la explicación. No hay preguntas tontas. La IA desglosa hasta que el concepto encaja en tu modelo mental."
    ],
    prerequisites: [
      "Tema específico que se te atraganta (concepto, teorema, patrón, paper)",
      "Saber tu dominio base para analogías (cocina, código, deportes, finanzas)",
      "Cuenta en Numination para guardar explicaciones y progreso"
    ],
    steps: [
      "Identifica el punto exacto: 'No entiendo por qué X implica Y en [contexto]'.",
      "Pide analogía: 'Explícamelo con una analogía de [tu dominio: cocina, código, deportes, finanzas]'.",
      "Pide descomposición: 'Divide este concepto en 5 subconceptos prerequisitos. Enséñamelos en orden'.",
      "Pide ejemplo mínimo: 'Dame el código/ejemplo más simple que demuestre este concepto funcionando'.",
      "Autoevalúa: 'Hazme 3 preguntas para verificar que lo he pillado. Corrígeme si fallo'.",
      "Si sigues atascado: 'Cambia la analogía a [otro dominio]' o 'Dame otro ejemplo distinto'."
    ],
    examplePrompt: "No entiendo por qué en Rust el borrow checker permite múltiples referencias inmutables (&T) pero solo una mutable (&mut T) a la vez. Explícamelo con analogía de cocina (soy chef). Dame ejemplo mínimo en Rust. Luego hazme 2 preguntas para verificar.",
    mistakes: [
      {
        title: "Aceptar la primera explicación sin verificar",
        description: "La IA puede dar explicación plausible pero errónea. Autoevalúate: si no puedes explicarlo tú con tus palabras, no lo has entendido. Pide: 'Hazme preguntas para verificar mi comprensión'."
      },
      {
        title: "No dar tu dominio para analogías",
        description: "Analogía genérica ('es como una caja') no ayuda. Di: 'Soy dev backend, usa analogía de HTTP/request-response' o 'Soy músico, usa analogía de partituras/instrumentos'. La analogía debe conectar con lo que YA sabes."
      },
      {
        title: "Intentar entender todo de golpe",
        description: "Temas complejos tienen capas. Pide descomposición en prerequisitos y ve paso a paso. '¿Qué necesito saber ANTES de entender esto?'. La IA te da la escalera, tú subes peldaño a peldaño."
      }
    ],
    numinationHelp: "El chat de Numination es un tutor infinito: analogías a tu dominio, descomposición, ejemplos ejecutables en el Coder, autoevaluación. Recuerda tus dudas entre sesiones.",
    faq: [
      {
        question: "¿Funciona para matemáticas avanzadas (álgebra lineal, cálculo, estadística)?",
        answer: "Sí. Pide derivaciones paso a paso, interpretación geométrica, ejemplos numéricos en Python/JS. El Coder ejecuta los ejemplos."
      },
      {
        question: "¿Y para conceptos abstractos de CS (compiladores, sistemas distribuidos, cripto)?",
        answer: "Sí. La IA descompone: propiedades, invariantes, algoritmos base, analogías. Pide diagramas Mermaid para visualizar flujos."
      },
      {
        question: "¿La IA puede generar ejercicios progresivos?",
        answer: "Sí. 'Genera 5 ejercicios de dificultad creciente para [tema]. Empieza guiado, termina abierto'. Resuelves en el Coder, la IA corrige."
      },
      {
        question: "¿Qué hago si la IA se contradice en explicaciones distintas?",
        answer: "Pide: 'Hay contradicción entre tu explicación A y B. Aclara cuál es correcta y por qué'. La IA reconoce y corrige su propia inconsistencia."
      }
    ]
  },
  {
    slug: "ia-practicar-idioma",
    title: "Cómo practicar un idioma con IA | Inmersión asistida",
    description: "Practica idiomas con IA: conversación escrita, corrección, vocabulario temático, gramática en contexto, roleplays, simulacros de examen (DELE, DELF, IELTS, TOEFL).",
    h1: "Cómo practicar un idioma con IA",
    intro: [
      "La IA es un compañero de conversación infinito: corrige, sugiere vocabulario más natural, explica gramática en contexto, hace roleplays (entrevista, restaurante, reuniones) y simula exámenes oficiales. En Numination, el chat recuerda tu nivel, errores recurrentes y vocabulario aprendido.",
      "No sustituye a un nativo, pero está disponible 24/7, gratis y se adapta a tu nivel exacto. Tú pones el esfuerzo; la IA te da feedback inmediato y personalizado."
    ],
    prerequisites: [
      "Definir tu nivel aproximado (A1-C2) y objetivo (conversación, examen, trabajo, viaje)",
      "Cuenta en Numination para guardar progreso y vocabulario",
      "Disposición a escribir y recibir correcciones en el idioma objetivo"
    ],
    steps: [
      "Define tu nivel (A1-C2) y objetivo: conversación general, negocio, examen, técnico.",
      "Inicia chat en el idioma objetivo: 'Hablemos en [idioma]. Nivel B1. Corrige mis errores al final de cada mensaje'.",
      "Pide roleplay: 'Simula una entrevista de trabajo en [idioma]. Tú eres el reclutador'.",
      "Pide vocabulario temático: '15 expresiones idiomáticas para reuniones en [idioma] con ejemplos'.",
      "Simula examen: 'Hazme speaking/writing task 2 de IELTS. Cronometra, corrige con rúbrica oficial'.",
      "Revisa correcciones: pide a la IA que guarde tus errores frecuentes para repasar luego."
    ],
    examplePrompt: "Quiero practicar inglés B2 para entrevistas de trabajo tech.\n- Simula entrevista: tú eres hiring manager en empresa SaaS\n- Pregúntame: experiencia, stack, resolución de conflictos, expectativas salariales\n- Corrige mi inglés al final: gramática, vocabulario más natural, pronunciación (IPA)\n- Dame 3 expresiones útiles para negociar salario",
    mistakes: [
      {
        title: "Solo leer correcciones sin producirlas",
        description: "Ver la corrección no fija el aprendizaje. Escribe tú la respuesta, recibe feedback, reescribe la frase corregida. La producción activa (output) es lo que consolida."
      },
      {
        title: "No pedir corrección diferida",
        description: "Si la IA corrige cada frase, pierdes fluidez y confianza. Pide: 'Corrige al final de mi turno, no mientras escribo'. Así mantienes el hilo y recibes feedback consolidado."
      },
      {
        title: "Ignorar la pronunciación",
        description: "El chat es texto. Para speaking, usa la corrección de la IA como guion y practica shadowing (repetir audio nativo) o tools de speech (Elsa, Speechling). La IA no oye tu acento."
      }
    ],
    numinationHelp: "El chat de Numination practica idiomas 24/7: corrige, roleplays, vocabulario temático, simulacros de examen oficial. Recuerda tu nivel y errores entre sesiones. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿Qué idiomas soporta bien la IA?",
        answer: "Inglés, español, francés, alemán, italiano, portugués, chino, japonés, coreano, ruso, árabe y muchos más. Nivel nativo en los principales."
      },
      {
        question: "¿La IA detecta acento o solo texto?",
        answer: "Solo texto. Para pronunciación, usa tools de speech (Elsa, Speechling) + IA para guion de práctica."
      },
      {
        question: "¿Puedo preparar DELE/DELF/IELTS/TOEFL/TOPIK?",
        answer: "Sí. La IA conoce formatos, rúbricas, tareas tipo. Simula speaking, writing, reading, listening (texto)."
      },
      {
        question: "¿La IA me da vocabulario para mi sector (tech, medicina, legal)?",
        answer: "Sí. 'Dame 20 términos tech en inglés: definición, contexto, ejemplo, traducción'. La IA genera glosarios sectoriales."
      }
    ]
  },
  {
    slug: "ia-estudiar-matematicas",
    title: "Cómo estudiar matemáticas paso a paso con IA | Derivaciones y práctica",
    description: "Estudia matemáticas con IA: derivaciones paso a paso, interpretación geométrica, ejemplos numéricos en Python, ejercicios progresivos, verificación de pruebas. Álgebra, cálculo, estadística, álgebra lineal.",
    h1: "Cómo estudiar matemáticas paso a paso con IA",
    intro: [
      "Las matemáticas se entienden haciendo: derivaciones, ejemplos numéricos, visualizaciones, ejercicios. La IA te guía: descompone teoremas en pasos, genera código Python/JS para explorar numéricamente, te da ejercicios progresivos y verifica tus demostraciones.",
      "En Numination, usas el chat para la teoría y el Coder para ejecutar ejemplos numéricos, graficar funciones y probar conjeturas. La IA no reemplaza el razonamiento: tú piensas, ella acelera la mecánica."
    ],
    prerequisites: [
      "Tema concreto: álgebra lineal, cálculo, estadística, análisis, matemáticas discretas",
      "Nivel base: saber qué prerequisitos tienes (la IA adapta la explicación)",
      "Cuenta en Numination para Coder (Python/JS) y guardar progreso"
    ],
    steps: [
      "Elige tema: 'Quiero entender autovalores/autovectores en álgebra lineal'.",
      "Pide descomposición: 'Divide en prerequisitos (espacios vectoriales, transformaciones lineales) y pasos de la demostración'.",
      "Pide ejemplo numérico: 'Genera código Python con NumPy para calcular autovalores de una matriz 3x3 y visualizarlos'.",
      "Ejecuta en el Coder: copia el código, corre en la terminal, modifica matrices, observa patrones.",
      "Pide ejercicios: 'Dame 5 problemas de dificultad creciente sobre autovalores. Corrige mis soluciones'.",
      "Verifica comprensión: 'Hazme 3 preguntas conceptuales. Si fallo, vuelve a explicar ese punto'."
    ],
    examplePrompt: "Estudio álgebra lineal: no entiendo el teorema espectral para matrices simétricas.\n1. Explícalo con analogía geométrica (elipsoides, ejes principales)\n2. Descompón la demostración en 5 pasos lógicos\n3. Genera código Python (NumPy) que: genere matriz simétrica aleatoria, calcule autovalores/autovectores, verifique ortogonalidad, grafique el elipsoide\n4. Dame 3 ejercicios: teórico, numérico, demostración guiada",
    mistakes: [
      {
        title: "Saltarse la intuición geométrica",
        description: "Memorizar fórmulas sin ver la geometría (transformaciones, espacios, proyecciones) lleva a errores en aplicaciones. Pide siempre: '¿Qué significa esto geométricamente?'."
      },
      {
        title: "No ejecutar el código numérico",
        description: "Ver el código no basta. Cópialo al Coder, córrelo, cambia valores, rompe cosas, observa. La exploración numérica revela patrones que la fórmula oculta."
      },
      {
        title: "Pedir demostraciones sin base",
        description: "Si pides 'demuestra el teorema X' sin tener los prerequisitos, la IA usa notation que no entiendes. Di tu nivel: 'Sé álgebra lineal básica, no topología'. La IA adapta el rigor."
      }
    ],
    numinationHelp: "El chat de Numination explica teoría matemática con analogías y descomposición. El Coder ejecuta Python/JS con NumPy, SciPy, Matplotlib para exploración numérica y visual. Todo sincronizado.",
    faq: [
      {
        question: "¿La IA resuelve integrales/ecuaciones diferenciales simbólicamente?",
        answer: "Puede intentar derivaciones paso a paso. Para simbólico exacto, usa SymPy en el Coder: la IA te genera el código SymPy."
      },
      {
        question: "¿Puedo graficar funciones en 3D?",
        answer: "Sí. El Coder tiene Matplotlib/Plotly. Pide: 'Grafica f(x,y)=x²-y² en 3D con Plotly interactivo'."
      },
      {
        question: "¿Funciona para matemáticas de ML (gradiente descendente, backprop)?",
        answer: "Sí. Pide derivación de gradientes, código NumPy paso a paso, visualización de landscape de pérdida."
      },
      {
        question: "¿La IA verifica mis demostraciones?",
        answer: "Sí. Pega tu prueba: 'Revisa esta demostración. Señala saltos lógicos, errores, pasos implícitos'. La IA actúa como revisor riguroso."
      }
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
    prerequisites: [
      "Objetivo claro: frontend, backend, fullstack, data, mobile, embedded, etc.",
      "Nivel inicial honesto: cero, básico, intermedio, avanzado",
      "Cuenta en Numination para Coder, proyectos y memoria persistente"
    ],
    steps: [
      "Define objetivo: 'Quiero ser backend developer en Go en 6 meses'.",
      "Pide ruta: 'Dame plan semanal: fundamentos Go, HTTP, BD, testing, arquitectura, proyecto final'.",
      "Cada semana: la IA genera mini-proyecto guiado. Lo haces en el Coder. La IA hace code review.",
      "Pide simulacro de entrevista: 'Hazme entrevista técnica backend Go: sistema diseño, coding, debugging'.",
      "Itera: refuerza puntos débiles, avanza al siguiente módulo.",
      "Portfolio: pide a la IA que genere README y descripción de cada proyecto para tu GitHub."
    ],
    examplePrompt: "Ruta 3 meses para aprender Rust backend:\n- Semanas 1-2: ownership, borrowing, lifetimes, structs, enums, pattern matching\n- Semanas 3-4: traits, generics, error handling, testing, cargo\n- Semanas 5-6: async/await, tokio, HTTP (axum/actix), serialización (serde)\n- Semanas 7-8: BD (sqlx), migraciones, auth (JWT), middleware\n- Semanas 9-12: proyecto final: API REST con tests, Docker, CI/CD\n\nDame plan semanal con: objetivos, mini-proyecto, recursos, ejercicios de refuerzo.",
    mistakes: [
      {
        title: "Solo ver tutoriales sin escribir código",
        description: "Ver a la IA programar no te enseña. Tú debes teclear, compilar, fallar, arreglar. La IA corrige tus intentos, no los suyos. Proyectos > tutoriales."
      },
      {
        title: "No pedir code review estricto",
        description: "Pide: 'Actúa como senior reviewer. Sé estricto: naming, arquitectura, tests, edge cases, performance'. La IA suaviza por defecto. Exige rigor."
      },
      {
        title: "Saltar fundamentos por ir rápido al framework",
        description: "Sin bases sólidas (memoria, concurrencia, tipos, algoritmos), el framework es caja negra. La IA te frena: 'Domina X antes de pasar a Y'. Escúchala."
      }
    ],
    numinationHelp: "Numination une ruta de estudio, Coder para practicar, IA que revisa como senior, simulacros de entrevista. Proyectos y progreso sincronizados en la nube. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA puede actuar como mentor de carrera?",
        answer: "Sí. Pide: 'Analiza mi GitHub/LinkedIn (si se lo das) y dime qué habilidades faltan para [rol objetivo]'. O describe tu perfil y la IA sugiere ruta."
      },
      {
        question: "¿Funciona para lenguajes nicho (Rust, Zig, Elixir, Haskell)?",
        answer: "Sí. La IA conoce sintaxis, patrones, ecosistema. Genera ruta, proyectos, ejercicios igual que para mainstream."
      },
      {
        question: "¿Puedo preparar LeetCode / coding interviews?",
        answer: "Sí. 'Dame patrón Sliding Window: explicación, plantilla, 3 problemas progresivos, soluciones óptimas'. La IA genera todo."
      },
      {
        question: "¿La IA corrige mis ejercicios en el Coder?",
        answer: "Sí. Escribe tu solución, pide review: 'Corrige mi código: estilo, performance, edge cases, tests'. La IA hace diff y explica."
      }
    ]
  },
  {
    slug: "ia-plan-estudio",
    title: "Cómo crear un plan de estudio con IA | Calendarizado y seguimiento",
    description: "Crea planes de estudio con IA: objetivos SMART, descomposición en hitos, calendarizado semanal, repaso espaciado, métricas de progreso, ajustes por rendimiento. Plantilla lista para Notion/Google Calendar.",
    h1: "Cómo crear un plan de estudio con IA",
    intro: [
      "Un buen plan no es una lista de temas: es objetivos medibles, hitos semanales, buffer para imprevistos, repaso espaciado integrado y métricas para saber si vas bien. La IA lo genera en minutos: le das objetivo, tiempo disponible y fecha límite, te devuelve plan semanal exportable.",
      "En Numination, el chat recuerda tu plan y te ayuda a ajustar cuando te desvías. No es un PDF estático: es un documento vivo que evoluciona contigo."
    ],
    prerequisites: [
      "Objetivo concreto: certificación, oposiciones, aprender X, dominar Y",
      "Horas reales disponibles por semana (no ideales, reales)",
      "Fecha objetivo o plazo flexible",
      "Cuenta en Numination para guardar y revisar semanalmente"
    ],
    steps: [
      "Da inputs: objetivo (certificación, oposiciones, aprender X), horas/semana reales, fecha objetivo, nivel actual.",
      "Pide: 'Genera plan de estudio SMART: hitos mensuales, desglose semanal, sesiones de repaso espaciado, buffer 20%'.",
      "La IA devuelve: tabla semanal (tema, horas, objetivo, entregable), calendario de repaso, métricas semanales.",
      "Exporta: 'Dame en Markdown para Notion / CSV para Google Calendar / ICS para calendario'.",
      "Semanalmente: 'Revisa mi avance (me das lo hecho). Ajusta plan para la semana que viene'.",
      "Mensualmente: 'Analiza tendencias: ¿voy bien? ¿Qué temas se atrasan? ¿Cambio estrategia?'."
    ],
    examplePrompt: "Quiero preparar certificación AWS Solutions Architect Associate en 12 semanas.\n- Disponibilidad: 10h/semana (2h laborables, 3h sábado, 3h domingo)\n- Nivel: conozco AWS básico (EC2, S3, RDS), nunca he hecho certificación\n- Formato: plan semanal con hitos, repaso espaciado, simulacros cada 3 semanas\n- Exporta: CSV para Google Calendar + Markdown para Notion",
    mistakes: [
      {
        title: "Planificar horas ideales, no reales",
        description: "Si dices '20h/semana' pero solo tienes 8h, el plan falla en semana 1. Sé honesto: resta sueño, trabajo, commute, imprevistos. La IA planifica con lo que le des; si mientes, fracasa."
      },
      {
        title: "No incluir repaso espaciado",
        description: "Estudiar un tema una vez y no volver a él en semanas = olvido. Exige: 'Integra repaso espaciado: hoy, 3 días, 1 semana, 1 mes'. La IA programa sesiones de revisión automáticas."
      },
      {
        title: "No hacer revisión semanal",
        description: "El plan es inútil si no lo comparas con la realidad. Dedica 15 min/semana: 'Hice 60% del plan. Temas X e Y se atrasaron'. La IA re-planifica la semana siguiente con buffer real."
      }
    ],
    numinationHelp: "El chat de Numination genera planes calendarizados, exportables y te ayuda a ajustar en revisiones semanales. Historial de planes y avances persistente. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA considera mi ritmo real (horas efectivas vs planificadas)?",
        answer: "Sí. En la revisión semanal le dices horas reales y % completado. La IA recalcula velocidad y re-planifica."
      },
      {
        question: "¿Puedo planificar múltiples objetivos simultáneos?",
        answer: "Sí. 'Quiero preparar AWS SA (10h/sem) + inglés B2 (5h/sem)'. La IA intercala bloques y evita colisiones cognitivas."
      },
      {
        question: "¿El plan incluye descansos y gestión de energía?",
        answer: "Si se lo pides: 'Incluye pomodoros, pausas activas, día libre semanal, semana de descarga mensual'. La IA lo integra."
      },
      {
        question: "¿Puedo usar el plan en Notion/Obsidian/Google Calendar?",
        answer: "Sí. Pide exportación: Markdown (Notion/Obsidian), CSV (Google Calendar/Excel), ICS (Apple/Google/Outlook Calendar)."
      }
    ]
  },
  {
    slug: "ia-planear-semana",
    title: "Cómo planear tu semana con IA | Time-blocking y prioridades",
    description: "Planifica tu semana con IA: revisión semanal, time-blocking, regla 1-3-5, buffer para imprevistos, revisión diaria de 5 min. Exporta a tu calendario. Productividad realista.",
    h1: "Cómo planear tu semana con IA",
    intro: [
      "Planear la semana no es llenar el calendario: es decidir qué NO hacer, proteger foco para lo importante y dejar margen para lo imprevisto. La IA te guía en la revisión semanal (viernes/lunes), aplica time-blocking realista y exporta a Google Calendar / Outlook / Notion.",
      "En Numination, el chat hace de coach semanal: revisa lo hecho, prioriza lo siguiente, bloquea foco y te recuerda revisión diaria de 5 min. No es magia: es sistema."
    ],
    prerequisites: [
      "Acceso a tu calendario (Google, Outlook, Apple) o disposición a copiar eventos manualmente",
      "Lista de tareas/proyectos actuales (aunque sea mental)",
      "15-30 min el viernes o lunes para la revisión semanal",
      "Cuenta en Numination para continuidad entre semanas"
    ],
    steps: [
      "Viernes/lunes: 'Revisión semanal. Dame plantilla: logros, pendientes, bloqueos, energía, enfoque semana'.",
      "Rellena la plantilla. La IA extrae: 1 objetivo grande, 3 medianos, 5 pequeños (regla 1-3-5).",
      "Pide time-blocking: 'Bloquea 2h foco mañana para objetivo grande. Resto: medianos/pequeños. Buffer 30%'.",
      "Exporta: 'Genera eventos ICS / CSV para Google Calendar con colores: foco (azul), reuniones (gris), buffer (verde)'.",
      "Diario (5 min): 'Revisión día: ¿qué hice? ¿qué sigo? ¿bloqueos? Ajusta bloques de mañana'.",
      "Fin de semana: buffer para recargar, revisar notas, preparar semana siguiente."
    ],
    examplePrompt: "Revisión semanal:\n- Logros: cerré PR #242, avancé docs API, reuní con diseño\n- Pendientes: tests integración, refactor auth, reunión stakeholder\n- Bloqueos: esperando credenciales staging\n- Energía: 7/10\n- Enfoque: terminar tests y refactor\n\nGenera time-blocking lunes-viernes: 2h foco mañana (9-11), buffer 30%, exporta ICS.",
    mistakes: [
      {
        title: "Llenar el calendario sin buffer",
        description: "Si bloqueas 100% de tu tiempo, el primer imprevisto rompe todo. Exige buffer 30% mínimo. La IA lo hace si se lo pides explícitamente: 'Deja 30% libre para imprevistos'."
      },
      {
        title: "No proteger el bloque de foco",
        description: 'Las 2h de foco son sagradas. Sin Slack, email, móvil. Pide a la IA: "Redacta mensaje \'fuera de oficina\' automático para 9-11h". Si no proteges el foco, no hay deep work.'
      },
      {
        title: "Ignorar la revisión diaria de 5 min",
        description: "El plan semanal es estático; la realidad es dinámica. 5 min/mañana: '¿Qué hice ayer? ¿Qué hago hoy? ¿Bloqueos?'. Sin esto, el time-blocking es decoración."
      }
    ],
    numinationHelp: "El chat de Numination coach semanal: revisión, 1-3-5, time-blocking con buffer, exporta a calendario, revisión diaria 5 min. Conversación persistente para continuidad.",
    faq: [
      {
        question: "¿La IA se sincroniza con mi calendario real?",
        answer: "No automático (requiere OAuth). Exporta ICS/CSV y lo importas. La IA puede leer .ics si se lo pasas para evitar conflictos."
      },
      {
        question: "¿Funciona para trabajo por turnos / horarios irregulares?",
        answer: "Sí. Dale tus bloques de disponibilidad reales. La IA time-blocka dentro de ellos."
      },
      {
        question: "¿Puedo usar esto en equipo (planificación compartida)?",
        answer: "La IA genera el plan. Tú lo compartes (Notion, Calendar). Para coordinación real, usa tools de equipo + IA para preparar la reunión de planning."
      },
      {
        question: "¿Qué pasa si surge una urgencia que rompe el plan?",
        answer: "Pide: 'Re-planifica mi tarde. Urgencia X dura 2h. Qué muevo a mañana, qué delego, qué cancelo'. La IA recalcula en segundos."
      }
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
    prerequisites: [
      "Cuenta en Numination (registro gratis con email o GitHub)",
      "Navegador moderno (Chrome, Firefox, Safari, Edge)",
      "Opcional: app nativa para Windows, Linux, Android o iOS"
    ],
    steps: [
      "Abre el chat y describe lo que necesitas: una función, un fix, una arquitectura.",
      "Cuando la IA proponga código, haz clic en 'Abrir en Coder' para editarlo directamente.",
      "En el Coder, usa el chat lateral para pedir cambios en el archivo abierto.",
      "Guarda el archivo; se sincroniza con tu proyecto y la IA lo recuerda.",
      "Vuelve al chat general para seguir conversando o cambia a otro archivo."
    ],
    examplePrompt: "Necesito un endpoint REST en Fastify que reciba un JSON, valide con Zod, guarde en PostgreSQL con Prisma y devuelva el recurso creado. Dame el código completo con tipos.",
    mistakes: [
      {
        title: "No usar proyectos para dar contexto",
        description: "Si chateas sin activar un proyecto, la IA no ve tu codebase. Activa el proyecto antes de pedir código para que la IA entienda imports, tipos y estructura."
      },
      {
        title: "Copiar código del chat sin abrirlo en el Coder",
        description: "El chat es para conversación; el Coder es para editar, ejecutar y testear. Abre el código en el Coder para iterar con IA, terminal y vista previa."
      },
      {
        title: "Perder el hilo al cambiar de herramienta",
        description: "La ventaja de Numination es que chat y Coder comparten memoria. Si copias y pegas manualmente, rompes el contexto. Usa 'Abrir en Coder' y el chat lateral."
      }
    ],
    numinationHelp: "Numination elimina el cambio de contexto: chat y Coder comparten memoria, proyectos y créditos. Editas código con IA y sigues la conversación en el mismo hilo.",
    faq: [
      {
        question: "¿Puedo usar el chat y el Coder a la vez?",
        answer: "Sí. El chat lateral en el Coder te permite hablar con la IA mientras editas el archivo. El chat principal sigue disponible en otra pestaña."
      },
      {
        question: "¿Se comparte el contexto entre chat y Coder?",
        answer: "Sí. Los proyectos, archivos abiertos y el historial de conversación son compartidos. La IA sabe en qué estás trabajando."
      },
      {
        question: "¿Hay límite de archivos en un proyecto?",
        answer: "No hay límite estricto de archivos, pero el contexto que cabe en la ventana de la IA depende de los créditos y del modelo activo."
      },
      {
        question: "¿Puedo arrastrar archivos al chat para dar contexto?",
        answer: "Sí. Arrastra archivos al chat y la IA los lee al instante sin crear un proyecto formal."
      }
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
    prerequisites: [
      "Cuenta en Numination (registro gratis con email o GitHub)",
      "Navegador moderno para la versión web",
      "Opcional: apps nativas para Windows, Linux, Android o iOS"
    ],
    steps: [
      "Entra a chat.numination.app y regístrate (email o GitHub). Recibes 2.000 créditos al instante.",
      "Escribe tu primera pregunta en el chat: código, dudas, planificación, lo que necesites.",
      "Si la respuesta incluye código, haz clic en 'Abrir en Coder' para trabajarlo.",
      "En el Coder, crea o abre archivos. Usa el chat lateral para pedir cambios.",
      "Crea un proyecto desde el menú lateral: arrastra tu carpeta o vincula un repo. La IA indexa el contenido.",
      "Descarga la app nativa (Windows, Linux, Android) y entra con la misma cuenta."
    ],
    examplePrompt: "Quiero empezar un proyecto nuevo: API REST en Node.js + TypeScript + Fastify. Guíame: estructura de carpetas, configs base (tsconfig, eslint, prettier), Docker, y primer endpoint con validación Zod.",
    mistakes: [
      {
        title: "Registrarse y no crear un proyecto",
        description: "Sin proyecto, la IA no tiene contexto de tu codebase. Crea tu primer proyecto en el primer día: arrastra tu carpeta o vincula tu repo."
      },
      {
        title: "Usar solo el chat para programar",
        description: "El chat genera código; el Coder lo ejecuta, testea y sincroniza. Para programar de verdad, abre el Coder."
      },
      {
        title: "No descargar la app nativa",
        description: "La app nativa (Windows, Linux, Android) sincroniza todo y permite notificaciones, mejor integración de archivos y atajos globales. Pruébala."
      }
    ],
    numinationHelp: "Numination unifica el flujo: preguntas en el chat, programas en el Coder, das contexto con proyectos. Todo sincronizado, multiplataforma y con 2.000 créditos de bienvenida.",
    faq: [
      {
        question: "¿Necesito instalar algo para probarlo?",
        answer: "No. La versión web funciona en cualquier navegador. Solo entra a chat.numination.app y regístrate."
      },
      {
        question: "¿Cómo se sincronizan los proyectos entre dispositivos?",
        answer: "Los proyectos se guardan en la nube vinculados a tu cuenta. Al abrir la app en otro dispositivo, ves los mismos proyectos, archivos e historial."
      },
      {
        question: "¿Puedo usar Numination sin conexión a internet?",
        answer: "La app nativa permite ver proyectos y historial offline. El chat y el Coder requieren conexión para llamar a la IA."
      },
      {
        question: "¿Qué modelos de IA están disponibles?",
        answer: "Familia Claude (Sonnet, Opus), GPT-4o, modelos especializados en código. Eliges según la tarea: velocidad/coste vs potencia."
      }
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
    prerequisites: [
      "Cuenta en Numination con 2.000 créditos gratis",
      "Navegador moderno o app nativa (Windows, Linux, Android, iOS)",
      "Opcional: proyecto activo para dar contexto de código"
    ],
    steps: [
      "Abre el chat principal desde la barra lateral o la página de inicio.",
      "Escribe tu consulta. Usa @ para mencionar archivos o carpetas de tu proyecto activo.",
      "Si la respuesta tiene código, haz clic en 'Abrir en Coder' para editarlo.",
      "Crea nuevos hilos con el botón '+' para separar temas sin perder el anterior.",
      "Activa 'Incógnito' en el menú del hilo para chats que no se guardan ni dan contexto."
    ],
    examplePrompt: "Estoy en el proyecto 'mi-api'. @src/routes/users.ts necesita paginación y filtros. Añade query params: page, limit, search, sortBy, sortOrder. Valida con Zod.",
    mistakes: [
      {
        title: "No usar hilos separados por tema",
        description: "Mezclar código, dudas y planificación en un solo hilo confunde a la IA. Crea hilos nuevos (+) para cada tema: 'auth', 'tests', 'deploy', etc."
      },
      {
        title: "No fijar hilos importantes",
        description: "Los hilos se ordenan por recencia. Fija (estrella) los que consultas a menudo: 'arquitectura', 'deuda técnica', 'onboarding'."
      },
      {
        title: "Pegar secretos en hilos normales",
        description: "Para claves, tokens o datos sensibles, usa modo incógnito. No se guarda en historial ni alimenta la memoria del proyecto."
      }
    ],
    numinationHelp: "El chat de Numination comparte memoria con el Coder y los proyectos. Pasas de preguntar a programar en segundos, sin copiar-pegar ni cambiar de ventana.",
    faq: [
      {
        question: "¿El chat recuerda conversaciones anteriores?",
        answer: "Sí. El historial persiste entre sesiones y dispositivos. La IA usa el contexto del proyecto activo y el hilo actual."
      },
      {
        question: "¿Qué es el modo incógnito?",
        answer: "Un hilo que no se guarda en el historial, no alimenta la memoria del proyecto y no aparece en la lista de hilos al cerrarlo."
      },
      {
        question: "¿Puedo buscar en el historial?",
        answer: "Sí. La barra de búsqueda en la barra lateral filtra por título, contenido y fechas."
      },
      {
        question: "¿Puedo arrastrar archivos al chat?",
        answer: "Sí. Arrastra capturas, logs o archivos de texto: la IA los lee y responde sobre ellos."
      }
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
    prerequisites: [
      "Cuenta en Numination (2.000 créditos gratis)",
      "Navegador moderno (Chrome, Firefox, Safari, Edge)",
      "Proyecto activo para contexto completo (opcional pero recomendado)"
    ],
    steps: [
      "Desde el chat, haz clic en 'Abrir en Coder' en cualquier bloque de código, o ve directo a chat.numination.app/coder.",
      "Crea un archivo nuevo (Ctrl+N) o abre uno existente del árbol lateral.",
      "Escribe código o usa el chat lateral: 'Añade tipado estricto', 'Refactoriza a async/await', 'Escribe tests'.",
      "La IA muestra un diff. Acepta, rechaza o pide ajustes.",
      "Guarda (Ctrl+S). El archivo se sincroniza con tu proyecto y la vista previa recarga."
    ],
    examplePrompt: 'En el chat lateral del Coder:\n"Crea un componente React TypeScript \'Button\' con:\n- Props: variant (primary/secondary/ghost), size (sm/md/lg), children, onClick\n- Tailwind CSS\n- ForwardRef para ref externo\n- Tests con Vitest + Testing Library"\n\nLa IA genera el archivo, tú lo ajustas, guardas y sincronizas.',
    mistakes: [
      {
        title: "No usar atajos de teclado",
        description: "El Coder tiene atajos potentes: Ctrl+K (chat lateral), Ctrl+P (buscar archivo), Ctrl+` (terminal), Ctrl+S (guardar+sync). Apréndelos: marcan la diferencia entre 'usable' y 'rápido'."
      },
      {
        title: "Ignorar la vista previa web",
        description: "Para frontend, la preview con hot reload es clave. Abre la preview, codea, ve cambios al instante. La IA ve el código y sugiere fixes visuales."
      },
      {
        title: "Esperar experiencia idéntica a VS Code local",
        description: "El navegador tiene límites: no hay extensiones VS Code, APIs de sistema limitadas, rendimiento distinto para proyectos gigantes. El Coder brilla en: cero config, sincronización, IA integrada, movilidad."
      }
    ],
    numinationHelp: "Numination Coder = editor web completo con IA, terminal, preview, proyectos sincronizados. Funciona en Chrome, Firefox, Safari, Edge. Apps nativas para Windows, Linux, Android.",
    faq: [
      {
        question: "¿Funciona offline?",
        answer: "Puedes ver archivos e historial offline. Para IA, terminal y preview necesitas conexión."
      },
      {
        question: "¿Soporta extensiones de VS Code?",
        answer: "No. Es un editor propio optimizado para IA. Incluye lo esencial: IntelliSnippets, formateo, lint, git, terminal, preview."
      },
      {
        question: "¿Puedo hacer git commit/push desde el Coder?",
        answer: "Sí. La terminal tiene git. Haces commit, push, pull desde la terminal integrada."
      },
      {
        question: "¿Qué lenguajes soporta el Coder?",
        answer: "Todos los habituales: JavaScript, TypeScript, Python, Rust, Go, HTML, CSS, JSON, Markdown, SQL, etc. El resaltado y la IA funcionan en todos."
      }
    ]
  },
  {
    slug: "ia-redactar-correos",
    title: "Cómo redactar correos con IA | Profesionales, claros, efectivos",
    description: "Redacta emails con IA: estructura, tono, longitud, CTA claro. Plantillas: frío, seguimiento, rechazo, negociación, disculpa, anuncio. Corrección y pulido de borradores.",
    h1: "Cómo redactar correos con IA",
    intro: [
      "Un buen email: asunto claro, una idea por párrafo, CTA explícito, tono adecuado. La IA transforma tu borrador en email profesional: 'Reescribe esto para que sea conciso, empático y con CTA claro'. O genera desde cero: 'Email en frío a CTO de 50 empleados: vendo auditoría de seguridad'.",
      "En Numination, el chat recuerda tus plantillas y estilo para coherencia. Tú das el contexto; la IA pone la estructura."
    ],
    prerequisites: [
      "Contexto: destinatario, relación, objetivo, información clave que debe incluir",
      "Cuenta en Numination para guardar plantillas y estilo",
      "Saber si quieres generar desde cero o pulir un borrador"
    ],
    steps: [
      "Da contexto: destinatario, relación, objetivo, información clave que debe incluir.",
      "Elige: 'Genera desde cero' o 'Mejora mi borrador (pegado abajo)'.",
      "Especifica: tono (formal, cercano, directo), longitud (3 líneas, 5 párrafos), CTA (responder, agendar, revisar adjunto).",
      "La IA entrega: asunto + cuerpo. Pide variantes: 'Dame 3 versiones con tonos distintos'.",
      "Revisa, personaliza detalles (nombre, referencia) y envía."
    ],
    examplePrompt: "Email en frío a CTO de startup SaaS (50 personas). Vendo auditoría de seguridad.\n- Asunto: concreto, sin clickbait\n- Tono: profesional, directo, respetuoso\n- Longitud: 3-4 párrafos cortos\n- CTA: '¿15 min el jueves 10-11h? Elige slot: [Calendly]'\n- Incluye: 1 frase de credibilidad (ej: 'Ayudé a X a reducir vulnerabilidades críticas en 80%')",
    mistakes: [
      {
        title: "Asunto genérico o clickbait",
        description: "Asunto = resumen + acción: 'Propuesta: auditoría seguridad - 15 min esta semana?'. Evita: 'Hola', 'Propuesta', 'Oportunidad única'."
      },
      {
        title: "Hablar de ti, no de su problema",
        description: "Regla 'tú' > 'yo': habla de su problema/beneficio, no de tu producto. 'Tu API expone datos sensibles' > 'Ofrecemos auditorías'."
      },
      {
        title: "Seguimientos sin valor nuevo",
        description: "Para seguimientos: 'Valor nuevo en cada email (artículo, dato, idea), no solo '¿lo viste?'. La IA te ayuda a redactar follow-ups que aportan."
      }
    ],
    numinationHelp: "El chat de Numination genera y pulé emails: estructura, tono, CTA, plantillas reutilizables. Historial de borradores y plantillas guardadas. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA puede redactar en inglés/u otros idiomas?",
        answer: "Sí. 'Escribe en inglés business formal / casual US / British'. La IA adapta convenciones culturales (sign-off, formalidad)."
      },
      {
        question: "¿Plantillas para secuencias (onboarding, nurture, sales)?",
        answer: "Sí. 'Dame secuencia 5 emails onboarding SaaS: bienvenida, quick win, caso uso, prueba social, CTA trial'. La IA genera la cadena."
      },
      {
        question: "¿La IA evita falsos positivos en spam (palabras trigger)?",
        answer: "Si se lo pides: 'Evita palabras spam (gratis, urgente, garantía, $$$) y usa SPF/DKIM-friendly wording'. La IA limpia el copia."
      },
      {
        question: "¿Puedo guardar mis plantillas en Numination?",
        answer: "Sí. 'Guarda esta plantilla como: seguimiento-frío-v1'. La IA la recuerda para la próxima vez que pidas 'usa mi plantilla de seguimiento'."
      }
    ]
  },
  {
    slug: "ia-mejorar-texto",
    title: "Cómo mejorar un texto con IA | Claridad, tono, estructura",
    description: "Mejora textos con IA: claridad (Flesch-Kincaid), tono, fluidez, eliminación de ruido, estructura lógica, persuasión. Antes/después con diff. Artículos, docs, posts, informes.",
    h1: "Cómo mejorar un texto con IA",
    intro: [
      "Mejorar un texto no es solo corregir ortografía: es claridad, ritmo, tono, estructura al servicio del lector. La IA actúa como editor: te devuelve versión limpia con diff, te explica qué cambió y por qué, y te da variantes por objetivo (más corto, más persuasivo, más técnico, más accesible).",
      "En Numination, pegas el texto en el chat y pides el tipo de mejora. La IA itera contigo hasta versión final."
    ],
    prerequisites: [
      "Texto a mejorar (pegado, archivo o URL accesible)",
      "Objetivo claro: claridad, tono, longitud, persuasión, estructura",
      "Cuenta en Numination para guardar historial de versiones"
    ],
    steps: [
      "Pega el texto y di: 'Mejora claridad y fluidez. Mantén mi voz'.",
      "O especifica objetivo: 'Reescribe para audiencia no técnica (nivel lectura 12 años)', 'Hazlo persuasivo para landing page', 'Convierte a documentación técnica con estructura estándar'.",
      "La IA muestra diff (original vs mejorado) y explica cambios clave.",
      "Pide ajustes: 'Recupera este matiz que perdiste', 'Más directo, menos adjetivos', 'Añade transición entre sección 2 y 3'.",
      "Finaliza: 'Dame versión final en Markdown limpio'."
    ],
    examplePrompt: "Mejora este párrafo para web: claridad, frases cortas, voz activa, elimina relleno.\n\nOriginal: 'Con el objetivo de proceder a la implementación de la funcionalidad solicitada por el cliente, nuestro equipo de desarrollo ha llevado a cabo las tareas necesarias para que la misma se encuentre disponible en el entorno de producción en el menor tiempo posible.'",
    mistakes: [
      {
        title: "No dar muestra de tu 'voz'",
        description: "Si no das 3 párrafos tuyos de referencia, la IA escribe genérico. Di: 'Mi voz: directa, datos > opiniones, humor seco'. La IA la replica."
      },
      {
        title: "Aceptar la primera versión sin iterar",
        description: "La mejora es proceso. Pide: 'Más corto', 'Recupera este dato', 'Cambia tono a conversacional'. Cada vuelta acerca al objetivo."
      },
      {
        title: "No verificar datos críticos tras reescritura",
        description: "La IA puede cambiar cifras, nombres o referencias al reescribir. Compara versión final contra original en datos duros."
      }
    ],
    numinationHelp: "El chat de Numination edita textos con diff, explicación de cambios, variantes por objetivo y métricas de legibilidad. Iteras hasta versión final. Historial de versiones.",
    faq: [
      {
        question: "¿La IA respeta terminología técnica de mi dominio?",
        answer: "Sí. 'Mantén términos: [lista]. No los sustituyas por sinónimos'. La IA protege glosario."
      },
      {
        question: "¿Puedo mejorar código (comentarios, naming, README)?",
        answer: "Sí. Pega código/documentación. 'Mejora naming, comentarios JSDoc, README'. La IA aplica convención consistente."
      },
      {
        question: "¿Funciona para textos muy largos (capítulos, papers)?",
        answer: "Por secciones. 'Mejora capítulo 1'. La IA mantiene coherencia global si le das outline del libro/paper."
      },
      {
        question: "¿La IA optimiza para SEO (keywords, estructura, meta)?",
        answer: "Sí. 'Optimiza para keyword X: densidad natural, H2s semánticos, meta description 150 chars, FAQ schema'. La IA entrega listo para publicar."
      }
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
    prerequisites: [
      "Documento a resumir (PDF, texto largo, URL pública)",
      "Objetivo del resumen: ejecutivo, estudio, acción, decisión",
      "Cuenta en Numination para subir archivos y guardar historial"
    ],
    steps: [
      "Arrastra el PDF al chat de Numination (o pega texto / da URL pública).",
      "Define objetivo: 'Resumen ejecutivo para CEO (3 bullets, métricas clave)', 'Puntos clave para estudio (10 bullets + 5 flashcards)'.",
      "Especifica foco: 'Enfoca en implicaciones financieras / riesgos / decisiones técnicas / acción items'.",
      "La IA entrega resumen con citas de página/sección para verificación.",
      "Verifica: 'Confirma que la cifra X en página Y es correcta'. Ajusta si hay alucinación."
    ],
    examplePrompt: "Resume este paper de 20 páginas sobre RAG (Retrieval-Augmented Generation):\n- Formato: ejecutivo (5 bullets) + puntos clave (10 bullets)\n- Foco: arquitectura, métricas de retrieval, limitaciones declaradas\n- Longitud: máx 300 palabras total\n- Incluye: tabla comparativa con RAG básico, RAG avanzado, fine-tuning si aparece en el paper",
    mistakes: [
      {
        title: "Confiar ciegamente en cifras y nombres propios",
        description: "La IA alucina números, fechas y autores en resúmenes. Verifica cada cifra crítica (porcentajes, métricas, autores, años) contra el original antes de compartir."
      },
      {
        title: "No definir el foco y audiencia",
        description: "Un resumen para CTO (métricas, ROI) difiere de uno para devs (arquitectura, trade-offs). Sin foco, la IA da resumen genérico que no sirve a nadie. Di para quién y qué decisión apoya."
      },
      {
        title: "Resumir documentos muy largos de una vez",
        description: "PDFs de 100+ páginas exceden ventana de contexto. Divide: 'Resume capítulo 1', 'Resume capítulo 2', luego 'Une resúmenes en uno coherente'. O usa IA con ventana grande."
      }
    ],
    numinationHelp: "El chat de Numination acepta PDFs (hasta 50MB), texto y URLs. Resume con formato y foco a medida. Citas de página para verificación. Historial de resúmenes.",
    faq: [
      {
        question: "¿La IA alucina en resúmenes?",
        answer: "Menos que en generación libre, pero verifica datos críticos (cifras, nombres, fechas) contra la fuente original."
      },
      {
        question: "¿Límite de longitud del texto de entrada?",
        answer: "Depende del modelo y créditos. Textos muy grandes se trocean. Para libros, resume por capítulos."
      },
      {
        question: "¿Puedo resumir videos de YouTube?",
        answer: "Si tienes la transcripción (YouTube -> ... -> Mostrar transcripción), pégala. La IA resume igual que texto."
      },
      {
        question: "¿Puedo comparar dos documentos (diff semántico)?",
        answer: "Sí. Sube ambos: 'Compara v1 y v2 del contrato. ¿Qué cláusulas cambiaron? ¿Impacto?' La IA hace diff semántico."
      }
    ]
  },
  {
    slug: "ia-organizar-ideas",
    title: "Cómo organizar ideas con IA | Brainstorming, mapas, estructura",
    description: "Organiza ideas con IA: brainstorming guiado, clustering, mapas conceptuales (Mermaid), outline jerárquico, priorización (ICE/RICE), plan de acción. De caos a estructura en minutos.",
    h1: "Cómo organizar ideas con IA",
    intro: [
      "Tienes ideas sueltas. La IA las estructura: agrupa por temas, jerarquiza, prioriza, genera mapa visual (Mermaid), outline para documento/proyecto y plan de primeros pasos. En Numination, vuelcas todo en el chat (voz -> texto, notas, capturas) y la IA devuelve orden.",
      "Útil para: inicio de proyecto, escritura de artículo, planificación de producto, resolución de problemas complejos, toma de decisiones."
    ],
    prerequisites: [
      "Ideas en bruto (notas, voz, capturas, links, fragmentos)",
      "Objetivo: documento, proyecto, decisión, presentación",
      "Cuenta en Numination para guardar sesiones de ideación"
    ],
    steps: [
      "Vuelca todo: pega notas, graba voz (tu SO transcribe), arrastra capturas. Di: 'Aquí están mis ideas en bruto'.",
      "Pide clustering: 'Agrupa por temas. Dame 5-7 clusters con nombre y bullets por cluster'.",
      "Pide priorización: 'Aplica ICE (Impacto, Confianza, Facilidad) a cada idea. Dame top 3'.",
      "Pide mapa visual: 'Genera diagrama Mermaid de clusters y relaciones'.",
      "Pide outline + plan: 'Outline jerárquico para [documento/proyecto]. Primeros 3 pasos accionables'."
    ],
    examplePrompt: "Tengo estas ideas para side project SaaS (pegadas abajo).\n1. Agrupa en clusters con nombre.\n2. Aplica ICE a cada idea.\n3. Genera Mermaid de clusters y dependencias.\n4. Outline para spec técnico + primeros 3 pasos para MVP.\n\n[pega tus notas]",
    mistakes: [
      {
        title: "Filtrar antes de volcar",
        description: "No te autocensures al volcar. Cantidad > calidad inicial. La IA filtra y agrupa. Si filtras tú, pierdes conexiones que la IA vería."
      },
      {
        title: "No pedir 'Devil's advocate'",
        description: "Pide: '¿Qué riesgos/objeciones tiene la idea top?'. La IA te da contrapuntos que tú no ves por sesgo de confirmación."
      },
      {
        title: "Aceptar la primera estructura sin refinar",
        description: "La primera agrupación es borrador. Pide: 'Reagrupa fusionando X e Y', 'Sube nivel de abstracción', 'Separa estrategia de táctica'. Itera hasta que encaje."
      }
    ],
    numinationHelp: "El chat de Numination estructura tu caos: clustering, ICE/RICE, Mermaid, outline, plan de acción. Vuelcas notas/voz/capturas, la IA ordena. Historial de sesiones de ideación.",
    faq: [
      {
        question: "¿La IA puede facilitar una sesión de brainstorming en grupo?",
        answer: "Sí. 'Actúa como facilitador: ronda 1 divergente, ronda 2 convergente, votación dot-voting, síntesis'. La IA guía el proceso."
      },
      {
        question: "¿Genera presentaciones (slides) desde las ideas organizadas?",
        answer: "Sí. 'Genera estructura de 10 slides: título, problema, solución, mercado, tracción, equipo, ask'. La IA da contenido por slide."
      },
      {
        question: "¿Funciona para investigación de mercado / descubrimiento de cliente?",
        answer: "Sí. Vuelcas entrevistas/notas: 'Extrae pains, gains, jobs-to-be-done, citas textuales. Agrupa por segmento'. La IA hace síntesis cualitativa."
      },
      {
        question: "¿Puedo usar esto para planificar un libro / curso?",
        answer: "Sí. Vuelca ideas: 'Genera outline de 12 capítulos con 3 secciones cada uno, objetivos de aprendizaje, ejercicios por capítulo'."
      }
    ]
  },
  {
    slug: "ia-para-freelancers",
    title: "IA para freelancers: qué tareas puede hacer | Productividad real",
    description: "IA para freelancers: propuestas, presupuestos, contratos, facturación, comunicación cliente, delivery, portfolio, marketing personal. Tareas concretas, no promesas de ingresos. Ahorro de horas/semana.",
    h1: "IA para freelancers: qué tareas puede hacer",
    intro: [
      "El freelancer lleva todos los sombreros: comercial, legal, admin, delivery, marketing. La IA quita carga de las tareas repetitivas: redacta propuestas desde brief, genera presupuestos con desglose, adapta contratos, pulsa comunicación con cliente, documenta delivery, actualiza portfolio.",
      "En Numination, el chat recuerda tu perfil, tarifas, plantillas y cliente actual para coherencia. No sustituye tu criterio: acelera la ejecución."
    ],
    prerequisites: [
      "Perfil freelancer definido: servicios, tarifas, tipo de clientes",
      "Plantillas base (propuesta, contrato, factura) o disposición a crearlas",
      "Cuenta en Numination para guardar plantillas y contexto por cliente"
    ],
    steps: [
      "Define tu perfil: stack, tarifas (hora/proyecto), tipo de clientes, plantillas base.",
      "Propuesta: 'Genera propuesta para [cliente/brief]: alcance, hitos, precio, timeline, términos, CTA'.",
      "Presupuesto: 'Desglosa en tabla: fases, entregables, horas, rate, total, assumptions, exclusiones'.",
      "Contrato: 'Adapta mi plantilla de contrato para este proyecto: IP, confidencialidad, pagos, terminación'.",
      "Comunicación: 'Redacta update semanal para cliente: hecho, en progreso, bloqueos, decisiones necesarias'.",
      "Facturación: 'Genera factura profesional con mis datos, datos cliente, líneas, IVA, total, pago'."
    ],
    examplePrompt: "Cliente nuevo: startup SaaS B2B, 15 empleados, necesitan API REST + dashboard admin.\n- Brief: 3 endpoints, auth JWT, panel React, deploy AWS.\n- Genera: propuesta (alcance, precio, timeline), presupuesto desglosado, contrato adaptado, primer update semanal.\n- Mi rate: 80€/h. Asume 60h totales. Incluye assumptions y exclusiones.",
    mistakes: [
      {
        title: "Dejar que la IA negocie por ti",
        description: "La IA prepara argumentos, contrapuntos, emails de negociación. Tú decides y envías. No des control de la relación comercial."
      },
      {
        title: "Usar IA para gestión fiscal/contable sin supervisión",
        description: "La IA explica conceptos (IVA, IRPF, deducibles, modelo 130/303) y genera recordatorios. Para declaraciones, usa gestor/software contable. La IA no firma."
      },
      {
        title: "Pegar datos de clientes en el chat",
        description: "Nombres, emails, importes, contratos son datos personales/confidenciales. Usa placeholders: 'Cliente: [NOMBRE]', 'Importe: [IMPORTE]'. La IA rellena estructura, tú datos reales."
      }
    ],
    numinationHelp: "El chat de Numination actúa como asistente freelance: propuestas, presupuestos, contratos, updates, facturas, portfolio. Recuerda tu perfil, tarifas y plantillas. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA negocia por mí?",
        answer: "No. La IA prepara argumentos, contrapuntos, emails de negociación. Tú decides y envías."
      },
      {
        question: "¿Puede gestionar impuestos/contabilidad?",
        answer: "No. La IA explica conceptos (IVA, IRPF, deducibles, modelo 130/303) y genera recordatorios. Para declaraciones, usa gestor/software contable."
      },
      {
        question: "¿Funciona para plataformas (Upwork, Malt, Toptal)?",
        answer: "Sí. 'Genera proposal Upwork: cover letter + preguntas cliente + precio'. La IA adapta a formato de cada plataforma."
      },
      {
        question: "¿La IA me ayuda a subir mis tarifas?",
        answer: "Sí. 'Analiza mi rate actual vs mercado, dame argumentos para subir 20% a cliente X, redacta email de comunicación'. La IA estructura la conversación."
      }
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
    prerequisites: [
      "Brief del cliente / notas de llamada / requisitos del proyecto",
      "Tu rate / precio objetivo / estructura de costes",
      "Plantillas base (propuesta, presupuesto, contrato) o disposición a crearlas",
      "Cuenta en Numination para guardar plantillas por tipo"
    ],
    steps: [
      "Pega el brief / notas de la llamada / requisitos del cliente.",
      "Pide: 'Analiza el brief: extrae problema real, restricciones, criterios de decisión, stakeholders'.",
      "Genera propuesta: 'Redacta propuesta con estructura problema-solución-prueba-precio-paso. Tono profesional directo. 1 página'.",
      "Personaliza: 'Adapta para [cliente]: usa su jerga, referencia su sector, alinea con sus KPIs'.",
      "Pulido: 'Añade objeciones anticipadas (precio, tiempo, confianza) con respuestas. CTA: llamada 15 min esta semana'."
    ],
    examplePrompt: "Brief cliente: 'Necesitamos migrar nuestro monolito Rails a microservicios en AWS. Equipo 5 devs. Timeline 3 meses. Presupuesto cerrado'.\n\nGenera propuesta:\n- Estructura: problema -> solución -> prueba -> precio -> CTA\n- Incluye: fases, hitos, riesgos mitigados, equipo asignado, assumptions\n- Precio: rate 90€/h * horas estimadas + buffer 20%\n- CTA: '¿15 min jueves 10-11h? Elige: [Calendly]'",
    mistakes: [
      {
        title: "Vender horas, no resultado",
        description: "El cliente compra outcome, no tiempo. Estructura: 'Este proyecto reduce costes AWS 30% / acelera deploys 5x / elimina single point of failure'. Ancla precio en valor."
      },
      {
        title: "No incluir 'fuera de alcance' explícito",
        description: "Scope creep mata márgenes. Añade sección: 'Fuera de alcance: migración de datos legacy, cambios en frontend, soporte post-lanzamiento >2 semanas'. Protege tu margen."
      },
      {
        title: "CTA de alta fricción",
        description: "'Avísame si te interesa' no cierra. CTA bajo fricción: '¿15 min el jueves 10-11h para resolver dudas? Elige slot: [Calendly]'. La IA lo redacta si se lo pides."
      }
    ],
    numinationHelp: "El chat de Numination genera propuestas estructuradas, personalizadas, con objeciones anticipadas y CTA claro. Plantillas guardadas por tipo de proyecto. Historial de propuestas enviadas.",
    faq: [
      {
        question: "¿La IA calcula el precio óptimo?",
        answer: "No. Tú das tu rate / precio objetivo. La IA ayuda a justificarlo (ROI, comparativa mercado, desglose) y a presentarlo sin disculparse."
      },
      {
        question: "¿Plantillas por tipo (web, app, API, data, consulting)?",
        answer: "Sí. 'Dame plantilla propuesta para: desarrollo web / API backend / pipeline data / consulting estratégico'. La IA adapta estructura y secciones."
      },
      {
        question: "¿Funciona para RFPs / licitaciones formales?",
        answer: "Sí. 'Analiza pliego: requisitos obligatorios, criterios evaluación, formato respuesta. Genera matriz de cumplimiento + propuesta técnica + económica'."
      },
      {
        question: "¿La IA me ayuda a responder a objeciones de precio?",
        answer: "Sí. 'Cliente dice caro. Dame 3 respuestas: ROI, comparativa mercado, faseo pagos. Tono empático pero firme'."
      }
    ]
  },
  {
    slug: "ia-crear-contenido",
    title: "Cómo crear contenido con IA: guía básica | Blog, social, video, newsletter",
    description: "Crea contenido con IA: ideación, outline, redacción, edición, repurposing, calendario editorial, SEO básico. Flujo completo sin alucinaciones. Control de voz y hechos.",
    h1: "Cómo crear contenido con IA: guía básica",
    intro: [
      "Crear contenido con IA no es 'escribe un post sobre X'. Es un flujo: investigación -> ángulo único -> outline -> redacción por secciones -> edición -> repurposing (hilo X, LinkedIn, newsletter, script video) -> calendario. La IA acelera cada paso, tú aportas experiencia y verificación.",
      "En Numination, el chat recuerda tu nicho, voz, pilares de contenido y calendario para coherencia."
    ],
    prerequisites: [
      "Tema o nicho definido (tech, marketing, productividad, etc.)",
      "Objetivo: artículo, hilo, post, script, newsletter",
      "Cuenta en Numination para guardar voz, pilares y calendario"
    ],
    steps: [
      "Define pilares: 3-5 temas centrales de tu nicho (ej: 'IA para devs', 'productividad técnica', 'carrera dev').",
      "Ideación: 'Dame 10 ángulos frescos para [pilar] esta semana. Evita lo obvio'.",
      "Outline: 'Outline para artículo 1500 palabras: H2s, bullets clave, datos a verificar, CTA'.",
      "Redacción: 'Escribe intro + H2 1 + H2 2...' (por secciones, iterando). Tú verificas datos.",
      "Repurposing: 'De este artículo: hilo X 10 tweets, post LinkedIn, script Reels 60s, asunto newsletter'.",
      "Calendario: 'Genera 4 semanas de contenido: 2 artículos, 8 hilos, 4 LinkedIn, 4 Reels, 4 newsletters'."
    ],
    examplePrompt: "Mi nicho: IA para desarrolladores. Pilar: 'testing con IA'.\n- Dame 5 ángulos no obvios para esta semana\n- Outline para artículo: 'Por qué tus tests generados por IA fallan en CI'\n- Escribe intro + H2 1 (problema: mocks frágiles)\n- Repurposing: hilo X 8 tweets + post LinkedIn + script Reels 45s",
    mistakes: [
      {
        title: "Publicar sin verificar hechos",
        description: "La IA alucina cifras, citas y referencias. Verifica cada dato duro antes de publicar. 'Cita fuente para esta cifra' debe ser tu mantra."
      },
      {
        title: "No definir tu voz antes de empezar",
        description: "Sin voz, la IA escribe genérico. Da 3 ejemplos tuyos: 'Mi voz: directa, datos > opiniones, humor seco, párrafos cortos'. La IA la replica."
      },
      {
        title: "Usar IA para todo el flujo sin revisión humana",
        description: "La IA acelera, tú decides. Revisa outline, edita redacción, aprueba repurposing. El contenido sale con tu nombre, no el de la IA."
      }
    ],
    numinationHelp: "El chat de Numination gestiona tu contenido: ideación, outline, redacción por secciones, repurposing multi-formato, calendario editorial. Voz y pilares persistentes. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA optimiza para SEO (keywords, estructura, meta)?",
        answer: "Sí. 'Optimiza para keyword X: densidad natural, H2s semánticos, meta description 150 chars, FAQ schema'. La IA entrega listo para publicar."
      },
      {
        question: "¿Puedo generar imágenes/prompts para Midjourney/DALL-E?",
        answer: "Sí. 'Genera 5 prompts Midjourney v6 para ilustraciones de este artículo: estilo, composición, paleta'. La IA da prompts listos."
      },
      {
        question: "¿Funciona para video (guion, storyboard, títulos, descripciones)?",
        answer: "Sí. 'Guion YouTube 10 min: hook, intro, 3 actos, CTA, timestamps. Título CTR-alto. Descripción SEO. Tags'."
      },
      {
        question: "¿La IA me ayuda a crear un lead magnet (PDF, checklist, mini-curso)?",
        answer: "Sí. 'Genera checklist de 10 pasos para [tema] con intro, pasos accionables, CTA final. Formato Markdown para convertir a PDF'."
      }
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
    prerequisites: [
      "Definición clara del mercado: producto, géografía, segmento",
      "Acceso a fuentes públicas (web, reports gratuitos, reviews)",
      "Cuenta en Numination para dossier persistente y actualizable"
    ],
    steps: [
      "Define mercado: 'SaaS B2B de observabilidad para Kubernetes en Europa'.",
      "Sizing: 'Estima TAM/SAM/SOM con metodología bottom-up. Dame supuestos y fuentes para cada cifra'.",
      "Competidores: 'Lista top 10: pricing, positioning, features clave, reviews G2/Capterra, keywords SEO'.",
      "Tendencias: 'Señales emergentes 2024-25: funding, lanzamientos, hiring, papers, regulatory'.",
      "Síntesis: 'Matriz de oportunidad: huecos, barreras, ventana de entrada, go/no-go preliminar'."
    ],
    examplePrompt: "Mercado: plataformas de feature flagging para dev teams (SaaS B2B, global).\n- TAM/SAM/SOM con bottom-up: suposiciones y fuentes\n- Top 10 competidores: pricing, positioning, reviews G2\n- Tendencias 2024: funding, M&A, nuevas features\n- Matriz oportunidad: ¿hay hueco para entrada tardía?",
    mistakes: [
      {
        title: "Tomar cifras de la IA sin verificar en fuente primaria",
        description: "La IA inventa números de mercado. Exige: 'Para cada cifra, dame fuente (URL, informe, página)'. Verifica en Statista, Gartner, Crunchbase, web de la empresa."
      },
      {
        title: "No usar SEO como proxy de demanda",
        description: "Keywords 'feature flags' volúmenes, dificultad, intención = señal de demanda real. Pide a la IA: 'Keywords del mercado: volúmenes, intención, competidores orgánicos'."
      },
      {
        title: "Ignorar jobs-to-be-done",
        description: "Features no venden; jobs sí. Pide: 'Entrevista simulada a 3 perfiles buyer: pains, gains, current solutions, switch triggers'. La IA genera insights cualitativos."
      }
    ],
    numinationHelp: "El chat de Numination estructura research de mercado: sizing, competitive mapping, tendencias, JTBD, pricing. Exige citas y verifica. Dossier persistente y actualizable. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿La IA accede a datos de pago (Gartner, IDC, Statista)?",
        answer: "No. Solo fuentes públicas. Tú pasas extractos de reports de pago y la IA los integra en el análisis."
      },
      {
        question: "¿Puedo analizar competidores privados (sin funding público)?",
        answer: "Sí. Con señales indirectas: hiring (LinkedIn), traffic (Similarweb), reviews, SEO keywords, hiring keywords, glassdoor."
      },
      {
        question: "¿La IA hace research cualitativo (entrevistas cliente)?",
        answer: "Diseña guión y analiza transcripciones que le pases. 'Extrae pains, gains, JTBD, quotes, segmentos'. No hace las llamadas."
      },
      {
        question: "¿Puedo usar esto para validar una idea de startup antes de construir?",
        answer: "Sí. 'Valida idea: [descripción]. Dame TAM, competidores, señales de demanda, riesgos, experimentos de validación baratos'."
      }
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
    prerequisites: [
      "Interés por entender IA sin jerga innecesaria",
      "Cuenta en Numination para preguntar dudas en contexto",
      "Disposición a pedir analogías de tu dominio (cocina, código, deportes, finanzas)"
    ],
    steps: [
      "Lee la tabla de términos (abajo). Marca los que no conoces.",
      "Para cada término dudoso, pide al chat: 'Explícame [término] con analogía de [tu dominio] y ejemplo de código si aplica'.",
      "Usa el glosario como referencia: vuelve cuando veas un término nuevo en docs o papers.",
      "Profundiza: '¿Cómo se relacionan embedding, vector DB y RAG? Dame diagrama Mermaid'.",
      "Aplica: identifica qué términos afectan tu uso diario de IA (temperature, context window, tokens)."
    ],
    examplePrompt: "No entiendo 'embedding'. Explícamelo:\n1. Definición en 2 frases\n2. Analogía de cocina (soy chef)\n3. Ejemplo: 'manzana' -> vector [0.1, -0.3, 0.7...]\n4. Para qué sirve: búsqueda semántica, clustering, RAG\n5. Dime 1 error común al usar embeddings",
    mistakes: [
      {
        title: "Memorizar definiciones sin intuición",
        description: "No memorices: entiende la intuición. 'Temperature = creatividad vs determinismo' es más útil que la fórmula matemática."
      },
      {
        title: "Confundir context window con knowledge cutoff",
        description: "Context window = memoria de trabajo de la IA (cuánto 'recuerda' en la conversación). Knowledge cutoff = fecha hasta la que sabe hechos del mundo. Son cosas distintas."
      },
      {
        title: "Pensar que RAG y fine-tuning son lo mismo",
        description: "RAG = buscar en tus docs + pasar a la IA (dinámico, citable, barato). Fine-tuning = enseñar patrones a la IA (estático, internaliza patrones, caro). Son complementarios."
      }
    ],
    numinationHelp: "El chat de Numination explica cualquier término de IA en tu lenguaje, con analogías a tu dominio y ejemplos ejecutables en el Coder. Glosario vivo que crece con tus dudas.",
    faq: [
      {
        question: "¿Qué es un token exactamente?",
        answer: "Unidad de texto (~0.75 palabras en inglés, ~0.5 en español). La IA procesa y factura por tokens. 1k tokens ≈ 750 palabras EN / 500 ES."
      },
      {
        question: "Diferencia entre RAG y fine-tuning",
        answer: "RAG: buscas en tu base de conocimiento y pasas contexto a la IA (dinámico, citable, barato). Fine-tuning: entrenas el modelo con tus datos (estático, internaliza patrones, caro)."
      },
      {
        question: "¿Qué es chain-of-thought?",
        answer: "Técnica: obligas a la IA a razonar paso a paso antes de responder. Mejora lógica, matemáticas, código. 'Piensa paso a paso' en el prompt activa CoT."
      },
      {
        question: "¿Qué significa 'multimodal'?",
        answer: "La IA acepta y genera múltiples modalidades: texto, imagen, audio, video. Ej: GPT-4o ve imágenes, oye audio, genera texto. No es 'hace todo perfecto', pero integra modalidades."
      }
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
    prerequisites: [
      "Cuenta en Numination (2.000 créditos gratis)",
      "Entender que la IA no es humana: no piensa, predice tokens",
      "Saber qué es un prompt (tu mensaje) y qué es completion (respuesta)"
    ],
    steps: [
      "Entiende el flujo: tú escribes -> se añade al contexto -> LLM genera respuesta token a token -> ves streaming.",
      "Controla: system prompt (comportamiento), temperature (creatividad), context window (memoria).",
      "Úsalo bien: da contexto, pide razonamiento (CoT), verifica hechos, itera en lugar de esperar perfección.",
      "Conoce límites: alucina, no navega web (salvo tools), no ejecuta código (salvo tools), sesgo de entrenamiento.",
      "En Numination: usa proyectos para contexto de código, Coder para ejecutar, incógnito para privacidad."
    ],
    examplePrompt: "Actúa como senior React dev. Stack: Next.js 14, Tailwind, TypeScript estricto.\nContexto: migramos de pages a app router.\nTarea: revisa este componente y sugiere migración paso a paso.\nFormato: lista numerada con código antes/después.",
    mistakes: [
      {
        title: "Tratar a la IA como persona que 'sabe'",
        description: "La IA no sabe: predice tokens probables. Si le pides '¿cuál es la capital de Francia?', predice 'París' porque es lo más probable en su entrenamiento, no porque lo sepa."
      },
      {
        title: "Dar prompts vagos sin contexto",
        description: "'Arréglalo' no sirve. Da contexto: stack, archivos, error, objetivo. 'Next.js 14, app router, error hydration en layout.tsx, quiero SSR'."
      },
      {
        title: "No verificar outputs críticos",
        description: "Código, datos, decisiones importantes: siempre verifica. La IA alucina con confianza. 'Corre los tests', 'confirma la cifra en la fuente', 'revisa el diff'."
      }
    ],
    numinationHelp: "El chat de Numination = LLM + memoria persistente + proyectos (contexto código) + Coder (ejecución) + incógnito + apps nativas. 2.000 créditos gratis para probar.",
    faq: [
      {
        question: "¿El chat 'aprende' de mis conversaciones?",
        answer: "No en el sentido de entrenamiento. En Numination, el historial persiste como contexto para sesiones futuras (memoria), pero no modifica los pesos del modelo."
      },
      {
        question: "¿Por qué a veces la IA se contradice?",
        answer: "Genera token a token sin 'verdad' interna. Si el contexto es ambiguo o largo, puede contradecirse. Pide: 'Verifica coherencia con tu respuesta anterior'."
      },
      {
        question: "Diferencia entre chat web y API",
        answer: "Chat web = interfaz lista (system prompt fijo, memoria gestionada). API = tú controlas todo: system prompt, historial, temperature, tools, streaming."
      },
      {
        question: "¿Puedo usar el chat para datos sensibles?",
        answer: "Solo en modo incógnito (no guarda historial, no da contexto a proyectos). Para máximo control, usa modelos locales (Ollama)."
      }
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
    prerequisites: [
      "Entender diferencia: chat (responde) vs agente (actúa en bucle)",
      "Conocer conceptos: tool/function calling, memory, planning, ReAct",
      "Cuenta en Numination para probar agente de coding en el Coder"
    ],
    steps: [
      "Identifica componentes: LLM (cerebro) + Tools (manos) + Memoria (contexto) + Planificador (estrategia) + Loop (bucle).",
      "Niveles: 1) Chat con tools (tú pides, él ejecuta uno). 2) Agente supervisado (planifica, tú apruebas pasos). 3) Agente autónomo (objetivo alto, él itera solo).",
      "Patrones: ReAct (Reason+Act), Plan-and-Execute, Multi-agent (especialistas coordinados).",
      "Casos uso: coding agent (escribe/testea/debugea), research agent (busca/sintetiza/entrega), personal assistant (calendar/email/tasks).",
      "Riesgos: loops infinitos, acciones irreversibles, coste tokens, alucinación en tools. Guardrails: aprobación humana, timeouts, presupuestos, sandbox."
    ],
    examplePrompt: "Objetivo: 'Crea API REST en Fastify para gestión de tareas con auth JWT, tests, Docker'.\nAgente coding en Coder:\n1. Planifica: estructura, endpoints, auth, tests, Docker\n2. Ejecuta: crea archivos, escribe código, corre tests\n3. Itera: si falla test, arregla y vuelve a correr\n4. Entrega: proyecto funcional + docs\n\nTú apruebas cada paso o das autonomía total.",
    mistakes: [
      {
        title: "Dar autonomía total sin guardrails",
        description: "Agente sin límites = bucles infinitos, borrado accidental, coste descontrolado. Siempre: aprobación humana en pasos irreversibles, timeout, presupuesto tokens, sandbox."
      },
      {
        title: "No definir criterio de parada claro",
        description: "'Hazlo bonito' no es criterio. Define: 'Tests pasan', 'Build compila', 'Lighthouse > 90', '0 errores TypeScript'. Sin criterio medible, el agente no sabe cuándo parar."
      },
      {
        title: "Confundir agente con workflow (n8n, Zapier)",
        description: "Workflow = pasos fijos determinísticos. Agente = LLM decide qué tool usar y cuándo, basándose en razonamiento. Flexibilidad vs control. No son lo mismo."
      }
    ],
    numinationHelp: "El Coder de Numination con chat lateral es un agente de coding supervisado: ve código/terminal, planifica diffs/tests, tú apruebas, él aplica. Memoria de proyecto para contexto. Sandbox incluido.",
    faq: [
      {
        question: "¿Numination tiene agentes autónomos?",
        answer: "Actualmente: agente de coding supervisado (Coder + chat lateral). Agentes autónomos multi-paso en roadmap."
      },
      {
        question: "Diferencia entre agente y workflow (n8n, Zapier)?",
        answer: "Workflow = pasos fijos determinísticos. Agente = LLM decide qué herramienta usar y cuándo, basándose en razonamiento. Flexibilidad vs control."
      },
      {
        question: "¿Puedo construir mi propio agente con Numination?",
        answer: "Puedes usar el chat + Coder como base: das objetivo alto, la IA planifica y propone pasos, tú apruebas/ejecutas en el Coder. Para agentes propios, usa la API de Numination (próximamente)."
      },
      {
        question: "¿Qué herramientas (tools) puede usar un agente en Numination?",
        answer: "En el Coder: leer/escribir archivos, terminal, git, búsqueda en código, linter, tests. En roadmap: web search, API calls, database queries."
      }
    ]
  },
  {
    slug: "elegir-ia-programar",
    title: "Cómo elegir una IA para programar | Criterios y comparativa honesta",
    description: "Elige IA para programar: calidad de código, contexto de proyecto, integración (IDE, CLI, web), privacidad, coste, modelos disponibles, latencia. Preguntas clave para tu caso. Sin sesgos de marca.",
    h1: "Cómo elegir una IA para programar",
    intro: [
      "No hay 'mejor IA' universal: hay la mejor para TU caso. Criterios: 1) Calidad en TU stack (prueba con tu código real), 2) Contexto: ¿ve tu proyecto entero o solo archivo?, 3) Integración: ¿dónde programa? (IDE, CLI, web, móvil), 4) Privacidad: ¿tus datos entrenan modelos?, 5) Coste: suscripción vs créditos vs local, 6) Modelos: ¿acceso a mejores modelos (Claude, GPT-4, especializados)?.",
      "Numination Coder: contexto de proyecto completo, web + apps nativas, sin entrenamiento con tus datos, créditos por uso (2.000 gratis), modelos top accesibles."
    ],
    prerequisites: [
      "Tener código propio para probar (archivo real de tu proyecto)",
      "Definir qué valoras más: calidad, privacidad, coste, integración",
      "Cuenta en Numination para probar el Coder gratis"
    ],
    steps: [
      "Define tu prioridad: calidad código > coste, o privacidad > comodidad, o contexto proyecto > velocidad.",
      "Prueba con TU código: abre un archivo real en cada candidato. Pide: 'Refactoriza', 'Escribe tests', 'Explica este bug'. Compara.",
      "Verifica contexto: ¿la IA ve imports, tipos, configs del proyecto? ¿O alucina rutas?",
      "Comprueba integración: ¿funciona en tu IDE? ¿CLI? ¿Web? ¿Móvil? ¿Offline?",
      "Revisa privacidad y coste: ¿tus datos entrenan? ¿Suscripción fija o pay-per-use? ¿Modelo local?"
    ],
    examplePrompt: "Tengo este archivo TypeScript (pega tu código). Haz: 1) Refactor a clean architecture, 2) Añade tests Vitest, 3) Explica decisiones. Quiero ver calidad de código, si usa mi contexto y si alucina imports.",
    mistakes: [
      {
        title: "Confiar en benchmarks genéricos sin probar tu código",
        description: "Benchmarks usan problemas estándar. Tu código real tiene librerías, tipos, patrones propios. Haz 'test drive' de 30 min con tarea real antes de decidir."
      },
      {
        title: "Ignorar el contexto de proyecto",
        description: "Sin indexado de codebase, la IA alucina imports y tipos. Para codebases reales, el contexto de proyecto (indexado) es obligatorio. Verifica que el IDE lo tenga."
      },
      {
        title: "Elegir solo por precio o marca",
        description: "El mejor IA es el que se adapta a TU flujo. Prueba 30 min con tu código real: abre un archivo, pide refactor, test, explicación. Compara la experiencia real, no la landing page."
      }
    ],
    numinationHelp: "Numination Coder: contexto proyecto completo, web + apps nativas (Win/Linux/Android/iOS), privacidad (no entrenamiento), créditos por uso (2.000 gratis), modelos top. Pruébalo en chat.numination.app/coder.",
    faq: [
      {
        question: "¿Qué modelo de IA usa Numination?",
        answer: "Acceso a modelos de última generación (familia Claude, GPT-4, especializados code). Eliges según tarea: rápido/barato vs potente/caro."
      },
      {
        question: "¿Puedo usar modelo local (Ollama, LM Studio) con Numination?",
        answer: "En roadmap. Actualmente modelos en la nube para calidad y latencia óptimas sin requerir GPU local."
      },
      {
        question: "¿Hay versión enterprise/equipos?",
        answer: "En desarrollo: workspace compartido, políticas privacidad, SSO, facturación centralizada, auditoría. Contacta para early access."
      },
      {
        question: "¿Cómo comparo calidad de código entre IAs?",
        answer: "Usa el mismo archivo real en cada una. Pide: refactor, tests, explicación. Compara: ¿compila? ¿pasan tests? ¿respeta mis tipos? ¿alucina imports?"
      }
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
    prerequisites: [
      "Respuesta de IA a verificar",
      "Acceso a fuentes primarias (docs oficiales, papers, código fuente)",
      "Coder de Numination o entorno de ejecución para código",
      "Calculadora/Python para matemáticas"
    ],
    steps: [
      "Hechos (cifras, fechas, nombres): 'Cita fuente exacta (URL, paper, página)'. Verifica en fuente primaria.",
      "Código: copia al Coder, ejecuta. Si falla, pega error -> la IA arregla. Repite hasta pasar.",
      "Matemáticas: 'Genera código Python para verificar este cálculo'. Ejecuta en Coder.",
      "Referencias (papers, docs, leyes): 'Dame DOI / URL oficial / artículo exacto'. Busca en Google Scholar / web oficial.",
      "Lógica: 'Razonamiento paso a paso (Chain-of-Thought)'. Verifica cada inferencia."
    ],
    examplePrompt: "La IA dice: 'React 19 usa concurrent features por defecto'. Verifica:\n1. Busca en docs oficiales de React 19\n2. Cita la sección exacta\n3. Si no existe, corrige la afirmación",
    mistakes: [
      {
        title: "Confiar en la estructura, no en el contenido",
        description: "La IA acierta patrones, falla en detalles. Regla: confía en la estructura, verifica el contenido."
      },
      {
        title: "No ejecutar código generado",
        description: "Tests que pasan > 'te aseguro que funciona'. Para código: pide tests + ejecuta."
      },
      {
        title: "No hacer red teaming a la propia respuesta",
        description: "Pide: 'Ataca tu respuesta anterior: ¿dónde falla? ¿qué asunciones son frágiles?'. La IA encuentra sus propios huecos."
      }
    ],
    numinationHelp: "Numination Coder = sandbox de verificación instantánea. Ejecutas código, pruebas, cálculos en la terminal integrada. Chat pide CoT y citas. Verificas sin salir de la app.",
    faq: [
      {
        question: "¿La IA puede auto-verificarse?",
        answer: "Parcial. 'Critica tu respuesta anterior' ayuda, pero no sustituye verificación externa (ejecución, fuente primaria)."
      },
      {
        question: "¿Herramientas para fact-checking automático?",
        answer: "Existen (Consensus, Elicit, Perplexity con citations), pero para decisiones críticas: verificación manual en fuente primaria."
      },
      {
        question: "¿Umbral de confianza: cuándo aceptar sin verificar?",
        answer: "Tareas de bajo riesgo (ideas, borradores, refactor simple con tests). Alto riesgo (prod, legal, médico, financiero, seguridad): verifica siempre."
      },
      {
        question: "¿Cómo detecto alucinación en citas de papers?",
        answer: "Pide DOI/URL. Busca en Google Scholar. Si no existe, la IA lo inventó. 'Cita paper real sobre X' fuerza a la IA a buscar de verdad."
      }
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
    prerequisites: [
      "Clasificar tus datos: público, interno, confidencial, secreto (claves, PII, código propietario)",
      "Entender qué envías en cada prompt",
      "Cuenta en Numination para usar modo incógnito y borrado",
      "Opcional: Ollama/LM Studio para modelo 100% local"
    ],
    steps: [
      "Clasifica tus datos: público, interno, confidencial, secreto (claves, PII, código propietario).",
      "Regla: nunca pegues secretos (API keys, passwords, tokens) en chat. Usa variables de entorno / secret managers.",
      "Elige proveedor: 'no training' en términos (Numination, Anthropic API, OpenAI API enterprise). Evita chat web gratuito para datos sensibles.",
      "Usa modos efímeros: incógnito en Numination, chat temporal en otros. Sin historial = sin riesgo de fuga posterior.",
      "Para máximo control: modelos locales (Ollama, LM Studio) en tu máquina. Sin red, sin proveedor externo."
    ],
    examplePrompt: "Tengo este código con API key hardcodeada (pega código).\n1. Identifica el secreto\n2. Muestra cómo moverlo a variable de entorno\n3. Explica por qué no pegar secretos en chat con IA",
    mistakes: [
      {
        title: "Pegar secretos reales en chat con IA",
        description: "API keys, passwords, tokens, conexión BD, JWTs, claves SSH, certificados. Nunca. Usa placeholders: process.env.API_KEY. La IA entiende el patrón."
      },
      {
        title: "Creer que 'no training' = privacidad total",
        description: "'No training' evita que tus datos entrenen el modelo base. Pero el proveedor ve el prompt en inferencia (logs, subprocesadores, jurisdicción). Para datos muy sensibles, usa modelo local."
      },
      {
        title: "No revisar retención y subprocesadores",
        description: "¿Cuánto guardan logs? ¿Puedes pedir borrado? ¿Certifican borrado? ¿Subprocesadores (AWS, GCP, Azure) cumplen GDPR? Lee DPA y política de privacidad."
      }
    ],
    numinationHelp: "Numination: no entrenamiento con tus datos. Historial y proyectos tuyos (borrado bajo demanda). Modo incógnito = cero persistencia. Apps nativas sandbox. 2.000 créditos gratis.",
    faq: [
      {
        question: "¿Mis conversaciones en Numination se usan para entrenar modelos?",
        answer: "No. Explícito en términos: tus conversaciones, código, proyectos y archivos no se usan para entrenar modelos de IA."
      },
      {
        question: "¿Puedo borrar todo mi historial de golpe?",
        answer: "Sí. Ajustes > Datos > Borrar todo mi historial. O usa solo hilos incógnito para cero persistencia por diseño."
      },
      {
        question: "¿Dónde se alojan los datos de Numination?",
        answer: "Infraestructura cloud en UE (GCP/AWS EU regions). Cumplimiento GDPR. DPA disponible para empresas."
      },
      {
        question: "¿Qué pasa con mis datos si cierro la cuenta?",
        answer: "Se borran según política de retención (configurable). Puedes exportar todo antes: Ajustes > Datos > Exportar."
      }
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
    prerequisites: [
      "Cuenta en Numitation (gratis, 2.000 créditos al crear)",
      "Navegador moderno o app nativa",
      "Si no está tu duda: support@numination.app"
    ],
    steps: [
      "Lee las preguntas por categorías (abajo). Usa búsqueda del navegador (Ctrl+F) para términos clave.",
      "Si tu duda no está aquí, pregunta en el chat de Numination: la IA de soporte accede a docs y FAQ en tiempo real.",
      "Para temas de facturación/cuenta: email a facturacion@numination.app.",
      "Para bugs/feedback: botón 'Reportar' en la app o GitHub Issues (repo público).",
      "Roadmap público: numination.app/roadmap (próximas features, votos de usuarios, ETAs)."
    ],
    examplePrompt: "¿Cómo funciona la sincronización entre dispositivos en Numination?",
    mistakes: [
      {
        title: "Asumir que todo está en la FAQ",
        description: "La FAQ cubre lo frecuente. Casos edge, bugs, dudas específicas: usa el chat de soporte o email. Responden humanos en horario laboral, IA 24/7."
      },
      {
        title: "No verificar versión de la FAQ",
        description: "La FAQ se actualiza con cada release. Lee la fecha de actualización. Lo que era verdad en v1.0 puede cambiar en v1.5."
      },
      {
        title: "Confundir roadmap con promesa",
        description: "Roadmap = intención, no compromiso. Features pueden moverse, cortarse, re-priorizarse. Votos de usuarios influyen, no garantizan."
      }
    ],
    numinationHelp: "Numination une chat, Coder, proyectos, memoria y apps nativas en una cuenta. 2.000 créditos gratis. Soporte real por email y chat. Roadmap público.",
    faq: [
      {
        question: "¿Qué es Numination?",
        answer: "Plataforma que une chat con IA, editor de código con IA (Coder), proyectos con contexto, memoria persistente y apps nativas multiplataforma. Una cuenta para todo."
      },
      {
        question: "¿Cómo creo mi cuenta?",
        answer: "Entra a chat.numination.app, clic en 'Registrarse'. Email + contraseña, o GitHub/Google. Verificas email y edad (18+). Recibes 2.000 créditos gratis al instante."
      },
      {
        question: "¿Qué son los créditos?",
        answer: "Unidad de consumo de IA. Cada mensaje gasta créditos según tokens (entrada + salida). 2.000 gratis al registrarte. Se recargan comprando paquetes. No caducan."
      },
      {
        question: "¿Hay suscripción mensual?",
        answer: "No. Modelo pay-per-use: compras créditos cuando los necesitas. Sin renovación automática, sin compromiso."
      },
      {
        question: "¿En qué plataformas funciona?",
        answer: "Web (cualquier navegador), Windows (.exe), Linux (.AppImage/.deb), Android (Play Store/APK), iOS (App Store cuando esté disponible)."
      },
      {
        question: "¿Mis datos se usan para entrenar IA?",
        answer: "No. Tus conversaciones, código, proyectos y archivos no se usan para entrenar modelos."
      },
      {
        question: "¿Cómo funciona la sincronización?",
        answer: "Cuenta única. Proyectos, hilos, créditos, ajustes se sincronizan en tiempo real entre web, apps de escritorio y móvil."
      },
      {
        question: "¿Qué modelos de IA están disponibles?",
        answer: "Familia Claude (Sonnet, Opus), GPT-4o, modelos especializados code. Eliges por tarea: velocidad/coste vs potencia."
      },
      {
        question: "¿Hay límite de proyectos / hilos / archivos?",
        answer: "No hay límites duros. Límites blandos por créditos (tokens) y tamaño de contexto del modelo activo."
      },
      {
        question: "¿Puedo usar Numination offline?",
        answer: "Apps nativas: ves proyectos, archivos, historial offline. Chat y Coder requieren conexión para inferencia."
      },
      {
        question: "¿Dónde reporto bugs o pido features?",
        answer: "Botón 'Reportar' en la app, GitHub Issues, o email a soporte@numination.app. Roadmap público en numination.app/roadmap."
      }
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
    prerequisites: [
      "Navegador moderno (Chrome, Firefox, Safari, Edge)",
      "Email o cuenta GitHub para registrarte",
      "Curiosidad y disposición a probar"
    ],
    steps: [
      "Cuenta: entra a chat.numination.app, regístrate (email/GitHub). Verás 2.000 créditos en la esquina.",
      "Primer prompt: escribe 'Hola, ¿qué puedes hacer por mí?'. Lee la respuesta. No te preocupes por 'hacerlo bien'.",
      "Entiende tokens: esquina superior derecha = créditos. Cada mensaje gasta unos cuantos. 2.000 = muchas conversaciones.",
      "Descubre 3 usos: 1) 'Resumí este texto [pega texto]'. 2) 'Explícame [tema] como si tuviera 15 años'. 3) 'Ayúdame a redactar un email para [situación]'.",
      "Itera: 'Más corto', 'Más formal', 'Dame 3 opciones', 'Corrige esto'. La IA se adapta.",
      "Prueba el Coder: 'Escribe un script Python que me salude por nombre'. Ejecuta, modifica, aprende."
    ],
    examplePrompt: "No sé nada de IA. Quiero que me ayudes a organizar mi semana.\nMi input: 'Tengo reuniones lunes-miércoles 9-13h, gym martes/jueves 19h, quiero estudiar 1h/día, dormir 8h'.\nTu output: horario semanal con bloques, buffer, recordatorios.",
    mistakes: [
      {
        title: "Pensar que hay prompts 'mágicos'",
        description: "No los hay. Habla natural. Si no te entiende, reformula como lo harías con una persona."
      },
      {
        title: "No usar modo incógnito para pruebas",
        description: "Pruebas raras, datos sensibles, experimentos: usa incógnito (icono gafas). No guarda historial, no consume memoria de proyecto, desaparece al cerrar."
      },
      {
        title: "Rendirse ante la primera respuesta imperfecta",
        description: "La IA itera. 'Más corto', 'Cámbialo', 'Explícamelo de otra forma', 'Pon ejemplo'. Cada vuelta mejora. No esperes perfección en el primer tiro."
      }
    ],
    numinationHelp: "Numination te da 2.000 créditos gratis, chat natural, Coder para código, apps nativas. Sin curva de aprendizaje: hablas, la IA responde, iteras. Soporte real si te atascas.",
    faq: [
      {
        question: "¿Necesito tarjeta de crédito para registrarme?",
        answer: "No. Registro gratis con email o GitHub. 2.000 créditos instantáneos. Tarjeta solo si compras más créditos después."
      },
      {
        question: "¿Puedo romper algo probando?",
        answer: "No. El chat solo genera texto. El Coder corre en sandbox aislado. Nada afecta tu máquina ni datos reales."
      },
      {
        question: "¿Dónde pido ayuda si me quedo atascado?",
        answer: "Botón 'Ayuda' en la app -> chat de soporte (humano en horario laboral, IA 24/7). Email: soporte@numination.app."
      },
      {
        question: "¿Puedo usar Numination en mi móvil?",
        answer: "Sí. Web en navegador, app Android (Play Store/APK), iOS (App Store próximamente). Misma cuenta, sincronizado."
      }
    ]
  }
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