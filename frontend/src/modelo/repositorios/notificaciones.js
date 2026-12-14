/**
 * Contrato del repositorio de notificaciones (campanita).
 * El responsable de área solo ve las de su área.
 *
 * listar()          -> Promise<Notificacion[]>   de la más reciente a la más antigua
 * marcarLeida(id)   -> Promise<Notificacion>
 * marcarTodas()     -> Promise<void>
 */
export const CONTRATO_NOTIFICACIONES = ['listar', 'marcarLeida', 'marcarTodas'];
