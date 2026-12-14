import { ErrorValidacion } from '../../modelo/errores/index.js';
import { validarCorreccion } from '../../modelo/reglas/reporte.js';

/** Corregir categoría, prioridad o área. Siempre con un motivo. */
export const corregirReporte = ({ reportes }) => async (id, cambios, motivo) => {
  const resultado = validarCorreccion(cambios, motivo);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  const { motivo: motivoLimpio, ...cambiosLimpios } = resultado.datos;
  return reportes.corregir(id, cambiosLimpios, motivoLimpio);
};
