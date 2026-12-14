/** ¿Qué prioridad daría la tabla vigente a esta categoría y tipo de calle? */
export const probarRegla = ({ reglas }) => async (categoria, tipoVia) => reglas.probar(categoria, tipoVia);
