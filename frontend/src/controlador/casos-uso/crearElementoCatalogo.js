import { ErrorValidacion } from '../../modelo/errores/index.js';
import { normalizarElementoCatalogo, validarElementoCatalogo } from '../../modelo/reglas/catalogos.js';

export const crearElementoCatalogo = ({ catalogos }) => async (tipo, datos) => {
  const resultado = validarElementoCatalogo(tipo, datos);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return catalogos.crear(tipo, normalizarElementoCatalogo(tipo, datos));
};
