import { createPortal } from 'react-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';
import Logotipo from './Logotipo.jsx';

function Lista({ elementos, encogido, Enlace, alNavegar }) {
  return (
    <ul className="flex flex-col gap-1">
      {elementos.map((e) => {
        const Icono = e.icono;
        return (
          <li key={e.id} className="group relative">
            <Enlace
              href={e.href}
              onClick={alNavegar}
              aria-current={e.activo ? 'page' : undefined}
              aria-label={encogido ? e.etiqueta : undefined}
              className={unir(
                'flex min-h-control items-center gap-3 rounded-boton px-3 font-medium transition-colors',
                encogido && 'justify-center px-0',
                e.activo ? 'bg-primario text-sobre-primario shadow-suave' : 'text-texto-suave hover:bg-sutil hover:text-texto',
              )}
            >
              {Icono && <Icono className="size-5 shrink-0" aria-hidden="true" />}
              {!encogido && <span className="flex-1 truncate">{e.etiqueta}</span>}
              {!encogido && e.contador > 0 && (
                <span className={unir('rounded-full px-2 text-sm font-semibold', e.activo ? 'bg-sobre-primario/20' : 'bg-sutil-fuerte text-texto')}>{e.contador}</span>
              )}
            </Enlace>
            {encogido && (
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 rounded-campo bg-texto px-3 py-1.5 text-sm font-medium whitespace-nowrap text-superficie opacity-0 shadow-media transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              >
                {e.etiqueta}
                {e.contador > 0 && ` (${e.contador})`}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Grupos con título (en encogido, el título se vuelve una línea divisoria). */
function Grupos({ grupos, encogido, Enlace, alNavegar }) {
  return (
    <div className="flex flex-col gap-5">
      {grupos.map((g, i) => (
        <section key={g.id ?? i} aria-label={g.titulo}>
          {g.titulo &&
            (encogido ? (
              i > 0 && <hr className="mx-2 mb-3 border-borde" />
            ) : (
              <h2 className="mb-1.5 px-3 text-sm font-semibold text-texto-tenue">{g.titulo}</h2>
            ))}
          <Lista elementos={g.elementos} encogido={encogido} Enlace={Enlace} alNavegar={alNavegar} />
        </section>
      ))}
    </div>
  );
}

/**
 * Menú lateral: versión ancha, versión encogida (solo íconos, con su nombre al enfocar) y panel para celular.
 * @param {{
 *   elementos?: { id, etiqueta, icono, href, activo?: boolean, contador?: number }[],
 *   grupos?: { id, titulo, elementos }[],   en lugar de `elementos`: opciones agrupadas con título
 *   elementosPie?: elementos[],             opciones fijas al pie (se ven también encogido)
 *   encogido: boolean, alAlternar: () => void,
 *   abiertoMovil: boolean, alCerrarMovil: () => void,
 *   Enlace?: any,  componente para navegar (recibe href, className, onClick, aria-current); por defecto <a>
 *   pie?: any,
 * }} props
 */
export default function MenuLateral({ elementos, grupos, elementosPie, encogido, alAlternar, abiertoMovil, alCerrarMovil, Enlace = 'a', pie }) {
  const { montado, saliendo } = usePresencia(abiertoMovil);
  const refMovil = useAtraparFoco(abiertoMovil, alCerrarMovil);
  const lista = grupos ?? [{ id: 'todo', elementos: elementos ?? [] }];
  useBloquearDesplazamiento(abiertoMovil);

  return (
    <>
      {/* Computadora y tablet */}
      <aside
        aria-label="Menú principal"
        className={unir(
          'sticky top-0 z-20 hidden h-dvh shrink-0 flex-col border-r border-borde bg-superficie transition-[width] duration-200 lg:flex',
          encogido ? 'w-20' : 'w-64',
        )}
      >
        <div className={unir('flex min-h-16 items-center border-b border-borde py-2', encogido ? 'justify-center px-2' : 'px-5')}>
          <Logotipo compacto={encogido} />
        </div>
        {/* Encogido no se recorta: el nombre de cada ícono sale por fuera del menú. */}
        <nav aria-label="Secciones" className={unir('flex-1 p-3', !encogido && 'overflow-y-auto')}>
          <Grupos grupos={lista} encogido={encogido} Enlace={Enlace} />
        </nav>
        {elementosPie?.length > 0 && (
          <div className="border-t border-borde p-3">
            <Lista elementos={elementosPie} encogido={encogido} Enlace={Enlace} />
          </div>
        )}
        {pie && !encogido && <div className="border-t border-borde p-3">{pie}</div>}
        <div className="border-t border-borde p-3">
          <button
            type="button"
            onClick={alAlternar}
            aria-label={encogido ? 'Mostrar el menú completo' : 'Encoger el menú'}
            aria-expanded={!encogido}
            className={unir('flex min-h-control w-full items-center gap-3 rounded-boton px-3 text-texto-suave hover:bg-sutil hover:text-texto', encogido && 'justify-center px-0')}
          >
            {encogido ? <PanelLeftOpen className="size-5" aria-hidden="true" /> : <PanelLeftClose className="size-5" aria-hidden="true" />}
            {!encogido && <span className="font-medium">Encoger menú</span>}
          </button>
        </div>
      </aside>

      {/* Celular: panel desplegable */}
      {montado &&
        createPortal(
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} onClick={alCerrarMovil} aria-hidden="true" />
            <aside
              ref={refMovil}
              role="dialog"
              aria-modal="true"
              aria-label="Menú principal"
              tabIndex={-1}
              className={unir(
                'relative flex h-full w-72 max-w-(--t-ancho-panel-movil) flex-col bg-superficie shadow-media outline-none',
                animar(saliendo ? 'slideOutLeft' : 'slideInLeft', { rapida: true }),
              )}
            >
              <div className="flex min-h-16 items-center justify-between gap-3 border-b border-borde px-5 py-2">
                <Logotipo />
                <button type="button" onClick={alCerrarMovil} aria-label="Cerrar menú" className="-mr-2 flex size-control items-center justify-center rounded-boton text-texto-suave hover:bg-sutil">
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Secciones" className="flex-1 overflow-y-auto p-3">
                <Grupos grupos={lista} encogido={false} Enlace={Enlace} alNavegar={alCerrarMovil} />
              </nav>
              {elementosPie?.length > 0 && (
                <div className="border-t border-borde p-3">
                  <Lista elementos={elementosPie} encogido={false} Enlace={Enlace} alNavegar={alCerrarMovil} />
                </div>
              )}
              {pie && <div className="border-t border-borde p-3">{pie}</div>}
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
