import ErrorCarga from '../base/ErrorCarga.jsx';
import { EsqueletoTarjeta } from '../base/Esqueletos.jsx';
import { unir } from '../utilidades/clases.js';

/** Número grande, título corto y texto pequeño de contexto. Estados: cargando y error (con "Volver a intentar"). */
export default function TarjetaIndicador({ titulo, valor, contexto, icono: Icono, cargando = false, error, alReintentar, className }) {
  if (cargando) return <EsqueletoTarjeta className={className} />;
  return (
    <section className={unir('flex flex-col gap-2 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave', className)} aria-label={titulo}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-texto-suave">{titulo}</h3>
        {Icono && (
          <span className="flex size-9 items-center justify-center rounded-boton bg-primario-suave text-primario-texto">
            <Icono className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>
      {error ? (
        <ErrorCarga compacto mensaje={error} alReintentar={alReintentar} />
      ) : (
        <>
          <p className="text-3xl font-bold tracking-tight">{valor ?? '—'}</p>
          {contexto && <p className="text-sm text-texto-tenue">{contexto}</p>}
        </>
      )}
    </section>
  );
}
