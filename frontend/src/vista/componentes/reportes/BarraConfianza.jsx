import { ShieldAlert, Sparkles } from 'lucide-react';
import { unir } from '../utilidades/clases.js';

/**
 * Qué tan segura está la IA de la categoría: porcentaje, palabras clave y,
 * si hace falta, la etiqueta "Requiere revisión humana". No usa colores de prioridad.
 */
export default function BarraConfianza({ porcentaje, palabrasClave = [], requiereRevisionHumana = false, className }) {
  const valor = Math.max(0, Math.min(100, porcentaje ?? 0));
  return (
    <div className={unir('flex flex-col gap-2.5', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm font-medium">
          <Sparkles className="size-4 text-primario-texto" aria-hidden="true" />
          Confianza de la IA
        </p>
        <p className="text-sm font-semibold">{porcentaje === null || porcentaje === undefined ? 'Sin dato' : `${valor} %`}</p>
      </div>
      <div
        role="progressbar"
        aria-label="Confianza de la IA"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valor}
        className="h-2.5 overflow-hidden rounded-full bg-sutil-fuerte"
      >
        <div className="h-full rounded-full bg-primario transition-[width] duration-500" style={{ width: `${valor}%` }} />
      </div>
      {palabrasClave.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm text-texto-suave">Detectó:</span>
          {palabrasClave.map((p) => (
            <span key={p} className="rounded-full bg-sutil px-2.5 py-0.5 text-sm text-texto-suave">
              {p}
            </span>
          ))}
        </div>
      )}
      {requiereRevisionHumana && (
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primario-suave px-2.5 py-1 text-sm font-medium text-primario-texto">
          <ShieldAlert className="size-4" aria-hidden="true" />
          Requiere revisión humana
        </p>
      )}
    </div>
  );
}
