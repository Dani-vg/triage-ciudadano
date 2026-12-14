/** Línea de tiempo del reporte: quién hizo qué, cuándo y por qué. */
export const verHistorialReporte = ({ reportes }) => async (id) => reportes.historial(id);
