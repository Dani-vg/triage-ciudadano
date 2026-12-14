export const verReportesPorPrioridad = ({ indicadores }) => async (periodo = '7d') => indicadores.porPrioridad(periodo);
