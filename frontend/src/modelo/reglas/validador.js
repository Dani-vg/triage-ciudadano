// Motor de validación de campos. Lo usan todas las reglas de las entidades.
//
// Cada regla tiene esta forma:
//   campo        nombre exacto como en la entidad
//   requerido    true, false o una función (datos) => boolean
//   tipo         'texto' | 'numero' | 'fecha' | 'id' | 'opcion' | 'archivo'
//   min / max    texto: largo · fecha: días respecto a hoy (-30 = hace 30 días, 0 = ahora) · archivo: bytes
//   patron       expresión regular
//   opciones     lista de valores permitidos (en archivos: tipos de archivo permitidos)
//   existeEn     catálogo donde debe existir el id. Solo se revisa si se pasa `contexto.catalogos`
//                (lo hacen los repositorios; las pantallas no lo necesitan)
//   mensaje      texto, o un objeto con un texto por paso: { requerido, tipo, min, max, patron, opciones, existeEn }
//   comprobar    lista de funciones extra de formato: (valor, datos) => mensaje | null
//   entreCampos  regla entre campos: (valor, datos, contexto) => mensaje | null
//
// Orden: 1 normalizar (lo hace quien llama) · 2 obligatorio · 3 tipo · 4 formato y largo ·
//        5 opciones · 6 entre campos · 7 existencia en los datos.
// Por cada campo se reporta solo el primer error.

import { ErrorValidacion } from '../errores/index.js';

const DIA_MS = 24 * 60 * 60 * 1000;
const TOLERANCIA_FUTURO_MS = 5 * 60 * 1000;

function mensajePara(regla, paso) {
  const { mensaje } = regla;
  if (typeof mensaje === 'string') return mensaje;
  return mensaje?.[paso] ?? mensaje?.requerido ?? 'Revisa este dato';
}

export function estaVacio(valor) {
  return (
    valor === undefined ||
    valor === null ||
    (typeof valor === 'string' && valor.trim() === '') ||
    (Array.isArray(valor) && valor.length === 0)
  );
}

function revisarTipo(regla, valor) {
  switch (regla.tipo) {
    case 'texto':
      return typeof valor === 'string';
    case 'numero':
      return typeof valor === 'number' && Number.isFinite(valor);
    case 'fecha':
      return !Number.isNaN(new Date(valor).getTime()) && typeof valor !== 'boolean';
    case 'id':
      return typeof valor === 'string' && valor.trim() !== '';
    case 'opcion':
      return typeof valor === 'string';
    case 'archivo':
      return typeof valor === 'object' && (valor.tipo ?? valor.type) !== undefined;
    default:
      return true;
  }
}

function revisarFormato(regla, valor, datos, ahora) {
  const { tipo, min, max, patron } = regla;
  if (tipo === 'texto') {
    if (min !== undefined && valor.length < min) return mensajePara(regla, 'min');
    if (max !== undefined && valor.length > max) return mensajePara(regla, 'max');
  }
  if (tipo === 'fecha') {
    const fecha = new Date(valor).getTime();
    if (max !== undefined && fecha > ahora.getTime() + max * DIA_MS + TOLERANCIA_FUTURO_MS) {
      return mensajePara(regla, 'max');
    }
    if (min !== undefined && fecha < ahora.getTime() + min * DIA_MS) return mensajePara(regla, 'min');
  }
  if (tipo === 'archivo') {
    const tamano = valor.tamano ?? valor.size ?? 0;
    if (max !== undefined && tamano > max) return mensajePara(regla, 'max');
  }
  if (patron && typeof valor === 'string' && !patron.test(valor)) return mensajePara(regla, 'patron');
  for (const comprobar of regla.comprobar ?? []) {
    const error = comprobar(valor, datos);
    if (error) return error;
  }
  return null;
}

function revisarOpciones(regla, valor) {
  if (!regla.opciones) return null;
  const comparado = regla.tipo === 'archivo' ? (valor.tipo ?? valor.type) : valor;
  return regla.opciones.includes(comparado) ? null : mensajePara(regla, 'opciones');
}

function revisarExistencia(regla, valor, contexto) {
  if (!regla.existeEn || !contexto?.catalogos?.[regla.existeEn]) return null;
  const elemento = contexto.catalogos[regla.existeEn].find((e) => e.id === valor);
  return elemento && elemento.activa !== false ? null : mensajePara(regla, 'existeEn');
}

/**
 * Valida `datos` (ya normalizados) con la lista de `reglas`.
 * @returns {{ valido: boolean, errores: Record<string,string>, detalles: {campo:string, mensaje:string}[] }}
 */
export function validar(datos, reglas, contexto = {}) {
  const ahora = contexto.ahora ? contexto.ahora() : new Date();
  const errores = {};
  for (const regla of reglas) {
    const valor = datos?.[regla.campo];
    const requerido =
      typeof regla.requerido === 'function' ? regla.requerido(datos) : Boolean(regla.requerido);
    if (estaVacio(valor)) {
      if (requerido) errores[regla.campo] = mensajePara(regla, 'requerido');
      continue;
    }
    const error =
      (!revisarTipo(regla, valor) && mensajePara(regla, 'tipo')) ||
      revisarFormato(regla, valor, datos, ahora) ||
      revisarOpciones(regla, valor) ||
      (regla.entreCampos && regla.entreCampos(valor, datos, contexto)) ||
      revisarExistencia(regla, valor, contexto);
    if (error) errores[regla.campo] = error;
  }
  const detalles = Object.entries(errores).map(([campo, mensaje]) => ({ campo, mensaje }));
  return { valido: detalles.length === 0, errores, detalles };
}

/** Valida un solo campo (para revisar al salir de él). Devuelve el mensaje o `null`. */
export function validarCampo(campo, datos, reglas, contexto = {}) {
  const regla = reglas.find((r) => r.campo === campo);
  if (!regla) return null;
  return validar(datos, [regla], contexto).errores[campo] ?? null;
}

/** Valida y, si hay errores, lanza un `ErrorValidacion` con todos a la vez. */
export function exigirValido(datos, reglas, contexto = {}) {
  const resultado = validar(datos, reglas, contexto);
  if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
  return datos;
}
