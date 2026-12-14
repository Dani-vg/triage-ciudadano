// Fechas de los filtros, en la hora de México (UTC-6 todo el año).
import { DIAS_PERIODO, NOMBRE_PERIODO, PERIODOS } from '../../../../modelo/entidades/constantes.js';

const HORA = 60 * 60 * 1000;
const DESFASE = 6 * HORA;

/** Medianoche (hora de México) del primer día del periodo, como texto ISO. */
export function inicioPeriodo(periodo, ahora = Date.now()) {
  const local = new Date(ahora - DESFASE);
  const hoy = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) + DESFASE;
  return new Date(hoy - (DIAS_PERIODO[periodo] - 1) * 24 * HORA).toISOString();
}

/** Valor para un <input type="datetime-local"> con la hora actual de México. */
export function ahoraParaCampo(ahora = Date.now()) {
  return new Date(ahora - DESFASE).toISOString().slice(0, 16);
}

export const OPCIONES_PERIODO = PERIODOS.map((p) => ({ valor: p, etiqueta: NOMBRE_PERIODO[p] }));
