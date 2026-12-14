/** Horas promedio de turnado contra la meta de 4 horas. */
export const verTiempoTurnado = ({ indicadores }) => async (periodo = '7d') => indicadores.tiempoTurnado(periodo);
