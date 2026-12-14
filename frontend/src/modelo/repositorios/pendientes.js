/**
 * Contrato del repositorio de reportes pendientes (capturados sin conexión).
 *
 * contar()        -> Promise<number>
 * listar()        -> Promise<{ idLocal, fechaCaptura, datos, error? }[]>   en el orden en que se capturaron
 * sincronizar()   -> Promise<{ enviados: number, conError: { idLocal, detalles }[], restantes: number }>
 *     Se llama solo al volver la conexión; también se puede llamar a mano. Nunca crea duplicados.
 *     Errores: ErrorConexion si todavía no hay internet.
 */
export const CONTRATO_PENDIENTES = ['contar', 'listar', 'sincronizar'];
