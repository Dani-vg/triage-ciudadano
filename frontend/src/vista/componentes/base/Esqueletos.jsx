// Esqueletos de carga grises para tarjetas, tablas, gráficas y mapa.
import { unir } from '../utilidades/clases.js';

export function Esqueleto({ className, style }) {
  return <div className={unir('animate-pulse rounded-campo bg-sutil-fuerte', className)} style={style} aria-hidden="true" />;
}

function Cargando({ children, className }) {
  return (
    <div role="status" aria-label="Cargando…" className={className}>
      {children}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

export function EsqueletoTarjeta({ className }) {
  return (
    <Cargando className={unir('rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave', className)}>
      <Esqueleto className="h-4 w-1/3" />
      <Esqueleto className="mt-4 h-8 w-1/2" />
      <Esqueleto className="mt-3 h-4 w-2/3" />
    </Cargando>
  );
}

export function EsqueletoTabla({ filas = 5, columnas = 5, className }) {
  return (
    <Cargando className={unir('overflow-hidden rounded-tarjeta border border-borde bg-superficie', className)}>
      <div className="flex gap-4 border-b border-borde bg-sutil px-4 py-3">
        {Array.from({ length: columnas }, (_, i) => (
          <Esqueleto key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: filas }, (_, f) => (
        <div key={f} className="flex gap-4 border-b border-borde px-4 py-4 last:border-0">
          {Array.from({ length: columnas }, (_, c) => (
            <Esqueleto key={c} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </Cargando>
  );
}

export function EsqueletoGrafica({ className }) {
  const alturas = [45, 70, 55, 85, 40, 65, 75];
  return (
    <Cargando className={unir('flex h-56 items-end gap-3 px-2', className)}>
      {alturas.map((alto, i) => (
        <Esqueleto key={i} className="flex-1 rounded-b-none" style={{ height: `${alto}%` }} />
      ))}
    </Cargando>
  );
}

export function EsqueletoMapa({ className }) {
  return (
    <Cargando className={unir('aspect-4/3 w-full', className)}>
      <Esqueleto className="size-full rounded-tarjeta" />
    </Cargando>
  );
}
