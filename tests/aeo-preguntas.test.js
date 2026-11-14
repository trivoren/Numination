import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const bankPath = 'content/aeo-preguntas.json';

describe('AEO banco de preguntas', () => {
  it('existe el archivo content/aeo-preguntas.json', () => {
    assert.doesNotThrow(() => readFileSync(bankPath, 'utf8'));
  });

  it('es JSON válido', () => {
    const content = readFileSync(bankPath, 'utf8');
    assert.doesNotThrow(() => JSON.parse(content));
  });

  it('tiene versión y fecha de creación', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    assert.ok(bank.version);
    assert.ok(bank.fecha_creacion);
  });

  it('tiene al menos una pregunta', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    assert.ok(Array.isArray(bank.preguntas));
    assert.ok(bank.preguntas.length > 0);
  });

  it('cada pregunta tiene todos los campos requeridos', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    const camposRequeridos = [
      'id', 'pregunta', 'intencion', 'pagina_objetivo',
      'fuente_pregunta', 'fuente_dato', 'fecha_verificacion',
      'estado', 'respuesta_corta', 'respuesta_ampliada'
    ];
    for (const p of bank.preguntas) {
      for (const campo of camposRequeridos) {
        assert.ok(p[campo], `Falta campo ${campo} en pregunta ${p.id}`);
      }
    }
  });

  it('cada respuesta corta tiene fecha de verificación', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    for (const p of bank.preguntas) {
      assert.ok(p.respuesta_corta.includes('Verificado:'), `Pregunta ${p.id} sin fecha de verificación`);
    }
  });

  it('cada respuesta corta no está vacía', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    for (const p of bank.preguntas) {
      assert.ok(p.respuesta_corta.trim().length > 0, `Pregunta ${p.id} respuesta corta vacía`);
    }
  });

  it('cada respuesta ampliada no está vacía', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    for (const p of bank.preguntas) {
      assert.ok(p.respuesta_ampliada.trim().length > 0, `Pregunta ${p.id} respuesta ampliada vacía`);
    }
  });

  it('cada ID de pregunta es único', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    const ids = bank.preguntas.map(p => p.id);
    assert.ok(new Set(ids).size === ids.length, 'IDs duplicados');
  });

  it('los estados son válidos', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    const estadosValidos = ['propuesta', 'verificada', 'publicada', 'obsoleta'];
    for (const p of bank.preguntas) {
      assert.ok(estadosValidos.includes(p.estado), `Estado inválido en ${p.id}: ${p.estado}`);
    }
  });

  it('las intenciones son válidas', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    const intencionesValidas = ['informativa', 'comparativa', 'precio', 'uso', 'privacidad', 'soporte'];
    for (const p of bank.preguntas) {
      assert.ok(intencionesValidas.includes(p.intencion), `Intención inválida en ${p.id}: ${p.intencion}`);
    }
  });

  it('no hay superlativos sin criterio en respuestas cortas', () => {
    const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
    const superlativos = ['mejor', 'peor', 'superior', 'inferior', 'siempre', 'nunca'];
    for (const p of bank.preguntas) {
      const respuesta = p.respuesta_corta.toLowerCase();
      for (const s of superlativos) {
        assert.ok(
          !respuesta.match(new RegExp(`(la|el|los|las) ${s}( |,|\\.)`)),
          `Pregunta ${p.id} tiene superlativo sin criterio: ${s}`
        );
      }
    }
  });
});
