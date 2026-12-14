/** tipo: colonias, vias, categorias, areas o jerga. */
export const listarCatalogo = ({ catalogos }) => async (tipo, busqueda) => catalogos.listar(tipo, busqueda);
