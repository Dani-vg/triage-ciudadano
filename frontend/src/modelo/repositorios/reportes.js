/**
 * Contrato del repositorio de reportes.
 *
 * listar(filtros, pagina)                 -> Promise<{ elementos: Reporte[], total, pagina, porPagina }>
 *     filtros: { fechaDesde?, fechaHasta?, coloniaId?, prioridad?, estado?, areaId?, texto?, porPagina?,
 *                orden?: 'fechaReporte' | 'folio' | 'categoria' | 'coloniaId' | 'prioridad' | 'estado',
 *                direccion?: 'asc' | 'desc' }
 *     El responsable de área solo recibe los reportes de su área.
 * buscar(texto, limite)                   -> Promise<Reporte[]>   busca en folio, colonia y descripción
 * obtener(id)                             -> Promise<Reporte>     Errores: ErrorNoEncontrado, ErrorPermiso
 * crear(datos)                            -> Promise<{ reporte } | { pendiente: true, idLocal }>
 *     Si no hay conexión, el reporte queda en la cola local y se envía solo al volver internet.
 *     Errores: ErrorValidacion, ErrorPermiso
 * corregir(id, cambios, motivo)           -> Promise<Reporte>     cambios: { categoria?, prioridad?, areaId? }
 * cambiarEstado(id, estado, nota)         -> Promise<Reporte>     Errores: ErrorNegocio (con la razón), ErrorPermiso
 * turnar(id)                              -> Promise<Reporte>     casos que requieren revisión humana y no son de prioridad alta
 * validar(id)                             -> Promise<Reporte>     confirma un reporte de prioridad alta y lo turna
 * reasignar(id, areaId, motivo)           -> Promise<Reporte>
 * solicitarReasignacion(id, motivo)       -> Promise<Evento>      el responsable del área pide pasarlo a otra área
 * historial(id)                           -> Promise<Evento[]>    del más antiguo al más reciente
 *
 * Todos lanzan ErrorSesion('vencida') si no hay sesión y ErrorConexion si no hay internet.
 */
export const CONTRATO_REPORTES = [
  'listar',
  'buscar',
  'obtener',
  'crear',
  'corregir',
  'cambiarEstado',
  'turnar',
  'validar',
  'reasignar',
  'solicitarReasignacion',
  'historial',
];
