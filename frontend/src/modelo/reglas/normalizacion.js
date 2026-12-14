// Limpieza de datos antes de validar. Se usa igual en las pantallas y en los repositorios.
import { DESFASE_MEXICO } from '../entidades/constantes.js';

/** Quita espacios al inicio y al final, y deja uno solo entre palabras. */
export function limpiarTexto(valor) {
  if (typeof valor !== 'string') return valor;
  return valor.trim().replace(/\s+/g, ' ');
}

/** `usuario`: minúsculas y sin espacios. */
export function normalizarNombreUsuario(valor) {
  if (typeof valor !== 'string') return valor;
  return valor.toLowerCase().replace(/\s+/g, '');
}

/** `contactoTelefono`: sin espacios, guiones, paréntesis ni el prefijo +52. */
export function normalizarTelefono(valor) {
  if (valor === null || valor === undefined) return valor;
  let texto = String(valor).replace(/[\s\-().]/g, '');
  if (texto.startsWith('+52')) texto = texto.slice(3);
  return texto;
}

/** `contactoNombre`: primera letra de cada palabra en mayúscula. */
export function capitalizarPalabras(valor) {
  if (typeof valor !== 'string') return valor;
  return limpiarTexto(valor)
    .toLocaleLowerCase('es-MX')
    .replace(/(^|\s)(\p{L})/gu, (_, espacio, letra) => espacio + letra.toLocaleUpperCase('es-MX'));
}

/**
 * Convierte una fecha a texto ISO (UTC), leyéndola en la hora de México.
 * - Vacía: devuelve la fecha actual si `vaciaEsAhora`, o `undefined`.
 * - "2026-12-12T10:30" (sin zona, como la manda un campo de fecha y hora): se entiende como hora de México.
 * - Si no se puede leer, se devuelve tal cual para que la validación diga "La fecha no es válida".
 */
export function normalizarFechaMexico(valor, { vaciaEsAhora = false, ahora = () => new Date() } = {}) {
  if (valor === null || valor === undefined || (typeof valor === 'string' && valor.trim() === '')) {
    return vaciaEsAhora ? ahora().toISOString() : undefined;
  }
  if (valor instanceof Date) {
    return Number.isNaN(valor.getTime()) ? 'fecha-invalida' : valor.toISOString();
  }
  if (typeof valor !== 'string') return valor;
  const texto = valor.trim();
  let paraLeer = texto;
  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) paraLeer = `${texto}T00:00:00${DESFASE_MEXICO}`;
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(texto)) paraLeer = `${texto}:00${DESFASE_MEXICO}`;
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(texto)) paraLeer = `${texto}${DESFASE_MEXICO}`;
  const fecha = new Date(paraLeer);
  return Number.isNaN(fecha.getTime()) ? texto : fecha.toISOString();
}

/** Quita los campos opcionales vacíos (`""`, `null`, `undefined`) para que no se guarden. */
export function quitarVacios(objeto) {
  return Object.fromEntries(
    Object.entries(objeto).filter(
      ([, valor]) => valor !== '' && valor !== null && valor !== undefined,
    ),
  );
}

/** Texto sin acentos y en minúsculas, para comparar y buscar. */
export function textoComparable(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}
