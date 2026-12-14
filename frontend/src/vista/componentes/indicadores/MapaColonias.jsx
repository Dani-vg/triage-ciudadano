import { useMemo, useState } from 'react';
import { LIENZO_MAPA } from '../../../modelo/entidades/colonia.js';
import { EsqueletoMapa } from '../base/Esqueletos.jsx';
import { unir } from '../utilidades/clases.js';

const ESCALA = ['fill-equidad-1', 'fill-equidad-2', 'fill-equidad-3', 'fill-equidad-4', 'fill-equidad-5'];
const ESCALA_FONDO = ['bg-equidad-1', 'bg-equidad-2', 'bg-equidad-3', 'bg-equidad-4', 'bg-equidad-5'];

/** Valor de 0 a 100 -> uno de los cinco azules. */
const tono = (valor) => Math.min(4, Math.floor(Math.max(0, Math.min(100, valor)) / 20));

/** Punto central aproximado de la forma (promedio de sus vértices). */
function centro(forma) {
  const numeros = (forma.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  const xs = numeros.filter((_, i) => i % 2 === 0);
  const ys = numeros.filter((_, i) => i % 2 === 1);
  const promedio = (lista) => lista.reduce((a, b) => a + b, 0) / (lista.length || 1);
  return { x: promedio(xs), y: promedio(ys) };
}

/**
 * Mapa de colonias en SVG propio, pintado SOLO con la escala de azules.
 * @param {{
 *   colonias: { id, nombre, forma }[],
 *   valores: Record<string, number|null>,           0 a 100 (lo que mide lo decide la pantalla)
 *   etiquetaValor?: (valor, colonia) => string,      texto al enfocar o tocar
 *   marcas?: Record<string, boolean>,                colonias con aviso (por ejemplo, pocos reportes)
 *   textoMarca?: string,
 *   seleccionada?: string, alElegir?: (id) => void,
 *   titulo: string, leyenda?: { menor: string, mayor: string }, cargando?: boolean,
 * }} props
 * Se recorre con el tabulador; Enter o espacio elige la colonia.
 */
export default function MapaColonias({
  colonias = [],
  valores = {},
  etiquetaValor = (valor) => (valor === null || valor === undefined ? 'Sin datos' : `${valor} %`),
  marcas = {},
  textoMarca = 'Pocos reportes: revisa si tiene poca conectividad',
  seleccionada,
  alElegir,
  titulo,
  leyenda = { menor: 'Menos atendida', mayor: 'Mejor atendida' },
  cargando = false,
  className,
}) {
  const [enfocada, setEnfocada] = useState(null);
  const centros = useMemo(() => Object.fromEntries(colonias.map((c) => [c.id, centro(c.forma)])), [colonias]);

  if (cargando) return <EsqueletoMapa className={className} />;

  const activa = colonias.find((c) => c.id === enfocada);
  const { ancho, alto } = LIENZO_MAPA;

  return (
    <figure className={unir('flex flex-col gap-4', className)}>
      <div className="relative">
        <svg viewBox={`0 0 ${ancho} ${alto}`} role="group" aria-label={titulo} className="h-auto w-full">
          {colonias.map((colonia) => {
            const valor = valores[colonia.id];
            const sinDatos = valor === null || valor === undefined;
            const texto = `${colonia.nombre}: ${etiquetaValor(valor, colonia)}${marcas[colonia.id] ? `. ${textoMarca}` : ''}`;
            const elegida = colonia.id === seleccionada;
            return (
              <path
                key={colonia.id}
                d={colonia.forma}
                role="button"
                tabIndex={0}
                aria-label={texto}
                aria-pressed={alElegir ? elegida : undefined}
                onClick={() => alElegir?.(colonia.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    alElegir?.(colonia.id);
                  }
                }}
                onMouseEnter={() => setEnfocada(colonia.id)}
                onMouseLeave={() => setEnfocada((id) => (id === colonia.id ? null : id))}
                onFocus={() => setEnfocada(colonia.id)}
                onBlur={() => setEnfocada((id) => (id === colonia.id ? null : id))}
                strokeWidth={elegida ? 4 : 2}
                strokeLinejoin="round"
                className={unir(
                  'cursor-pointer outline-none transition-[filter] hover:brightness-95 focus-visible:brightness-90',
                  sinDatos ? 'fill-equidad-sin-datos' : ESCALA[tono(valor)],
                  elegida || enfocada === colonia.id ? 'stroke-texto' : 'stroke-mapa-borde',
                )}
              />
            );
          })}
          {colonias
            .filter((c) => marcas[c.id])
            .map((c) => (
              <g key={`marca-${c.id}`} transform={`translate(${centros[c.id].x} ${centros[c.id].y})`} className="pointer-events-none" aria-hidden="true">
                <circle r="11" className="fill-superficie stroke-texto" strokeWidth="2" />
                <text textAnchor="middle" dominantBaseline="central" className="fill-texto text-sm font-bold">
                  !
                </text>
              </g>
            ))}
        </svg>
        {activa && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-campo border border-borde bg-superficie px-3 py-2 text-sm shadow-media"
            style={{ left: `${(centros[activa.id].x / ancho) * 100}%`, top: `${(centros[activa.id].y / alto) * 100 - 4}%` }}
            aria-hidden="true"
          >
            <p className="font-semibold whitespace-nowrap">{activa.nombre}</p>
            <p className="whitespace-nowrap text-texto-suave">{etiquetaValor(valores[activa.id], activa)}</p>
            {marcas[activa.id] && <p className="mt-1 max-w-52 text-texto-suave">{textoMarca}</p>}
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-texto-suave">
        <span className="flex items-center gap-2">
          {leyenda.menor}
          <span className="flex overflow-hidden rounded-full" aria-hidden="true">
            {ESCALA_FONDO.map((clase) => (
              <span key={clase} className={unir('h-3 w-6', clase)} />
            ))}
          </span>
          {leyenda.mayor}
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-equidad-sin-datos" aria-hidden="true" />
          Sin datos
        </span>
        {Object.values(marcas).some(Boolean) && (
          <span className="flex items-center gap-2">
            <span className="flex size-5 items-center justify-center rounded-full border-2 border-texto bg-superficie text-xs font-bold text-texto" aria-hidden="true">
              !
            </span>
            {textoMarca}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
