import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearTemporizadorInactividad } from '../inactividad.js';

const MIN = 60 * 1000;

describe('Cierre por inactividad', () => {
  let alAvisar;
  let alVencer;
  let t;
  beforeEach(() => {
    vi.useFakeTimers();
    alAvisar = vi.fn();
    alVencer = vi.fn();
    t = crearTemporizadorInactividad({ alAvisar, alVencer });
    t.iniciar();
  });
  afterEach(() => {
    t.detener();
    vi.useRealTimers();
  });

  it('avisa al minuto 14 y cierra al 15', () => {
    vi.advanceTimersByTime(14 * MIN - 1);
    expect(alAvisar).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(alAvisar).toHaveBeenCalledWith(MIN);
    expect(alVencer).not.toHaveBeenCalled();
    vi.advanceTimersByTime(MIN);
    expect(alVencer).toHaveBeenCalledTimes(1);
  });

  it('la actividad reinicia la cuenta', () => {
    vi.advanceTimersByTime(10 * MIN);
    t.actividad();
    vi.advanceTimersByTime(10 * MIN);
    expect(alAvisar).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5 * MIN);
    expect(alVencer).toHaveBeenCalledTimes(1);
  });

  it('durante el aviso, mover el ratón no basta: hay que pulsar "Seguir conectado"', () => {
    vi.advanceTimersByTime(14 * MIN);
    t.actividad();
    vi.advanceTimersByTime(MIN);
    expect(alVencer).toHaveBeenCalledTimes(1);
  });

  it('"Seguir conectado" da otros 15 minutos', () => {
    vi.advanceTimersByTime(14 * MIN + 30 * 1000);
    t.seguir();
    expect(t.avisando()).toBe(false);
    vi.advanceTimersByTime(14 * MIN - 1);
    expect(alVencer).not.toHaveBeenCalled();
    expect(alAvisar).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(MIN + 1);
    expect(alVencer).toHaveBeenCalledTimes(1);
  });

  it('si la pestaña estuvo dormida más de 15 minutos, al volver se cierra de inmediato', () => {
    vi.setSystemTime(Date.now() + 20 * MIN); // el reloj avanza sin que corran los temporizadores
    t.revisar();
    expect(alVencer).toHaveBeenCalledTimes(1);
  });

  it('detener cancela todo', () => {
    t.detener();
    vi.advanceTimersByTime(30 * MIN);
    expect(alAvisar).not.toHaveBeenCalled();
    expect(alVencer).not.toHaveBeenCalled();
  });
});
