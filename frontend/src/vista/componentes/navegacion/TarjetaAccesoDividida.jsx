import { animar } from '../utilidades/animacion.js';

/**
 * Tarjeta de acceso dividida: formulario a la izquierda e ilustración a la derecha.
 * La imagen se recorta para llenar el panel sin deformarse y es decorativa (sin texto alternativo).
 * En celular y tablet vertical el panel de la ilustración se oculta.
 * @param {{ formulario: any, imagen: string }} props   `imagen` es la ruta importada por quien arma la pantalla.
 */
export default function TarjetaAccesoDividida({ formulario, imagen }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-fondo-acceso p-4 sm:p-6">
      <div className={`grid w-full max-w-acceso overflow-hidden rounded-acceso bg-superficie p-3 shadow-media lg:grid-cols-2 ${animar('fadeIn')}`}>
        <div className="flex flex-col px-5 py-8 sm:px-10 sm:py-10 lg:px-14">{formulario}</div>
        <div className="relative hidden min-h-(--t-alto-acceso) overflow-hidden rounded-tarjeta lg:block">
          {imagen && <img src={imagen} alt="" aria-hidden="true" className="absolute inset-0 size-full object-cover" />}
        </div>
      </div>
    </div>
  );
}
