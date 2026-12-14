import { ErrorValidacion } from '../../modelo/errores/index.js';
import { normalizarInicioSesion, validarInicioSesion } from '../../modelo/reglas/usuario.js';

/** Entrar con usuario y contraseña. Devuelve el usuario. */
export const iniciarSesion = ({ sesion }) => async (usuario, contrasena) => {
  const resultado = validarInicioSesion({ usuario, contrasena });
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  const datos = normalizarInicioSesion({ usuario, contrasena });
  return sesion.iniciar(datos.usuario, datos.contrasena);
};
