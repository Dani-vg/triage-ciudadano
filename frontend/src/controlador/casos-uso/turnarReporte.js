/** Turnar un reporte que requería revisión humana (no aplica a prioridad alta). */
export const turnarReporte = ({ reportes }) => async (id) => reportes.turnar(id);
