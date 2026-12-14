import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { NOMBRE_CATEGORIA } from '../../../modelo/entidades/constantes.js';
import EstadoVacio from '../base/EstadoVacio.jsx';
import { InsigniaPrioridad } from '../base/Insignias.jsx';
import { animar } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { useClicFuera } from '../utilidades/foco.js';
import { tiempoRelativo } from '../utilidades/formato.js';

/**
 * Campanita: contador, lista desplegable y "Marcar todo como leído".
 * Rebota una sola vez cuando llega una notificación nueva.
 * @param {{ notificaciones: object[], alElegir?: (n) => void, alMarcarTodas: () => void }} props
 */
export default function Campanita({ notificaciones = [], alElegir, alMarcarTodas }) {
  const [abierta, setAbierta] = useState(false);
  const [rebote, setRebote] = useState(0);
  const ref = useClicFuera(abierta, () => setAbierta(false));
  const sinLeer = notificaciones.filter((n) => !n.leida).length;
  const anterior = useRef(sinLeer);

  useEffect(() => {
    if (sinLeer > anterior.current) setRebote((r) => r + 1);
    anterior.current = sinLeer;
  }, [sinLeer]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAbierta((a) => !a)}
        aria-expanded={abierta}
        aria-haspopup="true"
        aria-label={sinLeer > 0 ? `Notificaciones: ${sinLeer} sin leer` : 'Notificaciones'}
        className="relative flex size-control items-center justify-center rounded-boton text-texto-suave transition-colors hover:bg-sutil hover:text-texto"
      >
        <span key={rebote} className={rebote > 0 ? animar('bounce') : undefined}>
          <Bell className="size-5" aria-hidden="true" />
        </span>
        {sinLeer > 0 && (
          <span className="absolute top-1.5 right-1.5 flex min-w-5 items-center justify-center rounded-full bg-primario px-1 text-xs leading-5 font-bold text-sobre-primario ring-2 ring-superficie">
            {sinLeer > 9 ? '9+' : sinLeer}
          </span>
        )}
      </button>
      <div aria-live="polite" className="sr-only">
        {sinLeer > 0 ? `${sinLeer} notificaciones sin leer` : ''}
      </div>

      {abierta && (
        <div
          role="region"
          aria-label="Notificaciones"
          className={unir(
            'fixed inset-x-4 top-20 z-40 overflow-hidden rounded-tarjeta border border-borde bg-superficie shadow-media sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96',
            animar('fadeIn', { rapida: true }),
          )}
        >
          <header className="flex items-center justify-between gap-3 border-b border-borde px-4 py-3">
            <h2 className="font-semibold">Notificaciones</h2>
            {sinLeer > 0 && (
              <button type="button" onClick={alMarcarTodas} className="inline-flex min-h-9 items-center gap-1.5 rounded-campo px-2 text-sm font-medium text-primario-texto hover:bg-sutil">
                <CheckCheck className="size-4" aria-hidden="true" />
                Marcar todo como leído
              </button>
            )}
          </header>
          {notificaciones.length === 0 ? (
            <EstadoVacio compacto titulo="No tienes notificaciones" mensaje="Aquí verás los reportes nuevos que lleguen a tu área." />
          ) : (
            <ul className="max-h-(--t-alto-lista) overflow-y-auto">
              {notificaciones.map((n) => (
                <li key={n.id} className="border-b border-borde last:border-0">
                  <button
                    type="button"
                    onClick={() => {
                      setAbierta(false);
                      alElegir?.(n);
                    }}
                    className={unir('flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-sutil', !n.leida && 'bg-primario-suave/50')}
                  >
                    <span className={unir('mt-2 size-2 shrink-0 rounded-full', n.leida ? 'bg-transparent' : 'bg-primario')} aria-hidden="true" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold">
                          {n.folio} · {NOMBRE_CATEGORIA[n.categoria] ?? n.categoria}
                        </span>
                        {!n.leida && <span className="sr-only">(sin leer)</span>}
                      </span>
                      <span className="truncate text-sm text-texto-suave">{n.ubicacion}</span>
                      <span className="flex items-center justify-between gap-2">
                        <InsigniaPrioridad prioridad={n.prioridad} />
                        <span className="text-sm text-texto-tenue">{tiempoRelativo(n.fecha)}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
