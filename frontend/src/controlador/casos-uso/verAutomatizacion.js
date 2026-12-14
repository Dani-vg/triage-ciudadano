/** Porcentaje procesado automáticamente contra la meta de 90 %. */
export const verAutomatizacion = ({ indicadores }) => async (periodo = '7d') => indicadores.automatizacion(periodo);
