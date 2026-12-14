import { describe, expect, it, vi } from 'vitest';
import { ahoraParaCampo, inicioPeriodo } from '../fechas.js';
import { mover, textoAccion, textoHecho } from '../movimientos.js';

// 12 dic 2026, 03:00 UTC = 11 dic 2026, 21:00 en México.
const AHORA = Date.UTC(2026, 11, 12, 3, 0);

describe('fechas en hora de México', () => {
  it('"hoy" empieza a la medianoche de México, no de UTC', () => {
    expect(inicioPeriodo('hoy', AHORA)).toBe('2026-12-11T06:00:00.000Z');
  });
  it('"7d" incluye hoy y los seis días anteriores', () => {
    expect(inicioPeriodo('7d', AHORA)).toBe('2026-12-05T06:00:00.000Z');
  });
  it('el campo de fecha y hora muestra la hora local', () => {
    expect(ahoraParaCampo(AHORA)).toBe('2026-12-11T21:00');
  });
});

describe('movimientos', () => {
  const casos = () => ({
    validarReporte: vi.fn(async () => 'validado'),
    turnarReporte: vi.fn(async () => 'turnado'),
    cambiarEstadoReporte: vi.fn(async () => 'cambiado'),
  });

  it('confirmar uno de prioridad alta usa validarReporte', async () => {
    const c = casos();
    await mover(c, { id: 'r1', estado: 'pendienteValidacion' }, 'turnado');
    expect(c.validarReporte).toHaveBeenCalledWith('r1');
    expect(c.turnarReporte).not.toHaveBeenCalled();
  });
  it('turnar uno ya revisado usa turnarReporte', async () => {
    const c = casos();
    await mover(c, { id: 'r2', estado: 'clasificado' }, 'turnado');
    expect(c.turnarReporte).toHaveBeenCalledWith('r2');
  });
  it('los demás cambios usan cambiarEstadoReporte con la nota', async () => {
    const c = casos();
    await mover(c, { id: 'r3', estado: 'turnado' }, 'enAtencion', 'voy en camino');
    expect(c.cambiarEstadoReporte).toHaveBeenCalledWith('r3', 'enAtencion', 'voy en camino');
  });
  it('los textos hablan como personas', () => {
    expect(textoAccion({ estado: 'pendienteValidacion' }, 'turnado')).toBe('Confirmar y turnar');
    expect(textoAccion({ estado: 'clasificado' }, 'turnado')).toBe('Turnar al área');
    expect(textoAccion({ estado: 'enAtencion' }, 'atendido')).toBe('Ya se atendió');
    expect(textoHecho({ folio: 'TC-1' }, 'turnado', 'Agua Potable')).toBe('TC-1 se turnó a Agua Potable');
  });
});
