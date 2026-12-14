import { createPortal } from 'react-dom';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';
import { unir } from '../utilidades/clases.js';
import Boton from './Boton.jsx';

/**
 * Ventana de confirmación amable.
 * Ej.: titulo "¿Turnar este reporte?", mensaje "¿Seguro que quieres turnar este reporte a Agua Potable?".
 * `children` permite agregar un campo (por ejemplo, el motivo de una corrección).
 */
export default function VentanaConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  variante = 'principal',
  cargando = false,
  alConfirmar,
  alCancelar,
  children,
}) {
  const { montado, saliendo } = usePresencia(abierto, 200);
  const ref = useAtraparFoco(abierto, cargando ? undefined : alCancelar);
  useBloquearDesplazamiento(abierto);
  if (!montado) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} onClick={cargando ? undefined : alCancelar} aria-hidden="true" />
      <form
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ventana-titulo"
        aria-describedby={mensaje ? 'ventana-mensaje' : undefined}
        tabIndex={-1}
        onSubmit={(e) => {
          e.preventDefault();
          alConfirmar?.();
        }}
        className={unir(
          'relative w-full max-w-ventana rounded-tarjeta bg-superficie p-6 shadow-media outline-none',
          animar(saliendo ? 'zoomOut' : 'zoomIn', { rapida: true }),
        )}
      >
        <h2 id="ventana-titulo" className="text-lg font-semibold">
          {titulo}
        </h2>
        {mensaje && (
          <p id="ventana-mensaje" className="mt-2 text-texto-suave">
            {mensaje}
          </p>
        )}
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Boton variante="secundario" onClick={alCancelar} disabled={cargando} className="w-full sm:w-auto" data-foco-inicial>
            {textoCancelar}
          </Boton>
          <Boton type="submit" variante={variante} cargando={cargando} className="w-full sm:w-auto">
            {textoConfirmar}
          </Boton>
        </div>
      </form>
    </div>,
    document.body,
  );
}
