/** Reportes de hoy, por validar, en atención y atendidos esta semana. */
export const verResumen = ({ indicadores }) => async (periodo = 'hoy') => indicadores.resumen(periodo);
