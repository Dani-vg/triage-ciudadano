// Entidad Área municipal que recibe los turnos.

/**
 * @typedef {Object} Area
 * @property {string} id
 * @property {string} nombre
 * @property {boolean} activa
 */

/** @returns {Area} */
export function normalizarArea(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    nombre: datos.nombre ?? '',
    activa: datos.activa !== false,
  };
}
