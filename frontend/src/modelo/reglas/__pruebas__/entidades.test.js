import { describe, expect, it } from 'vitest';
import { crearFolio, normalizarReporte } from '../../entidades/reporte.js';
import { validarEvento } from '../../entidades/evento.js';
import { validarNotificacion } from '../../entidades/notificacion.js';
import { normalizarUsuario } from '../../entidades/usuario.js';

describe('Entidades', () => {
  it('folio con formato REP-2026-0001', () => {
    expect(crearFolio(2026, 1)).toBe('REP-2026-0001');
  });
  it('los id siempre son texto (compatibles con MongoDB)', () => {
    expect(normalizarReporte({ _id: 123 }).id).toBe('123');
  });
  it('el usuario nunca lleva contraseña y solo el responsable lleva área', () => {
    const usuario = normalizarUsuario({ id: 'u', rol: 'capturista', areaId: 'area-agua', contrasena: 'x1x1x1' });
    expect(usuario).not.toHaveProperty('contrasena');
    expect(usuario.areaId).toBeNull();
  });
  it('evento', () => {
    const evento = { reporteId: 'r1', tipo: 'turno', fecha: '2026-12-12T10:00:00Z', autor: { tipo: 'ia' } };
    expect(validarEvento(evento).valido).toBe(true);
    expect(validarEvento({ ...evento, tipo: 'borrado' }).valido).toBe(false);
  });
  it('notificación', () => {
    const aviso = { areaDestino: 'area-agua', folio: 'REP-2026-0001', prioridad: 'alta', fecha: '2026-12-12T10:00:00Z' };
    expect(validarNotificacion(aviso).valido).toBe(true);
    expect(validarNotificacion({ ...aviso, prioridad: 'urgente' }).valido).toBe(false);
  });
});
