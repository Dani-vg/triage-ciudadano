/** Lista paginada de reportes con filtros (fecha, colonia, prioridad, estado, área y texto). */
export const listarReportes = ({ reportes }) => async (filtros = {}, pagina = 1) =>
  reportes.listar(filtros, pagina);
