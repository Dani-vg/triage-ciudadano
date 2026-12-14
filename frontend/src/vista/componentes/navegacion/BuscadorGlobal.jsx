import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, LoaderCircle, Search, X } from 'lucide-react';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';

/**
 * Buscador global: se abre con clic o con Ctrl + K y muestra resultados agrupados.
 * @param {{
 *   alBuscar: (texto) => Promise<{ id, titulo, resultados: { id, titulo, subtitulo?, icono? }[] }[]>,
 *   alElegir: (resultado, grupo) => void,
 *   placeholder?: string,
 *   textoVacio?: string,             mensaje cuando no hay resultados
 *   alVerTodos?: (texto) => void,    si se da, aparece "Ver todos los resultados" al pie
 * }} props
 * En celular el botón es solo una lupa y el buscador ocupa todo el ancho arriba.
 */
export default function BuscadorGlobal({ alBuscar, alElegir, placeholder = 'Busca un folio, colonia, descripción o página', textoVacio, alVerTodos }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState('');
  const [grupos, setGrupos] = useState([]);
  const [estado, setEstado] = useState('inicio'); // inicio | buscando | listo | error
  const [resaltado, setResaltado] = useState(0);
  const { montado, saliendo } = usePresencia(abierto, 200);
  const ref = useAtraparFoco(abierto, () => setAbierto(false));
  const consulta = useRef(0);
  useBloquearDesplazamiento(abierto);

  // Ctrl + K (o Cmd + K) abre el buscador desde cualquier lugar.
  useEffect(() => {
    const alTecla = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAbierto(true);
      }
    };
    window.addEventListener('keydown', alTecla);
    return () => window.removeEventListener('keydown', alTecla);
  }, []);

  useEffect(() => {
    if (!abierto) {
      // Al cerrar se olvida la búsqueda: la próxima vez empieza en blanco.
      setTexto('');
      return undefined;
    }
    const limpio = texto.trim();
    if (limpio.length < 2) {
      setGrupos([]);
      setEstado('inicio');
      return undefined;
    }
    setEstado('buscando');
    const numero = ++consulta.current;
    const reloj = setTimeout(async () => {
      try {
        const resultado = await alBuscar(limpio);
        if (numero !== consulta.current) return;
        setGrupos(resultado.filter((g) => g.resultados.length > 0));
        setResaltado(0);
        setEstado('listo');
      } catch {
        if (numero === consulta.current) setEstado('error');
      }
    }, 250);
    return () => clearTimeout(reloj);
  }, [texto, abierto, alBuscar]);

  const planos = grupos.flatMap((g) => g.resultados.map((r) => ({ resultado: r, grupo: g })));

  function elegir(indice) {
    const elegido = planos[indice];
    if (!elegido) return;
    setAbierto(false);
    setTexto('');
    alElegir(elegido.resultado, elegido.grupo);
  }

  let indiceGlobal = -1;

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label="Buscar"
        className="flex size-control items-center justify-center rounded-boton text-texto-suave transition-colors hover:bg-sutil hover:text-texto sm:hidden"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label="Buscar (Ctrl + K)"
        className="hidden min-h-control w-full sm:flex max-w-md items-center gap-3 rounded-boton border border-borde bg-sutil px-3.5 text-texto-suave transition-colors hover:border-borde-fuerte hover:text-texto"
      >
        <Search className="size-5 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">Buscar…</span>
        <kbd className="hidden rounded-campo border border-borde-fuerte bg-superficie px-1.5 text-sm font-medium text-texto-suave md:inline">Ctrl K</kbd>
      </button>

      {montado &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-start justify-center sm:p-4 sm:pt-(--t-margen-ventana)">
            <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} onClick={() => setAbierto(false)} aria-hidden="true" />
            <div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label="Buscar"
              className={unir('relative w-full overflow-hidden bg-superficie shadow-media sm:max-w-xl sm:rounded-tarjeta', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))}
            >
              <div className="flex items-center gap-3 border-b border-borde px-4">
                {estado === 'buscando' ? <LoaderCircle className="size-5 animate-spin text-texto-tenue" aria-hidden="true" /> : <Search className="size-5 text-texto-tenue" aria-hidden="true" />}
                <input
                  data-foco-inicial
                  role="combobox"
                  aria-expanded={planos.length > 0}
                  aria-controls="buscador-resultados"
                  aria-activedescendant={planos[resaltado] ? `resultado-${resaltado}` : undefined}
                  aria-label="Qué quieres buscar"
                  autoComplete="off"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setResaltado((i) => Math.min(i + 1, planos.length - 1));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setResaltado((i) => Math.max(i - 1, 0));
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                      elegir(resaltado);
                    }
                  }}
                  placeholder={placeholder}
                  className="min-h-14 flex-1 bg-transparent text-base text-texto outline-none placeholder:text-texto-tenue"
                />
                <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar buscador" className="flex size-control items-center justify-center rounded-boton text-texto-suave hover:bg-sutil">
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <div id="buscador-resultados" role="listbox" aria-label="Resultados" className="max-h-(--t-alto-lista) overflow-y-auto p-2">
                {estado === 'inicio' && <p className="px-3 py-6 text-center text-texto-suave">Escribe al menos 2 letras para buscar.</p>}
                {estado === 'error' && (
                  <p className="flex items-center justify-center gap-2 px-3 py-6 text-texto-suave">
                    <CircleAlert className="size-5 text-error" aria-hidden="true" />
                    No pudimos buscar. Intenta de nuevo.
                  </p>
                )}
                {estado === 'listo' && planos.length === 0 && <p className="px-3 py-6 text-center text-texto-suave">{textoVacio ?? `No encontramos nada con “${texto.trim()}”.`}</p>}
                {grupos.map((grupo) => (
                  <div key={grupo.id} role="group" aria-label={grupo.titulo} className="mb-2 last:mb-0">
                    <p className="px-3 pt-2 pb-1 text-sm font-semibold text-texto-tenue">{grupo.titulo}</p>
                    {grupo.resultados.map((r) => {
                      indiceGlobal += 1;
                      const indice = indiceGlobal;
                      const Icono = r.icono;
                      return (
                        <div
                          key={r.id}
                          id={`resultado-${indice}`}
                          role="option"
                          aria-selected={indice === resaltado}
                          onMouseEnter={() => setResaltado(indice)}
                          onClick={() => elegir(indice)}
                          className={unir('flex min-h-control cursor-pointer items-center gap-3 rounded-campo px-3 py-2', indice === resaltado && 'bg-sutil')}
                        >
                          {Icono && <Icono className="size-5 shrink-0 text-texto-tenue" aria-hidden="true" />}
                          <div className="min-w-0">
                            <p className="truncate font-medium">{r.titulo}</p>
                            {r.subtitulo && <p className="truncate text-sm text-texto-suave">{r.subtitulo}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              {alVerTodos && estado === 'listo' && planos.length > 0 && (
                <div className="border-t border-borde p-2">
                  <button
                    type="button"
                    onClick={() => {
                      const buscado = texto.trim();
                      setAbierto(false);
                      setTexto('');
                      alVerTodos(buscado);
                    }}
                    className="flex min-h-control w-full items-center justify-center rounded-campo px-3 font-semibold text-primario-texto hover:bg-sutil"
                  >
                    Ver todos los resultados
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
