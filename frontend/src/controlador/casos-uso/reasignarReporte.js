import { ErrorValidacion } from '../../modelo/errores/index.js';
import { validarReasignacion } from '../../modelo/reglas/reporte.js';

/** Pasar el reporte a otra área, con motivo. */
export const reasignarReporte = ({ reportes }) => async (id, areaId, motivo) => {
  const resultado = validarReasignacion(areaId, motivo);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return reportes.reasignar(id, resultado.datos.areaId, resultado.datos.motivo);
};
