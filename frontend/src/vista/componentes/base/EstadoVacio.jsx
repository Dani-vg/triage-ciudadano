import { unir } from '../utilidades/clases.js';

/** Ilustración sencilla: una bandeja con una palomita. */
function Ilustracion() {
  return (
    <svg viewBox="0 0 120 96" className="h-24 w-28" aria-hidden="true">
      <ellipse cx="60" cy="86" rx="40" ry="6" className="fill-sutil-fuerte" />
      <rect x="22" y="30" width="76" height="48" rx="10" className="fill-primario-suave" />
      <path d="M22 54h22l6 10h20l6-10h22v14a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10z" className="fill-superficie stroke-borde-fuerte" strokeWidth="2" />
      <circle cx="60" cy="24" r="16" className="fill-primario" />
      <path d="M52 24l6 6 10-11" className="stroke-sobre-primario" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Estado vacío con mensaje positivo. Ej.: "No hay reportes pendientes. ¡Buen trabajo!" */
export default function EstadoVacio({ titulo, mensaje, accion, compacto = false, className }) {
  return (
    <div className={unir('flex flex-col items-center justify-center text-center', compacto ? 'gap-2 py-6' : 'gap-3 py-12', className)}>
      {!compacto && <Ilustracion />}
      <p className="text-lg font-semibold">{titulo}</p>
      {mensaje && <p className="max-w-sm text-texto-suave">{mensaje}</p>}
      {accion && <div className="mt-2">{accion}</div>}
    </div>
  );
}
