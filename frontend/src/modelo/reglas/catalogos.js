// Reglas de los catálogos: colonias, vías, categorías, áreas y jerga local.
import { TIPOS_CATALOGO, TIPOS_VIA } from '../entidades/constantes.js';
import { ErrorValidacion } from '../errores/index.js';
import { limpiarTexto, quitarVacios, textoComparable } from './normalizacion.js';
import { validar, validarCampo } from './validador.js';

const nombreUnico = (catalogo, mensaje) => (nombre, datos, contexto) => {
  const lista = contexto?.catalogos?.[catalogo];
  if (!lista) return null;
  const repetido = lista.some(
    (e) => e.id !== datos.id && textoComparable(e.nombre ?? e.termino) === textoComparable(nombre),
  );
  return repetido ? mensaje : null;
};

export const REGLAS_CATALOGO = {
  colonias: [
    {
      campo: 'nombre',
      requerido: true,
      tipo: 'texto',
      min: 3,
      max: 80,
      mensaje: { requerido: 'Escribe el nombre de la colonia', min: 'El nombre debe tener entre 3 y 80 letras', max: 'El nombre debe tener entre 3 y 80 letras' },
      entreCampos: nombreUnico('colonias', 'Ya existe una colonia con ese nombre'),
    },
    {
      campo: 'forma',
      requerido: false,
      tipo: 'texto',
      patron: /^[MLZmlz0-9.,\s-]+$/,
      mensaje: 'El contorno de la colonia no es válido',
    },
  ],
  vias: [
    {
      campo: 'nombre',
      requerido: true,
      tipo: 'texto',
      min: 3,
      max: 80,
      mensaje: { requerido: 'Escribe el nombre de la calle', min: 'El nombre debe tener entre 3 y 80 letras', max: 'El nombre debe tener entre 3 y 80 letras' },
    },
    {
      campo: 'coloniaId',
      requerido: true,
      tipo: 'id',
      existeEn: 'colonias',
      mensaje: 'Elige una colonia de la lista',
    },
    {
      campo: 'tipo',
      requerido: true,
      tipo: 'opcion',
      opciones: TIPOS_VIA,
      mensaje: 'Elige si la calle es primaria o secundaria',
    },
  ],
  categorias: [
    {
      campo: 'nombre',
      requerido: true,
      tipo: 'texto',
      min: 3,
      max: 40,
      mensaje: { requerido: 'Escribe el nombre de la categoría', min: 'El nombre debe tener entre 3 y 40 letras', max: 'El nombre debe tener entre 3 y 40 letras' },
      entreCampos: nombreUnico('categorias', 'Ya existe una categoría con ese nombre'),
    },
    {
      campo: 'areaId',
      requerido: false,
      tipo: 'id',
      existeEn: 'areas',
      mensaje: 'Elige un área de la lista',
    },
  ],
  areas: [
    {
      campo: 'nombre',
      requerido: true,
      tipo: 'texto',
      min: 3,
      max: 60,
      mensaje: { requerido: 'Escribe el nombre del área', min: 'El nombre debe tener entre 3 y 60 letras', max: 'El nombre debe tener entre 3 y 60 letras' },
      entreCampos: nombreUnico('areas', 'Ya existe un área con ese nombre'),
    },
  ],
  jerga: [
    {
      campo: 'termino',
      requerido: true,
      tipo: 'texto',
      min: 2,
      max: 40,
      mensaje: { requerido: 'Escribe la palabra como la usa la gente', min: 'La palabra debe tener entre 2 y 40 letras', max: 'La palabra debe tener entre 2 y 40 letras' },
      entreCampos: nombreUnico('jerga', 'Esa palabra ya está registrada'),
    },
    {
      campo: 'equivalente',
      requerido: true,
      tipo: 'texto',
      min: 2,
      max: 40,
      mensaje: { requerido: 'Escribe qué significa', min: 'El significado debe tener entre 2 y 40 letras', max: 'El significado debe tener entre 2 y 40 letras' },
    },
  ],
};

function exigirTipo(tipo) {
  if (!TIPOS_CATALOGO.includes(tipo)) {
    throw new ErrorValidacion([{ campo: 'tipo', mensaje: 'Ese catálogo no existe' }]);
  }
}

export function normalizarElementoCatalogo(tipo, datos = {}) {
  exigirTipo(tipo);
  const limpio = { id: datos.id };
  for (const regla of REGLAS_CATALOGO[tipo]) {
    limpio[regla.campo] = regla.campo === 'forma' ? datos.forma?.trim() : limpiarTexto(datos[regla.campo]);
  }
  if (tipo === 'jerga') {
    limpio.termino = limpio.termino?.toLowerCase();
    limpio.equivalente = limpio.equivalente?.toLowerCase();
  }
  return quitarVacios(limpio);
}

export function validarElementoCatalogo(tipo, datos, contexto) {
  return validar(normalizarElementoCatalogo(tipo, datos), REGLAS_CATALOGO[tipo], contexto);
}

export function validarCampoCatalogo(tipo, campo, datos, contexto) {
  return validarCampo(campo, normalizarElementoCatalogo(tipo, datos), REGLAS_CATALOGO[tipo], contexto);
}
