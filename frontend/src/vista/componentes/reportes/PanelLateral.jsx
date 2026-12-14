import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';
import { unir } from '../utilidades/clases.js';

/**
 * Panel que se abre desde la derecha para ver un detalle sin salir de la pantalla.
 * En celular ocupa todo el ancho. `pie` queda fijo abajo (por ejemplo, las acciones).
 */
export default function PanelLateral({ abierto, alCerrar, titulo, subtitulo, children, pie, className }) {
  const { montado, saliendo } = usePresencia(abierto);
  const ref = useAtraparFoco(abierto, alCerrar);
  useBloquearDesplazamiento(abierto);
  if (!montado) return null;
  return createPortal(
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} onClick={alCerrar} aria-hidden="true" />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-titulo"
        tabIndex={-1}
        className={unir(
          'relative flex h-full w-full max-w-panel flex-col bg-superficie shadow-media outline-none sm:rounded-l-tarjeta',
          animar(saliendo ? 'slideOutRight' : 'slideInRight', { rapida: true }),
          className,
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-borde px-6 py-5">
          <div className="min-w-0">
            <h2 id="panel-titulo" className="text-lg font-semibold">
              {titulo}
            </h2>
            {subtitulo && <div className="mt-1 text-sm text-texto-suave">{subtitulo}</div>}
          </div>
          <button type="button" onClick={alCerrar} aria-label="Cerrar panel" className="-m-2 flex size-control shrink-0 items-center justify-center rounded-boton text-texto-suave hover:bg-sutil hover:text-texto">
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {pie && <footer className="border-t border-borde bg-superficie px-6 py-4">{pie}</footer>}
      </aside>
    </div>,
    document.body,
  );
}
