// Repositorio de catálogos simulado: colonias, vías, categorías, áreas y jerga.
import { normalizarArea } from '../../../entidades/area.js';
import { normalizarCategoria } from '../../../entidades/categoria.js';
import { normalizarColonia } from '../../../entidades/colonia.js';
import { TIPOS_CATALOGO } from '../../../entidades/constantes.js';
import { normalizarTermino } from '../../../entidades/termino.js';
import { normalizarVia } from '../../../entidades/via.js';
import { ErrorNoEncontrado, ErrorValidacion } from '../../../errores/index.js';
import { normalizarElementoCatalogo, validarElementoCatalogo } from '../../../reglas/catalogos.js';
import { textoComparable } from '../../../reglas/normalizacion.js';

const ADMIN = ['administrador'];
const NORMALIZAR = {
  colonias: normalizarColonia,
  vias: normalizarVia,
  categorias: normalizarCategoria,
  areas: normalizarArea,
  jerga: normalizarTermino,
};

/** id legible para las categorías nuevas ("Árbol caído" -> "arbolCaido"). */
function idCategoria(nombre, existentes) {
  const base = textoComparable(nombre)
    .replace(/[^a-z0-9 ]/g, '')
    .split(' ')
    .filter(Boolean)
    .map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1)))
    .join('');
  let id = base || 'categoria';
  let n = 2;
  while (existentes.some((c) => c.id === id)) id = `${base}${n++}`;
  return id;
}

export function crearRepositorioCatalogos({ db, peticion, copiar }) {
  const lista = (tipo) => {
    if (!TIPOS_CATALOGO.includes(tipo)) throw new ErrorNoEncontrado('Ese catálogo no existe');
    return db[tipo];
  };
  const contexto = () => ({
    catalogos: { colonias: db.colonias, vias: db.vias, categorias: db.categorias, areas: db.areas, jerga: db.jerga },
  });
  const exigirValido = (tipo, datos) => {
    const resultado = validarElementoCatalogo(tipo, datos, contexto());
    if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
    return normalizarElementoCatalogo(tipo, datos);
  };

  return {
    async listar(tipo, busqueda) {
      await peticion();
      const opciones = typeof busqueda === 'string' ? { texto: busqueda } : (busqueda ?? {});
      const texto = textoComparable(opciones.texto ?? '');
      return copiar(
        lista(tipo)
          .filter((e) => !opciones.activos || e.activa !== false)
          .filter((e) => !opciones.coloniaId || e.coloniaId === opciones.coloniaId)
          .filter((e) => !texto || textoComparable(e.nombre ?? `${e.termino} ${e.equivalente}`).includes(texto))
          .sort((a, b) => (a.nombre ?? a.termino).localeCompare(b.nombre ?? b.termino, 'es')),
      );
    },

    async crear(tipo, datos) {
      await peticion({ roles: ADMIN });
      const elementos = lista(tipo);
      const { id: _id, ...limpios } = exigirValido(tipo, { ...datos, id: undefined });
      const id = tipo === 'categorias' ? idCategoria(limpios.nombre, elementos) : db.crearId();
      const elemento = NORMALIZAR[tipo]({ ...limpios, id, activa: true });
      elementos.push(elemento);
      return copiar(elemento);
    },

    async editar(tipo, id, datos) {
      await peticion({ roles: ADMIN });
      const elemento = lista(tipo).find((e) => e.id === id);
      if (!elemento) throw new ErrorNoEncontrado('No encontramos ese elemento');
      const { id: _id, ...limpios } = exigirValido(tipo, { ...elemento, ...datos, id });
      Object.assign(elemento, NORMALIZAR[tipo]({ ...elemento, ...limpios, id }));
      return copiar(elemento);
    },

    async desactivar(tipo, id) {
      await peticion({ roles: ADMIN });
      const elemento = lista(tipo).find((e) => e.id === id);
      if (!elemento) throw new ErrorNoEncontrado('No encontramos ese elemento');
      elemento.activa = false;
      return copiar(elemento);
    },
  };
}
