import { useId } from 'react';
import { NOMBRE_PERIODO, PERIODOS } from '../../../modelo/entidades/constantes.js';
import ErrorCarga from '../base/ErrorCarga.jsx';
import EstadoVacio from '../base/EstadoVacio.jsx';
import { EsqueletoGrafica } from '../base/Esqueletos.jsx';
import { unir } from '../utilidades/clases.js';

/** Selector de periodo: hoy, 7 días, 30 días. */
export function SelectorPeriodo({ valor, alCambiar, periodos = PERIODOS, etiqueta = 'Periodo' }) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="inline-flex rounded-boton bg-sutil p-1">
      {periodos.map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={valor === p}
          onClick={() => alCambiar(p)}
          className={unir(
            'min-h-9 rounded-campo px-3 text-sm font-semibold whitespace-nowrap transition-colors',
            valor === p ? 'bg-superficie text-texto shadow-suave' : 'text-texto-suave hover:text-texto',
          )}
        >
          {NOMBRE_PERIODO[p] ?? p}
        </button>
      ))}
    </div>
  );
}

/**
 * Tarjeta para una gráfica: título, filtro de periodo y descripción en texto para lectores de pantalla.
 * Maneja los estados de carga, vacío y error.
 */
export default function ContenedorGrafica({
  titulo,
  descripcion,
  periodo,
  alCambiarPeriodo,
  cargando = false,
  vacio = false,
  textoVacio = 'Todavía no hay reportes en este periodo',
  error,
  alReintentar,
  children,
  className,
}) {
  const id = useId();
  return (
    <section aria-labelledby={`${id}-titulo`} aria-describedby={descripcion ? `${id}-desc` : undefined} className={unir('flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave', className)}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={`${id}-titulo`} className="font-semibold">
          {titulo}
        </h3>
        {alCambiarPeriodo && <SelectorPeriodo valor={periodo} alCambiar={alCambiarPeriodo} etiqueta={`Periodo de ${titulo}`} />}
      </header>
      {descripcion && (
        <p id={`${id}-desc`} className="sr-only">
          {descripcion}
        </p>
      )}
      {cargando ? (
        <EsqueletoGrafica />
      ) : error ? (
        <ErrorCarga mensaje={error} alReintentar={alReintentar} />
      ) : vacio ? (
        <EstadoVacio compacto titulo={textoVacio} />
      ) : (
        <div className="h-64 w-full" aria-hidden={descripcion ? 'true' : undefined}>
          {children}
        </div>
      )}
    </section>
  );
}
