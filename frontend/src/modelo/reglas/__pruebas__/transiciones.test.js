import { describe, expect, it } from 'vitest';
import { ACTOR_IA, estadosPermitidos, evaluarCorreccion, evaluarTransicion } from '../transiciones.js';

const supervisor = { tipo: 'persona', id: 's', nombre: 'S', rol: 'supervisor' };
const capturista = { tipo: 'persona', id: 'c', nombre: 'C', rol: 'capturista' };
const auditor = { tipo: 'persona', id: 'a', nombre: 'A', rol: 'auditor' };
const responsableAgua = { tipo: 'persona', id: 'r', nombre: 'R', rol: 'responsableArea', areaId: 'area-agua' };
const reporte = (cambios) => ({ estado: 'clasificado', prioridad: 'media', requiereRevisionHumana: false, areaId: 'area-agua', ...cambios });

describe('Estados del reporte y transiciones', () => {
  it('NINGÚN reporte de prioridad alta se turna sin una persona', () => {
    const alta = reporte({ prioridad: 'alta' });
    expect(evaluarTransicion(alta, 'turnado', ACTOR_IA).permitido).toBe(false);
    expect(evaluarTransicion(alta, 'turnado', capturista).permitido).toBe(false);
    expect(evaluarTransicion(alta, 'turnado', supervisor).permitido).toBe(false);
    expect(evaluarTransicion(alta, 'pendienteValidacion', ACTOR_IA).permitido).toBe(true);
    const pendiente = reporte({ prioridad: 'alta', estado: 'pendienteValidacion' });
    expect(evaluarTransicion(pendiente, 'turnado', ACTOR_IA).permitido).toBe(false);
    expect(evaluarTransicion(pendiente, 'turnado', capturista).razon).toBe(
      'Solo el supervisor o el administrador pueden confirmar los reportes de prioridad alta',
    );
    expect(evaluarTransicion(pendiente, 'turnado', supervisor).permitido).toBe(true);
  });

  it('la IA clasifica y turna lo que no tiene dudas', () => {
    expect(evaluarTransicion(reporte({ estado: 'recibido' }), 'clasificado', ACTOR_IA).permitido).toBe(true);
    expect(evaluarTransicion(reporte({ estado: 'recibido' }), 'clasificado', capturista).permitido).toBe(false);
    expect(evaluarTransicion(reporte(), 'turnado', ACTOR_IA).permitido).toBe(true);
    expect(evaluarTransicion(reporte({ requiereRevisionHumana: true }), 'turnado', ACTOR_IA).permitido).toBe(false);
  });

  it('una persona turna los casos que requieren revisión humana', () => {
    const dudoso = reporte({ requiereRevisionHumana: true });
    expect(evaluarTransicion(dudoso, 'turnado', capturista).permitido).toBe(true);
    expect(evaluarTransicion(dudoso, 'turnado', auditor).permitido).toBe(false);
    expect(evaluarTransicion({ ...dudoso, areaId: null }, 'turnado', capturista).razon).toBe(
      'Primero elige el área que debe atenderlo',
    );
  });

  it('el responsable solo atiende los de su área', () => {
    expect(evaluarTransicion(reporte({ estado: 'turnado' }), 'enAtencion', responsableAgua).permitido).toBe(true);
    expect(
      evaluarTransicion(reporte({ estado: 'turnado', areaId: 'area-bacheo' }), 'enAtencion', responsableAgua).permitido,
    ).toBe(false);
    expect(evaluarTransicion(reporte({ estado: 'enAtencion' }), 'atendido', responsableAgua).permitido).toBe(true);
    expect(evaluarTransicion(reporte({ estado: 'turnado' }), 'enAtencion', supervisor).permitido).toBe(false);
  });

  it('cerrar: supervisor o administrador', () => {
    expect(evaluarTransicion(reporte({ estado: 'atendido' }), 'cerrado', supervisor).permitido).toBe(true);
    expect(evaluarTransicion(reporte({ estado: 'atendido' }), 'cerrado', responsableAgua).permitido).toBe(false);
  });

  it('cambios fuera de la tabla se explican', () => {
    expect(evaluarTransicion(reporte({ estado: 'turnado' }), 'cerrado', supervisor).razon).toBe(
      'Un reporte "Turnado" no puede pasar a "Cerrado"',
    );
    expect(evaluarTransicion(reporte({ estado: 'cerrado' }), 'turnado', supervisor).razon).toBe(
      'El reporte está cerrado y ya no se puede cambiar',
    );
  });

  it('estados permitidos para la Bandeja', () => {
    expect(estadosPermitidos(reporte({ estado: 'turnado' }), responsableAgua)).toEqual(['enAtencion']);
    expect(estadosPermitidos(reporte({ estado: 'turnado' }), capturista)).toEqual([]);
  });

  it('corregir: cualquier momento antes de cerrar, solo capturista, supervisor o administrador', () => {
    expect(evaluarCorreccion(reporte({ estado: 'enAtencion' }), capturista).permitido).toBe(true);
    expect(evaluarCorreccion(reporte({ estado: 'cerrado' }), capturista).permitido).toBe(false);
    expect(evaluarCorreccion(reporte(), auditor).permitido).toBe(false);
  });
});
