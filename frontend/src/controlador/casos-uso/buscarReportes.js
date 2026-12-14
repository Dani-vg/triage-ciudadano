/** Busca reportes por folio, colonia o descripción. */
export const buscarReportes = ({ reportes }) => async (texto, limite = 5) => {
  const limpio = String(texto ?? '').trim();
  if (limpio.length < 2) return [];
  return reportes.buscar(limpio, limite);
};
