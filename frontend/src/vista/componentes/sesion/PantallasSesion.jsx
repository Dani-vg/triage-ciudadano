// Pantallas pequeñas que muestran las guardias: carga, sin conexión y sin acceso.
import { Link } from 'react-router-dom';
import { House, Loader2, ShieldX, WifiOff } from 'lucide-react';
import { Boton, Logotipo } from '../index.js';
import { animar } from '../utilidades/animacion.js';

function Centrado({ children }) {
  return <div className={`flex min-h-dvh flex-col items-center justify-center gap-6 bg-fondo p-6 text-center ${animar('fadeIn', { rapida: true })}`}>{children}</div>;
}

/** Mientras se revisa la sesión al abrir la página. Nunca se muestra el login de golpe. */
export function PantallaCarga() {
  return (
    <Centrado>
      <Logotipo />
      <p role="status" className="flex items-center gap-2 text-texto-suave">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        Revisando tu sesión…
      </p>
    </Centrado>
  );
}

/** No se pudo revisar la sesión porque no hay internet. */
export function PantallaSinConexion({ alReintentar }) {
  return (
    <Centrado>
      <span className="flex size-14 items-center justify-center rounded-full bg-sutil text-texto-suave">
        <WifiOff className="size-7" aria-hidden="true" />
      </span>
      <div className="max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">Sin conexión</h1>
        <p className="mt-2 text-texto-suave">No pudimos revisar tu sesión porque no hay internet. Revisa tu conexión e intenta de nuevo.</p>
      </div>
      <Boton onClick={alReintentar}>Intentar de nuevo</Boton>
    </Centrado>
  );
}

/** Alguien abrió por dirección una pantalla que no le toca. */
export function SinAcceso({ rutaInicio = '/' }) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center ${animar('fadeIn', { rapida: true })}`}>
      <span className="flex size-14 items-center justify-center rounded-full bg-primario-suave text-primario-texto">
        <ShieldX className="size-7" aria-hidden="true" />
      </span>
      <div className="max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">No tienes acceso a esta sección</h1>
        <p className="mt-2 text-texto-suave">Si crees que deberías poder verla, habla con el administrador.</p>
      </div>
      <Link
        to={rutaInicio}
        className="inline-flex min-h-control items-center gap-2 rounded-boton bg-primario px-5 font-semibold text-sobre-primario shadow-suave transition-colors hover:bg-primario-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primario"
      >
        <House className="size-5" aria-hidden="true" />
        Volver al inicio
      </Link>
    </div>
  );
}
