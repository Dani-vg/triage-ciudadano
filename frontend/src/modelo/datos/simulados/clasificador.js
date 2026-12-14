// IA SIMULADA. Imita lo que hará el servicio de IA del futuro backend:
// clasificar el texto con palabras clave, aplicar la tabla de prioridad y elegir el área.
// Esta lógica vive SOLO aquí y desaparece al conectar una API. Ninguna otra capa la calcula.
// Nunca usa la colonia ni el número de reportes de una zona para decidir (evitar sesgos).
import { NOMBRE_CATEGORIA, NOMBRE_PRIORIDAD } from '../../entidades/constantes.js';
import { textoComparable } from '../../reglas/normalizacion.js';

/** Palabras clave por categoría (sin acentos). Las frases de varias palabras pesan el doble. */
const PALABRAS_CLAVE = {
  fugaAgua: ['fuga', 'agua', 'tuberia', 'tubo', 'chorro', 'brota', 'inunda', 'desperdicia'],
  drenaje: ['drenaje', 'aguas negras', 'agua sucia', 'desborda', 'huele muy mal', 'registro'],
  alumbrado: ['alumbrado', 'luminaria', 'lampara', 'poste', 'oscura', 'oscuro', 'no prende', 'apagaron'],
  bache: ['bache', 'pavimento', 'agujero', 'socavon', 'llanta'],
  basura: ['basura', 'desechos', 'contenedor', 'bolsas', 'recoger', 'recoleccion'],
};

function aplicarJerga(texto, jerga) {
  let resultado = ` ${textoComparable(texto)} `;
  for (const termino of jerga.filter((t) => t.activa !== false)) {
    const buscado = textoComparable(termino.termino);
    resultado = resultado.replace(
      new RegExp(`([^\\p{L}])${buscado}([^\\p{L}])`, 'gu'),
      `$1${textoComparable(termino.equivalente)}$2`,
    );
  }
  return resultado;
}

function puntuar(texto) {
  const puntos = {};
  const encontradas = {};
  for (const [categoria, palabras] of Object.entries(PALABRAS_CLAVE)) {
    for (const palabra of palabras) {
      if (new RegExp(`[^\\p{L}]${palabra}`, 'u').test(texto)) {
        puntos[categoria] = (puntos[categoria] ?? 0) + (palabra.includes(' ') ? 2 : 1);
        (encontradas[categoria] ??= []).push(palabra);
      }
    }
  }
  // "agua" sola no es fuga si el texto habla de drenaje.
  if (puntos.drenaje && puntos.fugaAgua && encontradas.fugaAgua.every((p) => p === 'agua')) {
    delete puntos.fugaAgua;
  }
  return { puntos, encontradas };
}

/** Busca en la tabla la fila que aplica: primero la del tipo de vía exacto, luego "cualquiera". */
export function buscarFila(filas, categoria, tipoVia) {
  const propias = filas.filter((f) => f.categoria === categoria);
  return (
    (tipoVia && propias.find((f) => f.tipoVia === tipoVia)) ||
    propias.find((f) => f.tipoVia === 'cualquiera') ||
    null
  );
}

/** Aplica la tabla de prioridad. Lo usan el clasificador y `reglas.probar`. */
export function aplicarReglas({ categoria, via, version }) {
  const nombreCategoria = NOMBRE_CATEGORIA[categoria] ?? categoria;
  const fila = buscarFila(version.filas, categoria, via?.tipo);
  if (!fila) {
    const motivo = via
      ? `La tabla de reglas no dice qué prioridad tiene "${nombreCategoria}" en esta calle`
      : `Sin calle no se sabe si es una vía primaria: una persona debe revisar la prioridad de "${nombreCategoria}"`;
    return {
      prioridad: 'media',
      requiereRevisionHumana: true,
      explicacion: `${motivo}. Mientras tanto queda como prioridad media (reglas versión ${version.version}).`,
      fila: null,
    };
  }
  const dondeAplica =
    fila.tipoVia === 'cualquiera'
      ? 'en cualquier calle'
      : `en una vía ${fila.tipoVia}${via ? ` (${via.nombre})` : ''}`;
  const revision = fila.requiereRevisionHumana ? ' Una persona debe revisarlo antes de turnarlo.' : '';
  return {
    prioridad: fila.prioridad,
    requiereRevisionHumana: fila.requiereRevisionHumana,
    explicacion: `Prioridad ${NOMBRE_PRIORIDAD[fila.prioridad].toLowerCase()}: "${nombreCategoria}" ${dondeAplica} es prioridad ${NOMBRE_PRIORIDAD[fila.prioridad].toLowerCase()} según las reglas versión ${version.version}.${revision}`,
    fila,
  };
}

/**
 * Clasifica un reporte.
 * @returns {{ categoria, prioridad, areaId, confianzaIA, palabrasClave, requiereRevisionHumana, explicacionPrioridad, versionReglas }}
 */
export function clasificar({ descripcion, via, version, jerga = [], categorias = [] }) {
  const texto = aplicarJerga(descripcion, jerga);
  const { puntos, encontradas } = puntuar(texto);
  const ordenadas = Object.entries(puntos).sort((a, b) => b[1] - a[1]);

  let categoria = 'otro';
  let confianzaIA = 30;
  if (ordenadas.length > 0) {
    const [primera, segunda] = ordenadas;
    categoria = primera[0];
    confianzaIA = Math.max(40, Math.min(97, 58 + 13 * primera[1] - 12 * (segunda?.[1] ?? 0)));
  }

  const reglas = aplicarReglas({ categoria, via, version });
  const dudosa = confianzaIA < 60;
  const categoriaCatalogo = categorias.find((c) => c.id === categoria && c.activa !== false);

  return {
    categoria,
    prioridad: reglas.prioridad,
    areaId: categoriaCatalogo?.areaId ?? null,
    confianzaIA,
    palabrasClave: encontradas[categoria] ?? [],
    requiereRevisionHumana: reglas.requiereRevisionHumana || dudosa || !categoriaCatalogo?.areaId,
    explicacionPrioridad: dudosa && !reglas.requiereRevisionHumana
      ? `${reglas.explicacion} El sistema no está seguro de la categoría: una persona debe revisarlo.`
      : reglas.explicacion,
    versionReglas: version.version,
  };
}
