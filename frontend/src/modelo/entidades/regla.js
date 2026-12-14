// Entidad Regla de prioridad: tabla de decisión versionada (categoría + tipo de vía -> prioridad).

/**
 * @typedef {Object} FilaRegla
 * @property {string} categoria
 * @property {'cualquiera'|'primaria'|'secundaria'} tipoVia
 * @property {'alta'|'media'|'baja'} prioridad
 * @property {boolean} requiereRevisionHumana
 */

/**
 * @typedef {Object} VersionReglas
 * @property {number} version
 * @property {string} descripcion
 * @property {string} fecha          fecha ISO
 * @property {string} autor          nombre de quien la creó
 * @property {boolean} vigente
 * @property {FilaRegla[]} filas
 */

export function normalizarFilaRegla(datos = {}) {
  return {
    categoria: datos.categoria,
    tipoVia: datos.tipoVia ?? 'cualquiera',
    prioridad: datos.prioridad,
    requiereRevisionHumana: Boolean(datos.requiereRevisionHumana),
  };
}

/** @returns {VersionReglas} */
export function normalizarVersionReglas(datos = {}) {
  return {
    version: Number(datos.version ?? 0),
    descripcion: datos.descripcion ?? '',
    fecha: datos.fecha ? new Date(datos.fecha).toISOString() : null,
    autor: datos.autor ?? '',
    vigente: Boolean(datos.vigente),
    filas: (datos.filas ?? []).map(normalizarFilaRegla),
  };
}
