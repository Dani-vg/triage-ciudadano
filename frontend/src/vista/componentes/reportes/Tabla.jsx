import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import ErrorCarga from '../base/ErrorCarga.jsx';
import { EsqueletoTabla, EsqueletoTarjeta } from '../base/Esqueletos.jsx';
import { unir } from '../utilidades/clases.js';
import Paginacion from './Paginacion.jsx';

/**
 * Tabla que se puede ordenar por columna y tiene paginación. En celular se convierte en lista de tarjetas.
 * @param {{
 *   columnas: { id: string, titulo: string, ordenable?: boolean, render?: (fila) => any, className?: string }[],
 *   filas: object[], claveFila?: (fila) => string, titulo: string,
 *   orden?: { campo: string, direccion: 'asc'|'desc' }, alOrdenar?: (campo, direccion) => void,
 *   alElegirFila?: (fila) => void, renderTarjeta: (fila) => any,
 *   cargando?: boolean, vacio?: any, error?: string|any, alReintentar?: () => void,   error en texto = bloque con "Volver a intentar"
 *   paginacion?: { pagina, total, porPagina, alCambiar }
 * }} props
 */
export default function Tabla({
  columnas,
  filas,
  claveFila = (f) => f.id,
  titulo,
  orden,
  alOrdenar,
  alElegirFila,
  renderTarjeta,
  cargando = false,
  vacio,
  error,
  alReintentar,
  paginacion,
  className,
}) {
  if (cargando) {
    return (
      <>
        <EsqueletoTabla columnas={columnas.length} className="hidden md:block" />
        <div className="flex flex-col gap-3 md:hidden">
          <EsqueletoTarjeta />
          <EsqueletoTarjeta />
        </div>
      </>
    );
  }
  if (error) {
    if (typeof error !== 'string') return error;
    return (
      <div className="rounded-tarjeta border border-borde bg-superficie px-5 shadow-suave">
        <ErrorCarga mensaje={error} alReintentar={alReintentar} />
      </div>
    );
  }
  if (!filas?.length) return vacio ?? null;

  function ordenarPor(columna) {
    if (!columna.ordenable || !alOrdenar) return;
    const misma = orden?.campo === columna.id;
    alOrdenar(columna.id, misma && orden.direccion === 'asc' ? 'desc' : 'asc');
  }

  return (
    <div className={unir('flex flex-col gap-4', className)}>
      {/* Computadora y tablet: tabla */}
      <div className="hidden overflow-x-auto rounded-tarjeta border border-borde bg-superficie shadow-suave md:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{titulo}</caption>
          <thead>
            <tr className="border-b border-borde bg-sutil">
              {columnas.map((c) => {
                const activa = orden?.campo === c.id;
                const Icono = activa ? (orden.direccion === 'asc' ? ArrowUp : ArrowDown) : ChevronsUpDown;
                return (
                  <th
                    key={c.id}
                    scope="col"
                    aria-sort={activa ? (orden.direccion === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={unir('px-4 py-3 text-sm font-semibold text-texto-suave', c.className)}
                  >
                    {c.ordenable && alOrdenar ? (
                      <button type="button" onClick={() => ordenarPor(c)} className="-mx-2 inline-flex min-h-9 items-center gap-1.5 rounded-campo px-2 hover:bg-sutil-fuerte hover:text-texto">
                        {c.titulo}
                        <Icono className={unir('size-4', !activa && 'opacity-50')} aria-hidden="true" />
                      </button>
                    ) : (
                      c.titulo
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <tr
                key={claveFila(fila)}
                tabIndex={alElegirFila ? 0 : undefined}
                onClick={alElegirFila ? () => alElegirFila(fila) : undefined}
                onKeyDown={
                  alElegirFila
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          alElegirFila(fila);
                        }
                      }
                    : undefined
                }
                className={unir('border-b border-borde last:border-0', alElegirFila && 'cursor-pointer transition-colors hover:bg-sutil focus-visible:bg-sutil')}
              >
                {columnas.map((c) => (
                  <td key={c.id} className={unir('px-4 py-3.5 align-middle', c.className)}>
                    {c.render ? c.render(fila) : fila[c.id]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Celular: lista de tarjetas */}
      <ul className="flex flex-col gap-3 md:hidden" aria-label={titulo}>
        {filas.map((fila) => (
          <li key={claveFila(fila)}>{renderTarjeta(fila)}</li>
        ))}
      </ul>

      {paginacion && <Paginacion {...paginacion} />}
    </div>
  );
}
