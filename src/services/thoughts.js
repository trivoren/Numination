/**
 * thoughts.js — Numination
 *
 * Regla de razonamiento visible: el modelo debe emitir su razonamiento
 * dentro de la etiqueta <thought> ... </thought> antes de la respuesta final.
 * El front (public/assets/js/thoughts-ui.js) parsea esas etiquetas y pinta
 * la cápsula "Thought for X seconds" + la respuesta final debajo.
 */

/** Etiquetas de apertura/cierre. Usadas en todo el módulo. */
const THOUGHT_OPEN = '<thought>';
const THOUGHT_CLOSE = '</thought>';

/**
 * Prompt de sistema que OBLIGA a la IA a usar <thought>.
 * @param {object} [opts]
 * @param {string} [opts.role='assistant'] Rol/persona del modelo.
 * @param {number} [opts.maxChars=2000] Tope de caracteres de razonamiento.
 * @returns {string}
 */
export function getThinkingPrompt(opts = {}) {
  const { role = 'assistant', maxChars = 2000 } = opts;

  return [
    `Eres ${role} de Numination. Antes de escribir cualquier respuesta final DEBES razonar en privado usando EXACTAMENTE esta estructura:`,
    '',
    `${THOUGHT_OPEN}tu razonamiento interno aquí${THOUGHT_CLOSE}`,
    `tu respuesta final aquí`,
    '',
    'REGLAS OBLIGATORIAS:',
    `1. SIEMPRE abre con ${THOUGHT_OPEN} y cierra con ${THOUGHT_CLOSE} antes de la respuesta final. Sin excepciones.`,
    '2. La etiqueta <thought> va PRIMERO: razonamiento, luego respuesta. Nunca al revés.',
    '3. Todo el razonamiento va dentro de <thought>; fuera de esa etiqueta solo va la respuesta final para el usuario.',
    '4. No anadies ni repitas etiquetas dentro de <thought> (sin anidamiento, sin comillas escapadas).',
    `5. Máximo ${maxChars} caracteres de razonamiento: sé concreto, no divagues.`,
    '6. Nunca expliques al usuario que estás usando <thought>; él solo verá la cápsula "Thought for X seconds".',
    '7. Si el tema no requiere razonamiento, igualmente usa <thought> con una línea corta (p. ej. "Respuesta directa, no requiere razonamiento").',
    '',
    `EJEMPLO:\n${THOUGHT_OPEN}El usuario pregunta 2+2. Operación directa, resultado 4.${THOUGHT_CLOSE}\n2 + 2 = 4.`,
    '',
    'Si tu salida NO incluye <thought> ... </thought> completas, se considerará inválida y se volverá a pedir.'
  ].join('\n');
}

/**
 * Parsea las etiquetas <thought> de un texto (parcial o completo).
 * Regex tolerante al stream: una etiqueta de apertura sin cerrar devuelve
 * el trozo acumulado como "open".
 *
 * @param {string} text
 * @returns {{thoughts: string[], open: string|null, answer: string, hasThoughts: boolean}}
 */
export function parseThoughts(text) {
  const result = { thoughts: [], open: null, answer: '', hasThoughts: false };
  if (typeof text !== 'string' || !text) return result;

  const tagRe = /<\/?thought\b[^>]*>/gi;
  let inThought = false;
  let current = '';
  let last = 0;
  let match;

  while ((match = tagRe.exec(text)) !== null) {
    const chunk = text.slice(last, match.index);
    const isClose = match[0][1] === '/';

    if (inThought) current += chunk;
    else result.answer += chunk;

    last = tagRe.lastIndex;

    if (isClose) {
      if (inThought) {
        result.thoughts.push(current.trim());
        current = '';
        inThought = false;
      }
    } else if (!inThought) {
      inThought = true;
      current = '';
    }
  }

  const tail = text.slice(last);
  if (inThought) {
    result.open = (current + tail).trim(); // streaming: aún no cierra
  } else {
    result.answer += tail;
  }

  result.hasThoughts = result.thoughts.length > 0 || result.open !== null;
  result.answer = result.answer.replace(/^\s+/, '');
  return result;
}

/**
 * Extrae SOLO la respuesta final (sin razonamiento).
 * @param {string} text
 * @returns {string}
 */
export function cleanThoughts(text) {
  return parseThoughts(text).answer;
}

/**
 * Fuerza el formato si el modelo no obedeció: devuelve el texto envuelto
 * en <thought> ... </thought> cuando sea necesario.
 * @param {string} text
 * @returns {string}
 */
export function enforceThoughtFormat(text) {
  if (typeof text !== 'string' || !text) return text;
  const parsed = parseThoughts(text);
  if (parsed.hasThoughts) return text;
  return `${THOUGHT_OPEN}Sin razonamiento previo; respuesta directa.${THOUGHT_CLOSE}\n${text}`;
}

export default {
  getThinkingPrompt,
  parseThoughts,
  cleanThoughts,
  enforceThoughtFormat
};
