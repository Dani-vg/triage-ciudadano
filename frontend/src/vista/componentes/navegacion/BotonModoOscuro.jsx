import { Moon, Sun } from 'lucide-react';
import { unir } from '../utilidades/clases.js';
import { useModoOscuro } from './modoOscuro.js';

/** Botón para cambiar entre modo claro y oscuro (se recuerda la próxima vez). */
export default function BotonModoOscuro({ className }) {
  const [oscuro, setOscuro] = useModoOscuro();
  const Icono = oscuro ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => setOscuro(!oscuro)}
      aria-pressed={oscuro}
      aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
      className={unir('flex size-control items-center justify-center rounded-boton text-texto-suave transition-colors hover:bg-sutil hover:text-texto', className)}
    >
      <Icono className="size-5" aria-hidden="true" />
    </button>
  );
}
