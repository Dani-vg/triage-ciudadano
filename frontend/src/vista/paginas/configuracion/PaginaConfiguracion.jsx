// Configuración: dos bloques, nada más. Mi cuenta (solo lectura) y Apariencia (claro u oscuro).
import { Moon, Sun } from 'lucide-react';
import { NOMBRE_ROL } from '../../../modelo/entidades/constantes.js';
import { cambiarModoOscuro, useModoOscuro } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { unir } from '../../componentes/utilidades/clases.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';

function Bloque({ titulo, descripcion, children }) {
  return (
    <section className="flex flex-col gap-5 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave sm:p-6">
      <div>
        <h2 className="text-lg font-semibold">{titulo}</h2>
        {descripcion && <p className="mt-1 text-texto-suave">{descripcion}</p>}
      </div>
      {children}
    </section>
  );
}

const APARIENCIAS = [
  { valor: false, etiqueta: 'Claro', icono: Sun },
  { valor: true, etiqueta: 'Oscuro', icono: Moon },
];

export default function PaginaConfiguracion() {
  const { usuario } = useSesion();
  const [oscuro] = useModoOscuro();
  const datos = [
    ['Nombre', usuario.nombre],
    ['Usuario', usuario.usuario],
    ['Rol', NOMBRE_ROL[usuario.rol]],
  ];

  return (
    <div className={`mx-auto flex w-full max-w-2xl flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Configuración</h1>
      </header>

      <Bloque titulo="Mi cuenta">
        <dl className="divide-y divide-borde">
          {datos.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex flex-wrap justify-between gap-2 py-3 first:pt-0 last:pb-0">
              <dt className="text-texto-suave">{etiqueta}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>
      </Bloque>

      <Bloque titulo="Apariencia" descripcion="Se recuerda en este navegador.">
        <div role="radiogroup" aria-label="Apariencia" className="grid grid-cols-2 gap-3">
          {APARIENCIAS.map(({ valor, etiqueta, icono: Icono }) => {
            const elegido = oscuro === valor;
            return (
              <button
                key={etiqueta}
                type="button"
                role="radio"
                aria-checked={elegido}
                onClick={() => cambiarModoOscuro(valor)}
                className={unir(
                  'flex min-h-20 flex-col items-center justify-center gap-2 rounded-tarjeta border-2 font-semibold transition-colors',
                  elegido ? 'border-primario bg-primario-suave text-primario-texto' : 'border-borde text-texto-suave hover:border-borde-fuerte hover:text-texto',
                )}
              >
                <Icono className="size-6" aria-hidden="true" />
                {etiqueta}
              </button>
            );
          })}
        </div>
      </Bloque>
    </div>
  );
}
