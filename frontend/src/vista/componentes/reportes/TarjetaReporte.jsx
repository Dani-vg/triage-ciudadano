import { Clock, MapPin } from 'lucide-react';
import { NOMBRE_CATEGORIA } from '../../../modelo/entidades/constantes.js';
import { InsigniaEstado, InsigniaPrioridad } from '../base/Insignias.jsx';
import { animar } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { fechaLegible, tiempoRelativo } from '../utilidades/formato.js';

/**
 * Tarjeta de reporte: folio, categoría, colonia, prioridad, estado y "hace cuánto".
 * @param {{ reporte, nombreColonia?: string, nombreCategoria?: string, alAbrir?: () => void,
 *           acciones?: any, nuevo?: boolean, ocultarEstado?: boolean }} props
 * `nuevo` hace la entrada con fadeIn (reportes que llegan en tiempo real).
 */
export default function TarjetaReporte({ reporte, nombreColonia, nombreCategoria, alAbrir, acciones, nuevo = false, ocultarEstado = false, className, ...resto }) {
  const categoria = nombreCategoria ?? NOMBRE_CATEGORIA[reporte.categoria] ?? 'Sin clasificar';
  const Contenedor = alAbrir ? 'button' : 'div';
  return (
    <article
      className={unir(
        'rounded-tarjeta border border-borde bg-superficie shadow-suave transition-shadow',
        alAbrir && 'hover:shadow-media',
        nuevo && animar('fadeIn', { rapida: true }),
        className,
      )}
      {...resto}
    >
      <Contenedor
        type={alAbrir ? 'button' : undefined}
        onClick={alAbrir}
        className="flex w-full flex-col gap-3 rounded-tarjeta p-4 text-left"
        aria-label={alAbrir ? `Ver reporte ${reporte.folio}: ${categoria}` : undefined}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-primario-texto">{reporte.folio}</p>
            <p className="mt-0.5 truncate font-semibold">{categoria}</p>
          </div>
          <InsigniaPrioridad prioridad={reporte.prioridad} />
        </div>
        {nombreColonia && (
          <p className="flex items-center gap-1.5 text-sm text-texto-suave">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{nombreColonia}</span>
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!ocultarEstado && <InsigniaEstado estado={reporte.estado} />}
          <time dateTime={reporte.fechaReporte} title={fechaLegible(reporte.fechaReporte)} className="flex items-center gap-1.5 text-sm text-texto-tenue">
            <Clock className="size-4" aria-hidden="true" />
            {tiempoRelativo(reporte.fechaReporte)}
          </time>
        </div>
      </Contenedor>
      {acciones && <div className="border-t border-borde px-4 py-3">{acciones}</div>}
    </article>
  );
}
