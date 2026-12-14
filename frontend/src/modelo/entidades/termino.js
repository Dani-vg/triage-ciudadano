// Entidad Término: palabra o jerga local y su equivalente normalizado.

/**
 * @typedef {Object} Termino
 * @property {string} id
 * @property {string} termino       como lo escribe la gente ("hoyo")
 * @property {string} equivalente   qué significa ("bache")
 * @property {boolean} activa
 */

/** @returns {Termino} */
export function normalizarTermino(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    termino: datos.termino ?? '',
    equivalente: datos.equivalente ?? '',
    activa: datos.activa !== false,
  };
}
