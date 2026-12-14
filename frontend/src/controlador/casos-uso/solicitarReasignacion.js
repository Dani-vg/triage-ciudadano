import { ErrorValidacion } from '../../modelo/errores/index.js';
import { validarMotivo } from '../../modelo/reglas/reporte.js';

/** El responsable del área pide que el reporte pase a otra área. */
export const solicitarReasignacion = ({ reportes }) => async (id, motivo) => {
  const resultado = validarMotivo(motivo);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return reportes.solicitarReasignacion(id, resultado.datos.motivo);
};
