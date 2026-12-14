import { ClipboardCheck } from 'lucide-react';
import { unir } from '../utilidades/clases.js';

/** Logotipo: "Triage Ciudadano" y "Dirección de Servicios Públicos". `compacto` muestra solo el ícono. */
export default function Logotipo({ compacto = false, className }) {
  return (
    <div className={unir('flex items-center gap-3', className)}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-boton bg-primario text-sobre-primario shadow-suave">
        <ClipboardCheck className="size-6" aria-hidden="true" />
      </span>
      {compacto ? (
        <span className="sr-only">Triage Ciudadano</span>
      ) : (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="font-bold tracking-tight">Triage Ciudadano</span>
          <span className="text-sm text-texto-suave">Dirección de Servicios Públicos</span>
        </span>
      )}
    </div>
  );
}
