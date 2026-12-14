import { describe, expect, it } from 'vitest';
import { ROLES } from '../../../../modelo/entidades/constantes.js';
import { destinoInicial, destinoTrasEntrar, pantallaDeRuta, pantallasPermitidas, PANTALLAS, puedeEditar, puedeVer, tieneRol } from '../permisos.js';

// La tabla del agente Autenticación, escrita tal cual: ✓ = ve, · = no ve.
const TABLA = {
  //               admin  super  captu  resp   audit
  inicio:        [1, 1, 1, 0, 1],
  nuevoReporte:  [1, 0, 1, 0, 0],
  bandeja:       [1, 1, 1, 1, 0],
  validaciones:  [1, 1, 0, 0, 0],
  reportes:      [1, 1, 1, 0, 1],
  mapa:          [1, 1, 0, 0, 1],
  catalogos:     [1, 0, 0, 0, 0],
  reglas:        [1, 1, 0, 0, 1],
  bitacora:      [1, 1, 0, 0, 1],
  usuarios:      [1, 0, 0, 0, 0],
  configuracion: [1, 1, 1, 1, 1],
};

describe('Permisos por pantalla', () => {
  it('coinciden con la tabla del agente para los 5 roles', () => {
    expect(Object.keys(PANTALLAS).sort()).toEqual(Object.keys(TABLA).sort());
    for (const [pantalla, fila] of Object.entries(TABLA)) {
      ROLES.forEach((rol, i) => expect([pantalla, rol, puedeVer(rol, pantalla)]).toEqual([pantalla, rol, fila[i] === 1]));
    }
  });

  it('reglas: solo el administrador edita; supervisor y auditor solo ven', () => {
    expect(puedeEditar('administrador', 'reglas')).toBe(true);
    expect(puedeEditar('supervisor', 'reglas')).toBe(false);
    expect(puedeEditar('auditor', 'reglas')).toBe(false);
    expect(puedeEditar('capturista', 'nuevoReporte')).toBe(true);
  });

  it('sin usuario, con rol desconocido o pantalla desconocida se niega', () => {
    expect(puedeVer(null, 'inicio')).toBe(false);
    expect(puedeVer('invitado', 'configuracion')).toBe(false);
    expect(puedeVer('administrador', 'noExiste')).toBe(false);
    expect(tieneRol(undefined, 'administrador')).toBe(false);
  });

  it('tieneRol acepta usuario o rol, y varios roles', () => {
    expect(tieneRol({ rol: 'auditor' }, 'supervisor', 'auditor')).toBe(true);
    expect(tieneRol('capturista', ['administrador', 'capturista'])).toBe(true);
    expect(tieneRol('capturista', 'administrador')).toBe(false);
  });

  it('las rutas coinciden con las de Navegación', () => {
    expect(pantallaDeRuta('/')).toBe('inicio');
    expect(pantallaDeRuta('/reportes/nuevo')).toBe('nuevoReporte');
    expect(pantallaDeRuta('/reportes')).toBe('reportes');
    expect(pantallaDeRuta('/reportes/abc123')).toBe('reportes');
    expect(pantallaDeRuta('/usuarios/')).toBe('usuarios');
    expect(pantallaDeRuta('/bandeja?estado=turnado')).toBe('bandeja');
    expect(pantallaDeRuta('/otra')).toBeNull();
  });

  it('el responsable de área llega a su bandeja; los demás al Inicio', () => {
    expect(destinoInicial({ rol: 'responsableArea' })).toBe('/bandeja');
    for (const rol of ['administrador', 'supervisor', 'capturista', 'auditor']) expect(destinoInicial(rol)).toBe('/');
  });

  it('tras entrar regresa a la página pedida solo si la puede ver y es de este sitio', () => {
    expect(destinoTrasEntrar('capturista', '/reportes/nuevo')).toBe('/reportes/nuevo');
    expect(destinoTrasEntrar('capturista', '/usuarios')).toBe('/');
    expect(destinoTrasEntrar('responsableArea', '/')).toBe('/bandeja');
    expect(destinoTrasEntrar('administrador', '//sitio-externo.com')).toBe('/');
    expect(destinoTrasEntrar('administrador', 'https://sitio-externo.com')).toBe('/');
    expect(destinoTrasEntrar('administrador', '/acceso')).toBe('/');
  });

  it('el menú recibe solo las pantallas permitidas, en orden', () => {
    expect(pantallasPermitidas('responsableArea').map((p) => p.id)).toEqual(['bandeja', 'configuracion']);
    expect(pantallasPermitidas('administrador')).toHaveLength(11);
  });
});
