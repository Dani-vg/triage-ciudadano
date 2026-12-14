// Páginas de error (agente Navegación): ruta inexistente y error inesperado.
// "No tienes acceso a esta sección" la entrega la guardia de Autenticación y se ve dentro del mismo layout.
import { Link } from 'react-router-dom';
import { CircleAlert, House, MapPinOff, RotateCcw } from 'lucide-react';
import { Boton } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { destinoInicial } from '../../../controlador/contexto/sesion/permisos.js';

function Aviso({ icono: Icono, titulo, mensaje, children }) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center ${animar('fadeIn', { rapida: true })}`}>
      <span className="flex size-14 items-center justify-center rounded-full bg-primario-suave text-primario-texto">
        <Icono className="size-7" aria-hidden="true" />
      </span>
      <div className="max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">{titulo}</h1>
        <p className="mt-2 text-texto-suave">{mensaje}</p>
      </div>
      {children}
    </div>
  );
}

const CLASES_ENLACE =
  'inline-flex min-h-control items-center gap-2 rounded-boton bg-primario px-5 font-semibold text-sobre-primario shadow-suave transition-colors hover:bg-primario-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primario';

export function PaginaNoEncontrada() {
  const { usuario } = useSesion();
  return (
    <Aviso icono={MapPinOff} titulo="No encontramos esta página" mensaje="Puede que la dirección esté mal escrita o que la página ya no exista.">
      <Link to={destinoInicial(usuario)} className={CLASES_ENLACE}>
        <House className="size-5" aria-hidden="true" />
        Volver al inicio
      </Link>
    </Aviso>
  );
}

export function AlgoSalioMal({ alReintentar }) {
  return (
    <Aviso icono={CircleAlert} titulo="Algo salió mal" mensaje="No es tu culpa. Vuelve a intentarlo; si sigue pasando, avisa al administrador.">
      <Boton icono={RotateCcw} onClick={alReintentar}>
        Volver a intentar
      </Boton>
    </Aviso>
  );
}
