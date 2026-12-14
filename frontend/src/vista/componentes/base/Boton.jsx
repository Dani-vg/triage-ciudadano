import { LoaderCircle } from 'lucide-react';
import { unir } from '../utilidades/clases.js';

const VARIANTES = {
  principal: 'bg-primario text-sobre-primario hover:bg-primario-hover active:brightness-95 shadow-suave',
  secundario: 'bg-superficie text-texto border border-borde-fuerte hover:bg-sutil active:bg-sutil-fuerte',
  peligro: 'bg-error text-superficie hover:brightness-110 active:brightness-95 shadow-suave',
  discreto: 'bg-transparent text-primario-texto hover:bg-sutil active:bg-sutil-fuerte',
};

/**
 * Botón. Variantes: principal, secundario, peligro y discreto.
 * @param {{ variante?: 'principal'|'secundario'|'peligro'|'discreto', cargando?: boolean, icono?: any,
 *           iconoDerecha?: any, anchoCompleto?: boolean, soloIcono?: boolean }} props
 * `soloIcono` exige `aria-label`. Mientras `cargando`, el botón no se puede presionar.
 */
export default function Boton({
  variante = 'principal',
  cargando = false,
  icono: Icono,
  iconoDerecha: IconoDerecha,
  anchoCompleto = false,
  soloIcono = false,
  className,
  children,
  disabled,
  type = 'button',
  ...resto
}) {
  const inactivo = disabled || cargando;
  return (
    <button
      type={type}
      disabled={inactivo}
      aria-busy={cargando || undefined}
      className={unir(
        'inline-flex min-h-control items-center justify-center gap-2 rounded-boton font-semibold transition-colors',
        'select-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none',
        soloIcono ? 'min-w-control px-2.5' : 'px-5',
        anchoCompleto && 'w-full',
        VARIANTES[variante],
        className,
      )}
      {...resto}
    >
      {cargando ? (
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      ) : (
        Icono && <Icono className="size-5 shrink-0" aria-hidden="true" />
      )}
      {!soloIcono && children}
      {cargando && <span className="sr-only">Cargando…</span>}
      {IconoDerecha && !cargando && <IconoDerecha className="size-5 shrink-0" aria-hidden="true" />}
    </button>
  );
}
