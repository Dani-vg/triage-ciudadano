// Aviso un minuto antes del cierre por inactividad.
// Escape, el fondo y Enter mantienen la sesión: salir siempre es un clic a propósito.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Clock } from 'lucide-react';
import { Boton } from '../index.js';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';

export default function AvisoInactividad({ abierto, msRestantes, alSeguir, alSalir }) {
  const [segundos, setSegundos] = useState(Math.ceil(msRestantes / 1000));
  const { montado, saliendo } = usePresencia(abierto, 200);
  const ref = useAtraparFoco(abierto, alSeguir);
  useBloquearDesplazamiento(abierto);

  useEffect(() => {
    if (!abierto) return undefined;
    const fin = Date.now() + msRestantes;
    setSegundos(Math.ceil(msRestantes / 1000));
    const reloj = setInterval(() => setSegundos(Math.max(0, Math.ceil((fin - Date.now()) / 1000))), 1000);
    return () => clearInterval(reloj);
  }, [abierto, msRestantes]);

  if (!montado) return null;
  return createPortal(
    <div className="fixed inset-0 z-60 flex items-end justify-center p-4 sm:items-center">
      <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} onClick={alSeguir} aria-hidden="true" />
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="inactividad-titulo"
        aria-describedby="inactividad-mensaje"
        tabIndex={-1}
        className={unir('relative w-full max-w-ventana rounded-tarjeta bg-superficie p-6 shadow-media outline-none', animar(saliendo ? 'zoomOut' : 'zoomIn', { rapida: true }))}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primario-suave text-primario-texto">
          <Clock className="size-6" aria-hidden="true" />
        </span>
        <h2 id="inactividad-titulo" className="mt-4 text-lg font-semibold">
          ¿Sigues ahí?
        </h2>
        <p id="inactividad-mensaje" className="mt-2 text-texto-suave">
          Por seguridad, tu sesión se cerrará en <span className="font-semibold text-texto tabular-nums">{segundos} segundos</span> si no hay actividad.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Boton variante="secundario" onClick={alSalir} className="w-full sm:w-auto">
            Salir
          </Boton>
          <Boton onClick={alSeguir} className="w-full sm:w-auto" data-foco-inicial>
            Seguir conectado
          </Boton>
        </div>
      </div>
    </div>,
    document.body,
  );
}
