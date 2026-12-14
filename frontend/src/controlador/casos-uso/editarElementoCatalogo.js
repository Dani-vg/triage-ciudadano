import { ErrorValidacion } from '../../modelo/errores/index.js';
import { normalizarElementoCatalogo, validarElementoCatalogo } from '../../modelo/reglas/catalogos.js';

export const editarElementoCatalogo = ({ catalogos }) => async (tipo, id, datos) => {
  const conId = { ...datos, id };
  const resultado = validarElementoCatalogo(tipo, conId);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  const { id: _id, ...limpios } = normalizarElementoCatalogo(tipo, conId);
  return catalogos.editar(tipo, id, limpios);
};
