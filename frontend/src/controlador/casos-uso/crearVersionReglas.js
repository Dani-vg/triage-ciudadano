import { ErrorValidacion } from '../../modelo/errores/index.js';
import { limpiarTexto } from '../../modelo/reglas/normalizacion.js';
import { validarVersionReglas } from '../../modelo/reglas/reglaPrioridad.js';

/** Guarda una nueva versión de la tabla (queda como borrador hasta activarla). */
export const crearVersionReglas = ({ reglas }) => async (filas, descripcion) => {
  const resultado = validarVersionReglas(filas, descripcion);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return reglas.crearVersion(resultado.filas, limpiarTexto(descripcion));
};
