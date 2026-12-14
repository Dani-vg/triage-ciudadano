import { describe, expect, it } from 'vitest';
import { validarVersionReglas } from '../reglaPrioridad.js';

const categorias = [
  { id: 'fugaAgua', nombre: 'Fuga de agua', activa: true },
  { id: 'alumbrado', nombre: 'Alumbrado', activa: true },
];
const contexto = { catalogos: { categorias } };

describe('Reglas de la tabla de prioridad', () => {
  it('una tabla completa es válida', () => {
    const filas = [
      { categoria: 'fugaAgua', tipoVia: 'cualquiera', prioridad: 'alta' },
      { categoria: 'alumbrado', tipoVia: 'primaria', prioridad: 'alta' },
      { categoria: 'alumbrado', tipoVia: 'secundaria', prioridad: 'media' },
    ];
    expect(validarVersionReglas(filas, 'Versión de prueba', contexto).valido).toBe(true);
  });
  it('falta una categoría por cubrir', () => {
    const filas = [
      { categoria: 'fugaAgua', tipoVia: 'cualquiera', prioridad: 'alta' },
      { categoria: 'alumbrado', tipoVia: 'primaria', prioridad: 'alta' },
    ];
    expect(validarVersionReglas(filas, 'Versión de prueba', contexto).errores.filas).toBe(
      'Falta la prioridad de: Alumbrado',
    );
  });
  it('filas repetidas, prioridad inválida y sin descripción', () => {
    const filas = [
      { categoria: 'fugaAgua', tipoVia: 'cualquiera', prioridad: 'alta' },
      { categoria: 'fugaAgua', tipoVia: 'cualquiera', prioridad: 'urgente' },
    ];
    const { errores } = validarVersionReglas(filas, '', contexto);
    expect(errores.descripcion).toBe('Escribe qué cambió en esta versión');
    expect(errores['filas.1.prioridad']).toBe('Elige una prioridad: alta, media o baja');
    expect(errores.filas).toBe('Hay dos filas para la misma categoría y tipo de calle');
  });
  it('una tabla vacía no es válida', () => {
    expect(validarVersionReglas([], 'Sin filas').errores.filas).toBe('La tabla necesita al menos una fila');
  });
});
