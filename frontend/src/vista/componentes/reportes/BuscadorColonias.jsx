import { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { textoComparable } from '../../../modelo/reglas/normalizacion.js';
import { CampoBase } from '../base/Campos.jsx';
import { unir } from '../utilidades/clases.js';
import { useClicFuera } from '../utilidades/foco.js';

/**
 * Buscador de colonias que sugiere mientras se escribe.
 * `colonias`: [{ id, nombre }] (ya activas). `valor`: id elegido. `alCambiar(id | null)`.
 */
export default function BuscadorColonias({
  colonias = [],
  valor,
  alCambiar,
  alSalir,
  etiqueta = 'Colonia',
  ayuda = 'Escribe para buscar',
  error,
  requerido,
  disabled,
  className,
}) {
  const elegida = colonias.find((c) => c.id === valor);
  const [texto, setTexto] = useState(null); // null = mostrar el nombre elegido
  const [abierto, setAbierto] = useState(false);
  const [resaltada, setResaltada] = useState(0);
  const ref = useClicFuera(abierto, () => cerrar());

  const sugerencias = useMemo(() => {
    const buscado = textoComparable(texto ?? '');
    return colonias.filter((c) => !buscado || textoComparable(c.nombre).includes(buscado)).slice(0, 8);
  }, [colonias, texto]);

  function cerrar() {
    setAbierto(false);
    setTexto(null);
    alSalir?.();
  }

  function elegir(colonia) {
    alCambiar(colonia.id);
    setTexto(null);
    setAbierto(false);
  }

  return (
    <CampoBase etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} className={className}>
      {(a11y) => (
        <div ref={ref} className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-texto-tenue" aria-hidden="true" />
          <input
            id={a11y.id}
            role="combobox"
            aria-expanded={abierto}
            aria-controls={`${a11y.id}-lista`}
            aria-autocomplete="list"
            aria-activedescendant={abierto && sugerencias[resaltada] ? `${a11y.id}-${sugerencias[resaltada].id}` : undefined}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.invalido || undefined}
            aria-required={requerido || undefined}
            autoComplete="off"
            disabled={disabled}
            placeholder="Busca la colonia"
            value={texto ?? elegida?.nombre ?? ''}
            onFocus={() => setAbierto(true)}
            onChange={(e) => {
              setTexto(e.target.value);
              setResaltada(0);
              setAbierto(true);
              if (valor) alCambiar(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setAbierto(true);
                setResaltada((i) => Math.min(i + 1, sugerencias.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setResaltada((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter' && abierto && sugerencias[resaltada]) {
                e.preventDefault();
                elegir(sugerencias[resaltada]);
              } else if (e.key === 'Tab' && abierto) {
                cerrar();
              }
            }}
            className={unir(
              'w-full min-h-control rounded-campo border bg-superficie pr-3.5 pl-11 text-base text-texto placeholder:text-texto-tenue outline-none',
              'focus:border-primario-hover focus:ring-2 focus:ring-primario-suave disabled:bg-sutil',
              error ? 'border-error' : 'border-borde-fuerte',
            )}
          />
          {abierto && (
            <ul id={`${a11y.id}-lista`} role="listbox" aria-label="Colonias" className="absolute top-full right-0 left-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-tarjeta border border-borde bg-superficie p-1.5 shadow-media">
              {sugerencias.length === 0 ? (
                <li className="px-3 py-3 text-sm text-texto-suave">No encontramos esa colonia. Revisa cómo se escribe.</li>
              ) : (
                sugerencias.map((colonia, i) => (
                  <li
                    key={colonia.id}
                    id={`${a11y.id}-${colonia.id}`}
                    role="option"
                    aria-selected={colonia.id === valor}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => elegir(colonia)}
                    onMouseEnter={() => setResaltada(i)}
                    className={unir('flex min-h-control cursor-pointer items-center gap-2 rounded-campo px-3', i === resaltada && 'bg-sutil')}
                  >
                    <MapPin className="size-4 text-texto-tenue" aria-hidden="true" />
                    {colonia.nombre}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </CampoBase>
  );
}
