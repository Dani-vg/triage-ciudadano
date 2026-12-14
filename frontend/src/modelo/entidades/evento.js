// Entidad Evento: cada clasificación, corrección, validación, turno, cambio de estado o reasignación.
import { TIPOS_AUTOR, TIPOS_EVENTO } from './constantes.js';
import { validar } from '../reglas/validador.js';

/**
 * @typedef {Object} Evento
 * @property {string} id
 * @property {string} reporteId
 * @property {'clasificacion'|'correccion'|'validacion'|'turno'|'cambioEstado'|'reasignacion'} tipo
 * @property {{tipo:'ia'|'persona', id:string, nombre:string}} autor   la IA o una persona
 * @property {string} fecha            fecha ISO
 * @property {string|null} motivo      por qué se hizo
 * @property {string|null} campo       qué dato cambió (estado, categoria, prioridad, areaId)
 * @property {*} valorAnterior
 * @property {*} valorNuevo
 */

/** @returns {Evento} */
export function normalizarEvento(datos = {}) {
  const autor = datos.autor ?? {};
  return {
    id: String(datos.id ?? datos._id ?? ''),
    reporteId: String(datos.reporteId ?? ''),
    tipo: datos.tipo,
    autor: {
      tipo: autor.tipo === 'ia' ? 'ia' : 'persona',
      id: String(autor.id ?? ''),
      nombre: autor.nombre ?? (autor.tipo === 'ia' ? 'Sistema (IA)' : ''),
    },
    fecha: datos.fecha ? new Date(datos.fecha).toISOString() : null,
    motivo: datos.motivo ?? null,
    campo: datos.campo ?? null,
    valorAnterior: datos.valorAnterior ?? null,
    valorNuevo: datos.valorNuevo ?? null,
  };
}

export const REGLAS_EVENTO = [
  { campo: 'reporteId', requerido: true, tipo: 'id', mensaje: 'Falta el reporte' },
  { campo: 'tipo', requerido: true, tipo: 'opcion', opciones: TIPOS_EVENTO, mensaje: 'El tipo de cambio no es válido' },
  { campo: 'fecha', requerido: true, tipo: 'fecha', mensaje: 'La fecha no es válida' },
  { campo: 'autorTipo', requerido: true, tipo: 'opcion', opciones: TIPOS_AUTOR, mensaje: 'Falta quién hizo el cambio' },
];

export function validarEvento(evento) {
  return validar({ ...evento, autorTipo: evento?.autor?.tipo }, REGLAS_EVENTO);
}
