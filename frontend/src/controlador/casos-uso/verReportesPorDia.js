export const verReportesPorDia = ({ indicadores }) => async (periodo = '7d') => indicadores.tendencia(periodo);
