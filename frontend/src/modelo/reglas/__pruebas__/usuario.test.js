import { describe, expect, it } from 'vitest';
import { validarContrasena, validarInicioSesion, validarUsuario } from '../usuario.js';

const valido = { nombre: 'Ana Torres', usuario: 'ana.torres', contrasena: 'clave123', rol: 'capturista', esNuevo: true };
const errorDe = (campo, cambios, contexto) => validarUsuario({ ...valido, ...cambios }, contexto).errores[campo];
const contexto = {
  catalogos: { areas: [{ id: 'area-agua', activa: true }] },
  usuarios: [{ id: 'u1', usuario: 'admin' }],
};

describe('Reglas del formulario Usuario', () => {
  it('un usuario correcto no tiene errores', () => {
    expect(validarUsuario(valido, contexto).valido).toBe(true);
  });
  it('nombre', () => {
    expect(errorDe('nombre', { nombre: 'Luis Ortega' })).toBeUndefined();
    expect(errorDe('nombre', { nombre: 'Al' })).toBe('Escribe el nombre completo');
  });
  it('usuario: largo, caracteres y repetido', () => {
    expect(errorDe('usuario', { usuario: 'Ana_2' })).toBeUndefined(); // se pasa a minúsculas
    expect(errorDe('usuario', { usuario: 'an' })).toBe('El usuario debe tener entre 3 y 30 caracteres');
    expect(errorDe('usuario', { usuario: 'ana-torres' })).toBe(
      'El usuario solo puede llevar letras, números, punto o guion bajo',
    );
    expect(errorDe('usuario', { usuario: 'ADMIN' }, contexto)).toBe('Ese usuario ya existe');
  });
  it('contraseña: obligatoria al crear, largo y letras con números', () => {
    expect(errorDe('contrasena', { contrasena: 'segura99' })).toBeUndefined();
    expect(errorDe('contrasena', { contrasena: '' })).toBe('Escribe una contraseña');
    expect(errorDe('contrasena', { contrasena: 'a1' })).toBe('La contraseña debe tener al menos 6 caracteres');
    expect(errorDe('contrasena', { contrasena: 'solotexto' })).toBe('La contraseña necesita letras y números');
    expect(errorDe('contrasena', { contrasena: '', esNuevo: false })).toBeUndefined();
  });
  it('rol', () => {
    expect(errorDe('rol', { rol: 'auditor' })).toBeUndefined();
    expect(errorDe('rol', { rol: 'jefe' })).toBe('Elige un rol');
  });
  it('área: obligatoria solo para el responsable de área', () => {
    expect(errorDe('areaId', { rol: 'responsableArea', areaId: 'area-agua' }, contexto)).toBeUndefined();
    expect(errorDe('areaId', { rol: 'responsableArea' })).toBe('El responsable necesita un área');
    expect(errorDe('areaId', { rol: 'capturista' })).toBeUndefined();
  });
  it('cambio de contraseña', () => {
    expect(validarContrasena('nueva2026').valido).toBe(true);
    expect(validarContrasena('corta').valido).toBe(false);
  });
});

describe('Reglas del inicio de sesión', () => {
  it('usuario y contraseña obligatorios', () => {
    expect(validarInicioSesion({ usuario: 'admin', contrasena: 'x' }).valido).toBe(true);
    const resultado = validarInicioSesion({ usuario: '  ', contrasena: '' });
    expect(resultado.errores).toEqual({ usuario: 'Escribe tu usuario', contrasena: 'Escribe tu contraseña' });
  });
});
