import { exigirUsuarioValido } from '../../modelo/reglas/usuario.js';

/** Alta de usuario (solo administrador). La contraseña es obligatoria. */
export const crearUsuario = ({ usuarios }) => async (datos) => {
  const { esNuevo, ...limpios } = exigirUsuarioValido({ ...datos, esNuevo: true });
  return usuarios.crear(limpios);
};
