/**
 * Contrato del repositorio de catálogos.
 * tipo: 'colonias' | 'vias' | 'categorias' | 'areas' | 'jerga'
 *
 * listar(tipo, busqueda)     -> Promise<Elemento[]>  busqueda: texto, o { texto?, coloniaId?, activos? }
 * crear(tipo, datos)         -> Promise<Elemento>    solo administrador
 * editar(tipo, id, datos)    -> Promise<Elemento>    solo administrador
 * desactivar(tipo, id)       -> Promise<Elemento>    solo administrador; nada se borra
 */
export const CONTRATO_CATALOGOS = ['listar', 'crear', 'editar', 'desactivar'];
