/**
 * Contrato del repositorio de eventos en tiempo real.
 *
 * suscribirse(alRecibir)       -> cancelar()   alRecibir({ tipo, datos })
 *     tipo: 'reporteNuevo' (datos: Reporte) | 'reporteCambio' (datos: Reporte)
 *         | 'validacionNueva' (datos: Reporte) | 'notificacionNueva' (datos: Notificacion)
 * estadoConexion(alCambiar)    -> cancelar()   alCambiar(enLinea: boolean); avisa también el estado actual al suscribirse
 */
export const CONTRATO_EVENTOS = ['suscribirse', 'estadoConexion'];
export const TIPOS_EVENTO_TIEMPO_REAL = ['reporteNuevo', 'reporteCambio', 'validacionNueva', 'notificacionNueva'];
