// Reglas de la tabla de decisión de prioridad (una nueva versión de las reglas).
// Aquí solo se revisa que la tabla esté bien escrita: aplicar la tabla a un reporte
// le toca al repositorio (los simulados hoy, el backend en el futuro).
import { PRIORIDADES, TIPOS_VIA_REGLA } from '../entidades/constantes.js';
import { limpiarTexto } from './normalizacion.js';
import { validar } from './validador.js';

export const REGLAS_FILA = [
  {
    campo: 'categoria',
    requerido: true,
    tipo: 'id',
    existeEn: 'categorias',
    mensaje: 'Elige una categoría de la lista',
  },
  {
    campo: 'tipoVia',
    requerido: true,
    tipo: 'opcion',
    opciones: TIPOS_VIA_REGLA,
    mensaje: 'Elige el tipo de calle: cualquiera, primaria o secundaria',
  },
  {
    campo: 'prioridad',
    requerido: true,
    tipo: 'opcion',
    opciones: PRIORIDADES,
    mensaje: 'Elige una prioridad: alta, media o baja',
  },
];

export const REGLA_DESCRIPCION_VERSION = {
  campo: 'descripcion',
  requerido: true,
  tipo: 'texto',
  min: 5,
  max: 200,
  mensaje: {
    requerido: 'Escribe qué cambió en esta versión',
    min: 'Explica el cambio con al menos 5 letras',
    max: 'La explicación puede tener máximo 200 letras',
  },
};

export function normalizarFila(fila = {}) {
  return {
    categoria: limpiarTexto(fila.categoria),
    tipoVia: limpiarTexto(fila.tipoVia) || 'cualquiera',
    prioridad: limpiarTexto(fila.prioridad),
    requiereRevisionHumana: Boolean(fila.requiereRevisionHumana),
  };
}

/**
 * Valida una versión completa de la tabla.
 * Errores: `descripcion`, `filas` (problemas de la tabla completa) y `filas.N.campo` (por fila).
 * `contexto.catalogos.categorias` (opcional) permite revisar que cada categoría exista y esté cubierta.
 */
export function validarVersionReglas(filas, descripcion, contexto = {}) {
  const errores = {};
  const limpias = (Array.isArray(filas) ? filas : []).map(normalizarFila);

  const resultadoDescripcion = validar(
    { descripcion: limpiarTexto(descripcion) },
    [REGLA_DESCRIPCION_VERSION],
  );
  Object.assign(errores, resultadoDescripcion.errores);

  if (limpias.length === 0) errores.filas = 'La tabla necesita al menos una fila';

  const vistas = new Set();
  limpias.forEach((fila, indice) => {
    const resultado = validar(fila, REGLAS_FILA, contexto);
    for (const [campo, mensaje] of Object.entries(resultado.errores)) {
      errores[`filas.${indice}.${campo}`] = mensaje;
    }
    const clave = `${fila.categoria}|${fila.tipoVia}`;
    if (vistas.has(clave) && !errores.filas) {
      errores.filas = 'Hay dos filas para la misma categoría y tipo de calle';
    }
    vistas.add(clave);
  });

  // Cada categoría activa debe tener prioridad para cualquier tipo de calle.
  const categorias = contexto?.catalogos?.categorias?.filter((c) => c.activa !== false);
  if (categorias && !errores.filas) {
    const sinCubrir = categorias.filter((categoria) => {
      const propias = limpias.filter((f) => f.categoria === categoria.id);
      const cubreTodo = propias.some((f) => f.tipoVia === 'cualquiera');
      const cubreAmbas =
        propias.some((f) => f.tipoVia === 'primaria') && propias.some((f) => f.tipoVia === 'secundaria');
      return !cubreTodo && !cubreAmbas;
    });
    if (sinCubrir.length > 0) {
      errores.filas = `Falta la prioridad de: ${sinCubrir.map((c) => c.nombre).join(', ')}`;
    }
  }

  const detalles = Object.entries(errores).map(([campo, mensaje]) => ({ campo, mensaje }));
  return { valido: detalles.length === 0, errores, detalles, filas: limpias };
}
