import { describe, expect, it } from 'vitest';
import { validarElementoCatalogo } from '../catalogos.js';

const contexto = {
  catalogos: {
    colonias: [{ id: 'col-centro', nombre: 'Centro', activa: true }],
    areas: [{ id: 'area-agua', nombre: 'Agua Potable', activa: true }],
    categorias: [{ id: 'bache', nombre: 'Bache', activa: true }],
    jerga: [{ id: 'j1', termino: 'hoyo', equivalente: 'bache', activa: true }],
  },
};
const errores = (tipo, datos) => validarElementoCatalogo(tipo, datos, contexto).errores;

describe('Reglas de los catálogos', () => {
  it('colonias', () => {
    expect(errores('colonias', { nombre: 'San Antonio' })).toEqual({});
    expect(errores('colonias', { nombre: 'centro' }).nombre).toBe('Ya existe una colonia con ese nombre');
    expect(errores('colonias', { nombre: '' }).nombre).toBe('Escribe el nombre de la colonia');
  });
  it('vías', () => {
    expect(errores('vias', { nombre: 'Av. Hidalgo', coloniaId: 'col-centro', tipo: 'primaria' })).toEqual({});
    const malos = errores('vias', { nombre: 'Av', coloniaId: 'col-x', tipo: 'avenida' });
    expect(malos).toEqual({
      nombre: 'El nombre debe tener entre 3 y 80 letras',
      coloniaId: 'Elige una colonia de la lista',
      tipo: 'Elige si la calle es primaria o secundaria',
    });
  });
  it('categorías', () => {
    expect(errores('categorias', { nombre: 'Árbol caído', areaId: 'area-agua' })).toEqual({});
    expect(errores('categorias', { nombre: 'BACHE' }).nombre).toBe('Ya existe una categoría con ese nombre');
  });
  it('áreas', () => {
    expect(errores('areas', { nombre: 'Parques y Jardines' })).toEqual({});
    expect(errores('areas', { nombre: 'Agua potable' }).nombre).toBe('Ya existe un área con ese nombre');
  });
  it('jerga', () => {
    expect(errores('jerga', { termino: 'chorreadero', equivalente: 'fuga' })).toEqual({});
    expect(errores('jerga', { termino: 'Hoyo', equivalente: 'bache' }).termino).toBe('Esa palabra ya está registrada');
    expect(errores('jerga', { termino: 'bache' }).equivalente).toBe('Escribe qué significa');
  });
});
