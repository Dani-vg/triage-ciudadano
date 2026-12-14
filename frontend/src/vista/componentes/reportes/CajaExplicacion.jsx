import { Info } from 'lucide-react';
import { InsigniaPrioridad } from '../base/Insignias.jsx';
import { unir } from '../utilidades/clases.js';

/** Dice en una frase por qué el reporte recibió su prioridad y con qué versión de las reglas. */
export default function CajaExplicacion({ prioridad, explicacion, versionReglas, className }) {
  return (
    <div className={unir('flex gap-3 rounded-tarjeta border border-borde bg-sutil p-4', className)}>
      <Info className="mt-0.5 size-5 shrink-0 text-primario-texto" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">¿Por qué esta prioridad?</p>
          <InsigniaPrioridad prioridad={prioridad} />
        </div>
        <p className="text-texto-suave">{explicacion ?? 'Todavía no hay explicación para este reporte.'}</p>
        {versionReglas && <p className="text-sm text-texto-tenue">Evaluado con las reglas versión {versionReglas}</p>}
      </div>
    </div>
  );
}
