/** Cuántos reportes guardados sin conexión faltan por enviar. */
export const contarPendientes = ({ pendientes }) => async () => pendientes.contar();
