/** Al recargar la página: devuelve el usuario si la sesión sigue vigente, o null. */
export const restaurarSesion = ({ sesion }) => async () => sesion.restaurar();
