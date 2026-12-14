import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';
import { unir } from '../utilidades/clases.js';

/** Hoja que sube desde abajo (pensada para celular). */
export default function HojaInferior({ abierto, alCerrar, titulo, children, className }) {
  const { montado, saliendo } = usePresencia(abierto);
  const ref = useAtraparFoco(abierto, alCerrar);
  useBloquearDesplazamiento(abierto);
  if (!montado) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end">
      <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} onClick={alCerrar} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        className={unir(
          'relative max-h-(--t-alto-hoja) w-full overflow-y-auto rounded-t-tarjeta bg-superficie p-5 pb-8 shadow-media outline-none',
          animar(saliendo ? 'slideOutDown' : 'slideInUp', { rapida: true }),
          className,
        )}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-sutil-fuerte" aria-hidden="true" />
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button type="button" onClick={alCerrar} aria-label="Cerrar" className="-m-2 flex size-control items-center justify-center rounded-boton text-texto-suave hover:bg-sutil">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
