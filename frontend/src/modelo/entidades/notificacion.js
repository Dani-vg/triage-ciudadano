// Entidad Notificación: aviso al área cuando recibe un turno nuevo.
import { validar } from '../reglas/validador.js';
import { PRIORIDADES } from './constantes.js';

/**
 * @typedef {Object} Notificacion
 * @property {string} id
 * @property {string} areaDestino   id del área
 * @property {string} folio
 * @property {string} categoria
 * @property {string} ubicacion     colonia, calle y referencia en texto
 * @property {string} descripcion
 * @property {'alta'|'media'|'baja'} prioridad
 * @property {string} fecha         fecha ISO
 * @property {string} canal
 * @property {boolean} leida
 */

/** @returns {Notificacion} */
export function normalizarNotificacion(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    areaDestino: String(datos.areaDestino ?? ''),
    folio: datos.folio ?? '',
    categoria: datos.categoria ?? 'otro',
    ubicacion: datos.ubicacion ?? '',
    descripcion: datos.descripcion ?? '',
    prioridad: datos.prioridad ?? 'baja',
    fecha: datos.fecha ? new Date(datos.fecha).toISOString() : null,
    canal: datos.canal ?? 'manual',
    leida: Boolean(datos.leida),
  };
}

export const REGLAS_NOTIFICACION = [
  { campo: 'areaDestino', requerido: true, tipo: 'id', mensaje: 'Falta el área que recibe el aviso' },
  { campo: 'folio', requerido: true, tipo: 'texto', mensaje: 'Falta el folio' },
  { campo: 'prioridad', requerido: true, tipo: 'opcion', opciones: PRIORIDADES, mensaje: 'La prioridad no es válida' },
  { campo: 'fecha', requerido: true, tipo: 'fecha', mensaje: 'La fecha no es válida' },
];

export function validarNotificacion(notificacion) {
  return validar(notificacion, REGLAS_NOTIFICACION);
}
