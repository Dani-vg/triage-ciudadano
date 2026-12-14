import { describe, expect, it } from 'vitest';
import {
  capitalizarPalabras,
  limpiarTexto,
  normalizarFechaMexico,
  normalizarNombreUsuario,
  normalizarTelefono,
  quitarVacios,
} from '../normalizacion.js';

describe('Normalización antes de validar', () => {
  it('quita espacios de las orillas y deja uno solo entre palabras', () => {
    expect(limpiarTexto('  hay   un  bache ')).toBe('hay un bache');
  });
  it('usuario en minúsculas y sin espacios', () => {
    expect(normalizarNombreUsuario(' Ana Torres ')).toBe('anatorres');
  });
  it('teléfono sin espacios, guiones, paréntesis ni +52', () => {
    expect(normalizarTelefono('+52 (418) 123-4567')).toBe('4181234567');
  });
  it('nombre de contacto con mayúscula inicial en cada palabra', () => {
    expect(capitalizarPalabras('  rosa   MARÍA  pérez')).toBe('Rosa María Pérez');
  });
  it('fecha sin zona se lee en hora de México (UTC-6)', () => {
    expect(normalizarFechaMexico('2026-12-12T10:30')).toBe('2026-12-12T16:30:00.000Z');
  });
  it('fecha vacía en captura manual = ahora', () => {
    const ahora = () => new Date('2026-12-12T18:00:00Z');
    expect(normalizarFechaMexico('', { vaciaEsAhora: true, ahora })).toBe('2026-12-12T18:00:00.000Z');
    expect(normalizarFechaMexico('')).toBeUndefined();
  });
  it('fecha que no se puede leer se devuelve tal cual (la validación la rechaza)', () => {
    expect(normalizarFechaMexico('ayer en la tarde')).toBe('ayer en la tarde');
  });
  it('quita los campos opcionales vacíos', () => {
    expect(quitarVacios({ a: 'x', b: '', c: null, d: undefined, e: 0 })).toEqual({ a: 'x', e: 0 });
  });
});
