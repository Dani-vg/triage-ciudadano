import { CircleCheck, Target } from 'lucide-react';
import ErrorCarga from '../base/ErrorCarga.jsx';
import { EsqueletoTarjeta } from '../base/Esqueletos.jsx';
import { unir } from '../utilidades/clases.js';

/**
 * Medidor de una meta con barra de avance. No usa colores de prioridad:
 * cumplida = barra azul y "Meta cumplida"; sin cumplir = barra gris y "Aún no se alcanza la meta".
 * @param {{ titulo, valor: number|null, meta: number, sentido: 'menor'|'mayor', unidad: string,
 *           textoMeta: string, cargando?: boolean, textoVacio?: string, error?: string, alReintentar?: () => void }} props
 * Ej.: tiempo de turnado -> sentido 'menor', unidad 'h', textoMeta 'Meta: menos de 4 horas'.
 */
export default function MedidorMeta({ titulo, valor, meta, sentido = 'mayor', unidad = '', textoMeta, cargando = false, textoVacio = 'Todavía no hay reportes en este periodo', error, alReintentar, className }) {
  if (cargando) return <EsqueletoTarjeta className={className} />;
  if (error) {
    return (
      <section className={unir('flex flex-col gap-3 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave', className)} aria-label={titulo}>
        <h3 className="text-sm font-medium text-texto-suave">{titulo}</h3>
        <ErrorCarga compacto mensaje={error} alReintentar={alReintentar} />
      </section>
    );
  }
  const hayValor = valor !== null && valor !== undefined;
  const cumple = hayValor && (sentido === 'menor' ? valor < meta : valor >= meta);
  // Escala de la barra: en "menor" llega hasta el doble de la meta; en "mayor", hasta 100.
  const maximo = sentido === 'menor' ? meta * 2 : 100;
  const avance = hayValor ? Math.max(2, Math.min(100, (valor / maximo) * 100)) : 0;
  const posicionMeta = (meta / maximo) * 100;
  const Icono = cumple ? CircleCheck : Target;
  return (
    <section className={unir('flex flex-col gap-3 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave', className)} aria-label={titulo}>
      <h3 className="text-sm font-medium text-texto-suave">{titulo}</h3>
      <p className="text-3xl font-bold tracking-tight">
        {hayValor ? valor : '—'}
        {hayValor && unidad && <span className="ml-1 text-lg font-semibold text-texto-suave">{unidad}</span>}
      </p>
      <div className="relative">
        <div
          role="meter"
          aria-label={`${titulo}. ${textoMeta}`}
          aria-valuemin={0}
          aria-valuemax={maximo}
          aria-valuenow={hayValor ? valor : undefined}
          aria-valuetext={hayValor ? `${valor} ${unidad}. ${cumple ? 'Meta cumplida' : 'Aún no se alcanza la meta'}` : 'Sin datos'}
          className="h-3 overflow-hidden rounded-full bg-sutil-fuerte"
        >
          <div
            className={unir('h-full rounded-full transition-[width] duration-700', cumple ? 'bg-primario' : 'bg-texto-tenue')}
            style={{ width: `${avance}%` }}
          />
        </div>
        <span className="absolute -top-1 h-5 w-0.5 rounded-full bg-texto" style={{ left: `${posicionMeta}%` }} aria-hidden="true" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-texto-suave">{textoMeta}</span>
        {!hayValor && <span className="text-texto-suave">{textoVacio}</span>}
        {hayValor && (
          <span className={unir('inline-flex items-center gap-1 font-medium', cumple ? 'text-primario-texto' : 'text-texto-suave')}>
            <Icono className="size-4" aria-hidden="true" />
            {cumple ? 'Meta cumplida' : 'Aún no se alcanza la meta'}
          </span>
        )}
      </div>
    </section>
  );
}
