/**
 * Contrato del repositorio de bitácora (solo lectura).
 *
 * listar(filtros, pagina) -> Promise<{ elementos: (Evento & { folio })[], total, pagina, porPagina }>
 *     filtros: { fechaDesde?, fechaHasta?, tipo?, reporteId?, porPagina? }   del más reciente al más antiguo
 */
export const CONTRATO_BITACORA = ['listar'];
