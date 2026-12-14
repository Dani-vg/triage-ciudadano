import { RefreshCw, WifiOff } from 'lucide-react';
import { animar } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';

/**
 * Banner pequeño de conexión.
 * estado: 'sinConexion' | 'reconectando' | null. `pendientes`: reportes guardados por enviar.
 */
export default function AvisoConexion({ estado, pendientes = 0, className }) {
  if (!estado) return null;
  const sinConexion = estado === 'sinConexion';
  const Icono = sinConexion ? WifiOff : RefreshCw;
  return (
    <div
      role="status"
      aria-live="polite"
      className={unir(
        'flex items-center justify-center gap-2 border-b border-borde bg-advertencia-suave px-4 py-2 text-sm font-medium text-advertencia',
        animar('fadeInDown', { rapida: true }),
        className,
      )}
    >
      <Icono className={unir('size-4 shrink-0', !sinConexion && 'animate-spin')} aria-hidden="true" />
      {sinConexion ? (
        <span>
          Sin conexión: tus reportes se guardan y se enviarán solos.
          {pendientes > 0 && ` (${pendientes} por enviar)`}
        </span>
      ) : (
        <span>Reconectando…</span>
      )}
    </div>
  );
}
