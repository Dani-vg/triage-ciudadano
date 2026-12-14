import { useRef } from 'react';
import { unir } from '../utilidades/clases.js';

/**
 * Pestañas. `pestanas`: [{ id, etiqueta, icono?, contador? }]. Se recorren con las flechas.
 * El contenido lo pinta quien las usa; `idPanel(id)` (opcional) enlaza cada pestaña con su panel.
 */
export default function Pestanas({ pestanas, activa, alCambiar, etiqueta = 'Secciones', idPanel, className }) {
  const refs = useRef({});
  function alTeclear(evento, indice) {
    const mover = { ArrowRight: 1, ArrowLeft: -1, Home: -indice, End: pestanas.length - 1 - indice }[evento.key];
    if (mover === undefined) return;
    evento.preventDefault();
    const siguiente = pestanas[(indice + mover + pestanas.length) % pestanas.length];
    alCambiar(siguiente.id);
    refs.current[siguiente.id]?.focus();
  }
  return (
    <div
      role="tablist"
      aria-label={etiqueta}
      className={unir('flex gap-1 overflow-x-auto rounded-boton bg-sutil p-1 [scrollbar-width:none]', className)}
    >
      {pestanas.map((p, indice) => {
        const seleccionada = p.id === activa;
        const Icono = p.icono;
        return (
          <button
            key={p.id}
            ref={(el) => (refs.current[p.id] = el)}
            role="tab"
            type="button"
            id={`pestana-${p.id}`}
            aria-selected={seleccionada}
            aria-controls={idPanel?.(p.id)}
            tabIndex={seleccionada ? 0 : -1}
            onClick={() => alCambiar(p.id)}
            onKeyDown={(e) => alTeclear(e, indice)}
            className={unir(
              'inline-flex min-h-control shrink-0 items-center gap-2 rounded-campo px-4 text-sm font-semibold whitespace-nowrap transition-colors',
              seleccionada ? 'bg-superficie text-texto shadow-suave' : 'text-texto-suave hover:text-texto',
            )}
          >
            {Icono && <Icono className="size-4" aria-hidden="true" />}
            {p.etiqueta}
            {p.contador !== undefined && (
              <span className="rounded-full bg-sutil-fuerte px-2 text-sm text-texto-suave">{p.contador}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
