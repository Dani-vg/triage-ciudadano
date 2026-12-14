import { exigirUsuarioValido } from '../../modelo/reglas/usuario.js';

/** Edita nombre, usuario, rol y área. La contraseña se cambia aparte. */
export const editarUsuario = ({ usuarios }) => async (id, datos) => {
  const { contrasena, ...sinContrasena } = datos ?? {};
  const { esNuevo, id: _id, ...limpios } = exigirUsuarioValido({ ...sinContrasena, id });
  return usuarios.editar(id, limpios);
};
