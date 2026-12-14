/** Nada se borra: el usuario se desactiva. */
export const desactivarUsuario = ({ usuarios }) => async (id) => usuarios.desactivar(id);
