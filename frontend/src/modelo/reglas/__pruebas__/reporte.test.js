import { describe, expect, it } from 'vitest';
import {
  validarCampoNuevoReporte,
  validarCorreccion,
  validarMotivo,
  validarNuevoReporte,
  validarReasignacion,
} from '../reporte.js';

const ahora = () => new Date('2026-12-12T18:00:00Z');
const catalogos = {
  colonias: [
    { id: 'col-a', activa: true },
    { id: 'col-b', activa: true },
    { id: 'col-inactiva', activa: false },
  ],
  vias: [
    { id: 'via-a', coloniaId: 'col-a', activa: true },
    { id: 'via-b', coloniaId: 'col-b', activa: true },
  ],
  areas: [{ id: 'area-agua', activa: true }],
  categorias: [{ id: 'bache', activa: true }],
};
const valido = {
  canal: 'whatsapp',
  fechaReporte: '2026-12-12T10:00',
  coloniaId: 'col-a',
  viaId: 'via-a',
  referencia: 'Frente a la escuela',
  descripcion: 'Hay una fuga de agua muy grande',
  contactoNombre: 'rosa martínez',
  contactoTelefono: '418 123 4567',
  foto: { nombre: 'foto.jpg', tipo: 'image/jpeg', tamano: 1024 },
};
const errorDe = (campo, cambios, contexto = { ahora }) =>
  validarNuevoReporte({ ...valido, ...cambios }, contexto).errores[campo];

describe('Reglas del formulario Nuevo reporte', () => {
  it('un reporte completo y correcto no tiene errores', () => {
    expect(validarNuevoReporte(valido, { ahora, catalogos }).valido).toBe(true);
  });

  it('reporta todos los campos inválidos a la vez', () => {
    const resultado = validarNuevoReporte({}, { ahora });
    expect(Object.keys(resultado.errores).sort()).toEqual(['canal', 'coloniaId', 'descripcion', 'fechaReporte']);
  });

  it('canal', () => {
    expect(errorDe('canal', { canal: 'messenger' })).toBeUndefined();
    expect(errorDe('canal', { canal: 'correo' })).toBe('Elige por dónde llegó el reporte');
  });

  it('fechaReporte', () => {
    expect(errorDe('fechaReporte', { fechaReporte: '2026-12-01T09:00' })).toBeUndefined();
    expect(errorDe('fechaReporte', { fechaReporte: 'mañana' })).toBe('La fecha no es válida');
    expect(errorDe('fechaReporte', { fechaReporte: '2026-12-13T10:00' })).toBe('La fecha no puede ser futura');
    expect(errorDe('fechaReporte', { fechaReporte: '2026-11-01T10:00' })).toBe('La fecha es de hace más de 30 días');
    expect(errorDe('fechaReporte', { fechaReporte: '' })).toBe('Escribe la fecha y hora del reporte');
  });

  it('fechaReporte vacía en captura manual se vuelve "ahora"', () => {
    expect(errorDe('fechaReporte', { canal: 'manual', fechaReporte: '' })).toBeUndefined();
  });

  it('coloniaId', () => {
    expect(errorDe('coloniaId', { coloniaId: 'col-b', viaId: 'via-b' }, { ahora, catalogos })).toBeUndefined();
    expect(errorDe('coloniaId', { coloniaId: '' })).toBe('Elige una colonia de la lista');
    expect(errorDe('coloniaId', { coloniaId: 'col-inactiva', viaId: undefined }, { ahora, catalogos })).toBe(
      'Elige una colonia de la lista',
    );
  });

  it('viaId', () => {
    expect(errorDe('viaId', { viaId: '' }, { ahora, catalogos })).toBeUndefined();
    expect(errorDe('viaId', { viaId: 'via-b' }, { ahora, catalogos })).toBe('Esa calle no está en la colonia elegida');
    expect(errorDe('viaId', { viaId: 'via-x' }, { ahora, catalogos })).toBe('Elige una calle de la lista');
  });

  it('referencia', () => {
    expect(errorDe('referencia', { referencia: 'Esquina' })).toBeUndefined();
    expect(errorDe('referencia', { referencia: 'ab' })).toBe('La referencia debe tener entre 3 y 150 letras');
  });

  it('descripcion', () => {
    expect(errorDe('descripcion', { descripcion: 'Bache en la calle' })).toBeUndefined();
    expect(errorDe('descripcion', { descripcion: 'Bache' })).toBe('Describe el problema con al menos 10 letras');
    expect(errorDe('descripcion', { descripcion: 'Baches grandes' })).toBe('Describe el problema con al menos 3 palabras');
    expect(errorDe('descripcion', { descripcion: 'a '.repeat(600) })).toBe('La descripción puede tener máximo 1000 letras');
  });

  it('contactoNombre', () => {
    expect(errorDe('contactoNombre', { contactoNombre: 'José Pérez' })).toBeUndefined();
    expect(errorDe('contactoNombre', { contactoNombre: 'Jose 123' })).toBe('El nombre solo puede llevar letras');
    expect(errorDe('contactoNombre', { contactoNombre: 'J' })).toBe('El nombre debe tener entre 2 y 80 letras');
  });

  it('contactoTelefono', () => {
    expect(errorDe('contactoTelefono', { contactoTelefono: '+52 418-123-4567' })).toBeUndefined();
    expect(errorDe('contactoTelefono', { contactoTelefono: '12345' })).toBe('El teléfono debe tener 10 números');
  });

  it('foto', () => {
    expect(errorDe('foto', { foto: { tipo: 'image/webp', tamano: 1000 } })).toBeUndefined();
    expect(errorDe('foto', { foto: { tipo: 'application/pdf', tamano: 1000 } })).toBe(
      'La foto debe ser JPG, PNG o WEBP de máximo 5 MB',
    );
    expect(errorDe('foto', { foto: { tipo: 'image/png', tamano: 6 * 1024 * 1024 } })).toBe(
      'La foto debe ser JPG, PNG o WEBP de máximo 5 MB',
    );
  });

  it('se puede validar un solo campo al salir de él', () => {
    expect(validarCampoNuevoReporte('contactoTelefono', { contactoTelefono: '123' })).toBe(
      'El teléfono debe tener 10 números',
    );
  });
});

describe('Corrección, reasignación y motivo', () => {
  it('corregir pide motivo y al menos un cambio', () => {
    expect(validarCorreccion({ prioridad: 'baja' }, 'Es un bache pequeño').valido).toBe(true);
    expect(validarCorreccion({ prioridad: 'baja' }, '').errores.motivo).toBe('Escribe el motivo del cambio');
    expect(validarCorreccion({}, 'Motivo suficiente').errores.categoria).toBe('Elige qué quieres corregir');
    expect(validarCorreccion({ prioridad: 'urgente' }, 'Motivo suficiente').errores.prioridad).toBe(
      'Elige una prioridad: alta, media o baja',
    );
  });
  it('la categoría corregida debe existir en el catálogo', () => {
    expect(validarCorreccion({ categoria: 'bache' }, 'Motivo suficiente', { catalogos }).valido).toBe(true);
    expect(validarCorreccion({ categoria: 'gatos' }, 'Motivo suficiente', { catalogos }).errores.categoria).toBe(
      'Elige una categoría de la lista',
    );
  });
  it('reasignar pide un área existente y motivo', () => {
    expect(validarReasignacion('area-agua', 'No es de bacheo', { catalogos }).valido).toBe(true);
    expect(validarReasignacion('area-x', 'No es de bacheo', { catalogos }).errores.areaId).toBe(
      'Elige el área que debe atenderlo',
    );
  });
  it('motivo', () => {
    expect(validarMotivo('Le toca a otra área').valido).toBe(true);
    expect(validarMotivo('no').errores.motivo).toBe('El motivo debe tener al menos 5 letras');
  });
});
