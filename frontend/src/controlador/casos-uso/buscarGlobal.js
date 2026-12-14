/**
 * Buscador de la barra superior: reportes (folio, colonia, descripción) y colonias.
 * Las páginas de la aplicación las agrega Navegación, porque dependen de las rutas.
 */
export const buscarGlobal = ({ reportes, catalogos }) => async (texto, limite = 5) => {
  const limpio = String(texto ?? '').trim();
  if (limpio.length < 2) return { reportes: [], colonias: [] };
  const [encontrados, colonias] = await Promise.all([
    reportes.buscar(limpio, limite),
    catalogos.listar('colonias', { texto: limpio, activos: true }),
  ]);
  return { reportes: encontrados, colonias: colonias.slice(0, limite) };
};
