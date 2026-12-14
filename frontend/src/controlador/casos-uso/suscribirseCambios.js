/**
 * Escuchar lo que pasa en tiempo real: reporteNuevo, reporteCambio, validacionNueva y notificacionNueva.
 * Devuelve la función para dejar de escuchar.
 */
export const suscribirseCambios = ({ eventos }) => (alRecibir) => eventos.suscribirse(alRecibir);
