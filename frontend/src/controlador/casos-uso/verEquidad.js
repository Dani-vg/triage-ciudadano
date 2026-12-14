/** Atención por colonia, sin ponderar por cuántos reportes manda cada una. */
export const verEquidad = ({ indicadores }) => async (periodo = '30d', categoria = null) =>
  indicadores.equidad(periodo, categoria);
