// Entidad Categoría de servicio: bache, fugaAgua, alumbrado, basura, drenaje y otro.

/**
 * @typedef {Object} Categoria
 * @property {string} id          bache | fugaAgua | alumbrado | basura | drenaje | otro (o las que se agreguen)
 * @property {string} nombre
 * @property {string|null} areaId área que normalmente la atiende
 * @property {boolean} activa
 */

/** @returns {Categoria} */
export function normalizarCategoria(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    nombre: datos.nombre ?? '',
    areaId: datos.areaId != null ? String(datos.areaId) : null,
    activa: datos.activa !== false,
  };
}
