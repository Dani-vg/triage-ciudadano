// Entidad Colonia. `forma` es el contorno simplificado (trazo SVG) para dibujar el mapa.

/**
 * @typedef {Object} Colonia
 * @property {string} id
 * @property {string} nombre
 * @property {boolean} activa
 * @property {string} forma      trazo SVG, dentro de un lienzo de 400 x 300
 */

/** Tamaño del lienzo donde están dibujadas las formas de las colonias. */
export const LIENZO_MAPA = { ancho: 400, alto: 300 };

/** @returns {Colonia} */
export function normalizarColonia(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    nombre: datos.nombre ?? '',
    activa: datos.activa !== false,
    forma: datos.forma ?? '',
  };
}
