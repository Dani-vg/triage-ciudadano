import { useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { animar } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { useClicFuera } from '../utilidades/foco.js';

function Chip({ filtro, alCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useClicFuera(abierto, () => setAbierto(false));
  const elegida = filtro.opciones.find((o) => o.valor === filtro.valor);
  const activo = Boolean(elegida);
  const idLista = `chip-${filtro.id}`;

  function elegir(valor) {
    alCambiar(filtro.id, valor);
    setAbierto(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={abierto ? idLista : undefined}
        onClick={() => setAbierto((a) => !a)}
        onKeyDown={(e) => e.key === 'ArrowDown' && (e.preventDefault(), setAbierto(true))}
        className={unir(
          'inline-flex min-h-control items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
          activo ? 'border-primario bg-primario-suave text-primario-texto' : 'border-borde-fuerte bg-superficie text-texto hover:bg-sutil',
        )}
      >
        <span>
          {filtro.etiqueta}
          {activo && <span className="font-semibold">: {elegida.etiqueta}</span>}
        </span>
        <ChevronDown className={unir('size-4 transition-transform', abierto && 'rotate-180')} aria-hidden="true" />
      </button>
      {abierto && (
        <ul
          id={idLista}
          role="listbox"
          aria-label={filtro.etiqueta}
          tabIndex={-1}
          ref={(el) => el?.querySelector('[aria-selected="true"], [role="option"]')?.focus()}
          onKeyDown={(e) => {
            const opciones = [...e.currentTarget.querySelectorAll('[role="option"]')];
            const indice = opciones.indexOf(document.activeElement);
            if (e.key === 'ArrowDown') opciones[Math.min(indice + 1, opciones.length - 1)]?.focus();
            if (e.key === 'ArrowUp') opciones[Math.max(indice - 1, 0)]?.focus();
            if (['ArrowDown', 'ArrowUp'].includes(e.key)) e.preventDefault();
          }}
          className={unir(
            'absolute top-full left-0 z-30 mt-2 max-h-72 min-w-56 overflow-y-auto rounded-tarjeta border border-borde bg-superficie p-1.5 shadow-media',
            animar('fadeIn', { rapida: true }),
          )}
        >
          {[{ valor: null, etiqueta: 'Todos' }, ...filtro.opciones].map((opcion) => {
            const seleccionada = opcion.valor === (filtro.valor ?? null);
            return (
              <li
                key={String(opcion.valor)}
                role="option"
                aria-selected={seleccionada}
                tabIndex={-1}
                onClick={() => elegir(opcion.valor)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), elegir(opcion.valor))}
                className="flex min-h-control cursor-pointer items-center justify-between gap-3 rounded-campo px-3 outline-none hover:bg-sutil focus:bg-sutil"
              >
                {opcion.etiqueta}
                {seleccionada && <Check className="size-4 text-primario-texto" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * Filtros en forma de chips. Genéricos: cada pantalla arma los suyos.
 * `filtros`: [{ id, etiqueta, opciones: [{ valor, etiqueta }], valor }]  (valor null = "Todos")
 * `alCambiar(id, valor)`, `alLimpiar()`.
 */
export default function FiltrosChips({ filtros, alCambiar, alLimpiar, className }) {
  const hayActivos = filtros.some((f) => f.valor !== null && f.valor !== undefined);
  return (
    <div role="group" aria-label="Filtros" className={unir('flex flex-wrap items-center gap-2', className)}>
      {filtros.map((filtro) => (
        <Chip key={filtro.id} filtro={filtro} alCambiar={alCambiar} />
      ))}
      {hayActivos && alLimpiar && (
        <button type="button" onClick={alLimpiar} className="inline-flex min-h-control items-center gap-1.5 rounded-full px-3 text-sm font-medium text-texto-suave hover:bg-sutil hover:text-texto">
          <X className="size-4" aria-hidden="true" />
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
