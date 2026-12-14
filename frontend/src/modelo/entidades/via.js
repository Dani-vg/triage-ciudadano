// Entidad Vía (calle). El tipo de vía ayuda a decidir la prioridad.

/**
 * @typedef {Object} Via
 * @property {string} id
 * @property {string} nombre
 * @property {string} coloniaId
 * @property {'primaria'|'secundaria'} tipo
 * @property {boolean} activa
 */

/** @returns {Via} */
export function normalizarVia(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    nombre: datos.nombre ?? '',
    coloniaId: String(datos.coloniaId ?? ''),
    tipo: datos.tipo === 'primaria' ? 'primaria' : 'secundaria',
    activa: datos.activa !== false,
  };
}
