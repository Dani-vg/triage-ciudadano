import { ErrorValidacion } from '../../modelo/errores/index.js';
import { limpiarTexto } from '../../modelo/reglas/normalizacion.js';
import { REGLA_NOTA } from '../../modelo/reglas/reporte.js';
import { validar } from '../../modelo/reglas/validador.js';

/** Mover el reporte a otro estado (Bandeja). Si no se permite, el error explica por qué. */
export const cambiarEstadoReporte = ({ reportes }) => async (id, estado, nota) => {
  const notaLimpia = limpiarTexto(nota) || undefined;
  const resultado = validar({ nota: notaLimpia }, [REGLA_NOTA]);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return reportes.cambiarEstado(id, estado, notaLimpia);
};
