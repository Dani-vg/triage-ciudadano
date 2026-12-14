/** Quién hizo qué, cuándo y por qué. Filtros: fecha y tipo de cambio. */
export const listarBitacora = ({ bitacora }) => async (filtros = {}, pagina = 1) => bitacora.listar(filtros, pagina);
