/** Nada se borra: el elemento se desactiva. */
export const desactivarElementoCatalogo = ({ catalogos }) => async (tipo, id) => catalogos.desactivar(tipo, id);
