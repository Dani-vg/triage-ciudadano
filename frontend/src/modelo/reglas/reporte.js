// Reglas del reporte: formulario "Nuevo reporte", correcciones y motivos.
import { CANALES, PRIORIDADES } from '../entidades/constantes.js';
import {
  capitalizarPalabras,
  limpiarTexto,
  normalizarFechaMexico,
  normalizarTelefono,
  quitarVacios,
} from './normalizacion.js';
import { exigirValido, validar, validarCampo } from './validador.js';

export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
export const TAMANO_MAXIMO_FOTO = 5 * 1024 * 1024;

const contarPalabras = (texto) => texto.split(/\s+/).filter(Boolean).length;

/** Reglas de campos del formulario Nuevo reporte. */
export const REGLAS_NUEVO_REPORTE = [
  {
    campo: 'canal',
    requerido: true,
    tipo: 'opcion',
    opciones: CANALES,
    mensaje: 'Elige por dónde llegó el reporte',
  },
  {
    campo: 'fechaReporte',
    requerido: true,
    tipo: 'fecha',
    min: -30,
    max: 0,
    mensaje: {
      requerido: 'Escribe la fecha y hora del reporte',
      tipo: 'La fecha no es válida',
      max: 'La fecha no puede ser futura',
      min: 'La fecha es de hace más de 30 días',
    },
  },
  {
    campo: 'coloniaId',
    requerido: true,
    tipo: 'id',
    existeEn: 'colonias',
    mensaje: 'Elige una colonia de la lista',
  },
  {
    campo: 'viaId',
    requerido: false,
    tipo: 'id',
    existeEn: 'vias',
    mensaje: {
      requerido: 'Elige una calle de la lista',
      entreCampos: 'Esa calle no está en la colonia elegida',
    },
    entreCampos: (viaId, datos, contexto) => {
      const vias = contexto?.catalogos?.vias;
      if (!vias) return null;
      const via = vias.find((v) => v.id === viaId);
      if (!via || via.activa === false) return 'Elige una calle de la lista';
      return via.coloniaId === datos.coloniaId ? null : 'Esa calle no está en la colonia elegida';
    },
  },
  {
    campo: 'referencia',
    requerido: false,
    tipo: 'texto',
    min: 3,
    max: 150,
    mensaje: 'La referencia debe tener entre 3 y 150 letras',
  },
  {
    campo: 'descripcion',
    requerido: true,
    tipo: 'texto',
    min: 10,
    max: 1000,
    comprobar: [
      (texto) => (contarPalabras(texto) < 3 ? 'Describe el problema con al menos 3 palabras' : null),
    ],
    mensaje: {
      requerido: 'Describe el problema con al menos 10 letras',
      tipo: 'Describe el problema con al menos 10 letras',
      min: 'Describe el problema con al menos 10 letras',
      max: 'La descripción puede tener máximo 1000 letras',
    },
  },
  {
    campo: 'contactoNombre',
    requerido: false,
    tipo: 'texto',
    patron: /^[\p{L} ]+$/u,
    min: 2,
    max: 80,
    mensaje: {
      tipo: 'El nombre solo puede llevar letras',
      patron: 'El nombre solo puede llevar letras',
      min: 'El nombre debe tener entre 2 y 80 letras',
      max: 'El nombre debe tener entre 2 y 80 letras',
    },
  },
  {
    campo: 'contactoTelefono',
    requerido: false,
    tipo: 'texto',
    patron: /^\d{10}$/,
    mensaje: 'El teléfono debe tener 10 números',
  },
  {
    campo: 'foto',
    requerido: false,
    tipo: 'archivo',
    opciones: TIPOS_FOTO,
    max: TAMANO_MAXIMO_FOTO,
    mensaje: 'La foto debe ser JPG, PNG o WEBP de máximo 5 MB',
  },
];

/**
 * Limpia los datos del formulario Nuevo reporte.
 * La descripción se guarda tal como la escribió el ciudadano (solo se le quitan los espacios de las orillas).
 */
export function normalizarNuevoReporte(datos = {}, opciones = {}) {
  const esManual = limpiarTexto(datos.canal) === 'manual';
  const limpio = {
    canal: limpiarTexto(datos.canal),
    fechaReporte: normalizarFechaMexico(datos.fechaReporte, {
      vaciaEsAhora: esManual,
      ahora: opciones.ahora,
    }),
    coloniaId: limpiarTexto(datos.coloniaId),
    viaId: limpiarTexto(datos.viaId),
    referencia: limpiarTexto(datos.referencia),
    descripcion: typeof datos.descripcion === 'string' ? datos.descripcion.trim() : datos.descripcion,
    contactoNombre: capitalizarPalabras(datos.contactoNombre),
    contactoTelefono: normalizarTelefono(datos.contactoTelefono),
    foto: datos.foto,
  };
  return quitarVacios(limpio);
}

/** Valida el formulario completo. `contexto.catalogos` solo lo pasan los repositorios. */
export function validarNuevoReporte(datos, contexto) {
  return validar(normalizarNuevoReporte(datos, contexto), REGLAS_NUEVO_REPORTE, contexto);
}

/** Valida un campo al salir de él. */
export function validarCampoNuevoReporte(campo, datos, contexto) {
  return validarCampo(campo, normalizarNuevoReporte(datos, contexto), REGLAS_NUEVO_REPORTE, contexto);
}

/** Normaliza y valida; lanza `ErrorValidacion` si algo falla. Devuelve los datos limpios. */
export function exigirNuevoReporteValido(datos, contexto) {
  return exigirValido(normalizarNuevoReporte(datos, contexto), REGLAS_NUEVO_REPORTE, contexto);
}

// ---------- Motivo de un cambio (corrección, reasignación, solicitud) ----------

export const REGLA_MOTIVO = {
  campo: 'motivo',
  requerido: true,
  tipo: 'texto',
  min: 5,
  max: 300,
  mensaje: {
    requerido: 'Escribe el motivo del cambio',
    tipo: 'Escribe el motivo del cambio',
    min: 'El motivo debe tener al menos 5 letras',
    max: 'El motivo puede tener máximo 300 letras',
  },
};

// ---------- Corrección de categoría, prioridad o área ----------

export const REGLAS_CORRECCION = [
  {
    // El catálogo de categorías puede crecer, por eso se revisa contra el catálogo (en el repositorio).
    campo: 'categoria',
    requerido: false,
    tipo: 'id',
    existeEn: 'categorias',
    mensaje: 'Elige una categoría de la lista',
  },
  {
    campo: 'prioridad',
    requerido: false,
    tipo: 'opcion',
    opciones: PRIORIDADES,
    mensaje: 'Elige una prioridad: alta, media o baja',
  },
  {
    campo: 'areaId',
    requerido: false,
    tipo: 'id',
    existeEn: 'areas',
    mensaje: 'Elige un área de la lista',
  },
  REGLA_MOTIVO,
];

export function normalizarCorreccion(cambios = {}, motivo) {
  return quitarVacios({
    categoria: limpiarTexto(cambios.categoria),
    prioridad: limpiarTexto(cambios.prioridad),
    areaId: limpiarTexto(cambios.areaId),
    motivo: limpiarTexto(motivo),
  });
}

/** Valida una corrección. Debe cambiar al menos una cosa y llevar motivo. */
export function validarCorreccion(cambios, motivo, contexto) {
  const datos = normalizarCorreccion(cambios, motivo);
  const resultado = validar(datos, REGLAS_CORRECCION, contexto);
  if (!datos.categoria && !datos.prioridad && !datos.areaId && !resultado.errores.categoria) {
    resultado.errores.categoria = 'Elige qué quieres corregir';
    resultado.detalles.push({ campo: 'categoria', mensaje: 'Elige qué quieres corregir' });
    resultado.valido = false;
  }
  return { ...resultado, datos };
}

// ---------- Reasignación a otra área ----------

export const REGLAS_REASIGNACION = [
  {
    campo: 'areaId',
    requerido: true,
    tipo: 'id',
    existeEn: 'areas',
    mensaje: 'Elige el área que debe atenderlo',
  },
  REGLA_MOTIVO,
];

export function validarReasignacion(areaId, motivo, contexto) {
  const datos = quitarVacios({ areaId: limpiarTexto(areaId), motivo: limpiarTexto(motivo) });
  return { ...validar(datos, REGLAS_REASIGNACION, contexto), datos };
}

export function validarMotivo(motivo) {
  const datos = quitarVacios({ motivo: limpiarTexto(motivo) });
  return { ...validar(datos, [REGLA_MOTIVO]), datos };
}

// ---------- Nota opcional al cambiar de estado ----------

export const REGLA_NOTA = {
  campo: 'nota',
  requerido: false,
  tipo: 'texto',
  max: 300,
  mensaje: 'La nota puede tener máximo 300 letras',
};
