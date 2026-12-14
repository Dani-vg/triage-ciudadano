// Entidad Reporte. Todos los `id` son texto (compatibles con MongoDB).
import { limpiarTexto } from '../reglas/normalizacion.js';

/**
 * @typedef {Object} Reporte
 * @property {string} id                     identificador interno
 * @property {string} folio                  formato REP-2026-0001
 * @property {'whatsapp'|'messenger'|'llamada'|'manual'} canal
 * @property {string} fechaReporte           fecha ISO
 * @property {string} descripcion            tal como la escribió el ciudadano
 * @property {string} coloniaId
 * @property {string|null} viaId
 * @property {string|null} referencia
 * @property {{nombre:string|null, telefono:string|null}} contacto
 * @property {{nombre:string, tipo:string, tamano:number, url?:string}|null} foto   solo se guarda, no se analiza
 * @property {string|null} categoria         null mientras está "recibido"
 * @property {'alta'|'media'|'baja'|null} prioridad   null mientras está "recibido"
 * @property {string} estado
 * @property {string|null} areaId
 * @property {number|null} confianzaIA      porcentaje 0 a 100
 * @property {string[]} palabrasClave
 * @property {boolean} requiereRevisionHumana
 * @property {string|null} explicacionPrioridad
 * @property {number|null} versionReglas
 */

export const FORMATO_FOLIO = /^REP-\d{4}-\d{4,}$/;

/** Arma un folio: REP-2026-0001. */
export function crearFolio(anio, consecutivo) {
  return `REP-${anio}-${String(consecutivo).padStart(4, '0')}`;
}

/** @returns {Reporte} */
export function normalizarReporte(datos = {}) {
  const contacto = datos.contacto ?? {};
  return {
    id: String(datos.id ?? datos._id ?? ''),
    folio: limpiarTexto(datos.folio ?? ''),
    canal: datos.canal ?? 'manual',
    fechaReporte: datos.fechaReporte ? new Date(datos.fechaReporte).toISOString() : null,
    descripcion: datos.descripcion ?? '',
    coloniaId: datos.coloniaId != null ? String(datos.coloniaId) : null,
    viaId: datos.viaId != null ? String(datos.viaId) : null,
    referencia: datos.referencia ?? null,
    contacto: {
      nombre: contacto.nombre ?? datos.contactoNombre ?? null,
      telefono: contacto.telefono ?? datos.contactoTelefono ?? null,
    },
    foto: datos.foto
      ? {
          nombre: datos.foto.nombre ?? datos.foto.name ?? 'foto',
          tipo: datos.foto.tipo ?? datos.foto.type ?? '',
          tamano: datos.foto.tamano ?? datos.foto.size ?? 0,
          ...(datos.foto.url ? { url: datos.foto.url } : {}),
        }
      : null,
    // Un reporte "recibido" todavía no tiene categoría ni prioridad.
    categoria: datos.categoria ?? null,
    prioridad: datos.prioridad ?? null,
    estado: datos.estado ?? 'recibido',
    areaId: datos.areaId != null ? String(datos.areaId) : null,
    confianzaIA: typeof datos.confianzaIA === 'number' ? Math.round(datos.confianzaIA) : null,
    palabrasClave: Array.isArray(datos.palabrasClave) ? [...datos.palabrasClave] : [],
    requiereRevisionHumana: Boolean(datos.requiereRevisionHumana),
    explicacionPrioridad: datos.explicacionPrioridad ?? null,
    versionReglas: datos.versionReglas ?? null,
  };
}
