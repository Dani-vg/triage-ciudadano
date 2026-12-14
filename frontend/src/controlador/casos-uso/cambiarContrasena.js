import { ErrorValidacion } from '../../modelo/errores/index.js';
import { validarContrasena } from '../../modelo/reglas/usuario.js';

export const cambiarContrasena = ({ usuarios }) => async (id, contrasena) => {
  const resultado = validarContrasena(contrasena);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return usuarios.cambiarContrasena(id, contrasena);
};
