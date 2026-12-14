/** Enviar ya los reportes guardados sin conexión (también ocurre solo al volver internet). */
export const sincronizarPendientes = ({ pendientes }) => async () => pendientes.sincronizar();
