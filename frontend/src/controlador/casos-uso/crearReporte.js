import { exigirNuevoReporteValido } from '../../modelo/reglas/reporte.js';

/**
 * Captura manual de un reporte nuevo. Valida todo el formulario antes de enviarlo.
 * Devuelve `{ reporte }` si se guardó o `{ pendiente: true, idLocal }` si quedó guardado sin conexión.
 */
export const crearReporte = ({ reportes }) => async (datos) => {
  const limpios = exigirNuevoReporteValido(datos);
  return reportes.crear(limpios);
};
