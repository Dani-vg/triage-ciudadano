// Avisos flotantes de éxito, error y advertencia que desaparecen solos.
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleCheck, CircleAlert, TriangleAlert, X } from 'lucide-react';
import { animar } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';

const ContextoAvisos = createContext(null);

const ESTILOS = {
  exito: { icono: CircleCheck, clases: 'border-exito/30', color: 'text-exito' },
  error: { icono: CircleAlert, clases: 'border-error/40', color: 'text-error' },
  advertencia: { icono: TriangleAlert, clases: 'border-borde-fuerte', color: 'text-advertencia' },
};

const DURACION = 4500;
const SALIDA = 450;

/** Envuelve la aplicación una sola vez para poder usar `useAvisos()`. */
export function ProveedorAvisos({ children }) {
  const [avisos, setAvisos] = useState([]);
  const contador = useRef(0);

  const cerrar = useCallback((id) => {
    setAvisos((lista) => lista.map((a) => (a.id === id ? { ...a, saliendo: true } : a)));
    setTimeout(() => setAvisos((lista) => lista.filter((a) => a.id !== id)), SALIDA);
  }, []);

  const mostrar = useCallback(
    ({ tipo = 'exito', titulo, mensaje, duracion = DURACION }) => {
      contador.current += 1;
      const id = contador.current;
      setAvisos((lista) => [...lista.slice(-3), { id, tipo, titulo, mensaje, saliendo: false }]);
      if (duracion > 0) setTimeout(() => cerrar(id), duracion);
      return id;
    },
    [cerrar],
  );

  const api = useMemo(
    () => ({
      mostrar,
      cerrar,
      exito: (mensaje, titulo) => mostrar({ tipo: 'exito', mensaje, titulo }),
      error: (mensaje, titulo) => mostrar({ tipo: 'error', mensaje, titulo, duracion: 7000 }),
      advertencia: (mensaje, titulo) => mostrar({ tipo: 'advertencia', mensaje, titulo }),
    }),
    [mostrar, cerrar],
  );

  return (
    <ContextoAvisos.Provider value={api}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 top-4 z-60 flex flex-col items-center gap-3 px-4 sm:items-end sm:pr-6">
          {avisos.map((aviso) => {
            const estilo = ESTILOS[aviso.tipo] ?? ESTILOS.exito;
            const Icono = estilo.icono;
            return (
              <div
                key={aviso.id}
                role={aviso.tipo === 'error' ? 'alert' : 'status'}
                className={unir(
                  'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-tarjeta border bg-superficie p-4 shadow-media',
                  estilo.clases,
                  animar(aviso.saliendo ? 'fadeOutUp' : 'fadeInDown'),
                )}
              >
                <Icono className={unir('mt-0.5 size-5 shrink-0', estilo.color)} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  {aviso.titulo && <p className="font-semibold">{aviso.titulo}</p>}
                  <p className={aviso.titulo ? 'text-sm text-texto-suave' : ''}>{aviso.mensaje}</p>
                </div>
                <button
                  type="button"
                  onClick={() => cerrar(aviso.id)}
                  aria-label="Cerrar aviso"
                  className="-m-1.5 flex size-9 shrink-0 items-center justify-center rounded-campo text-texto-tenue hover:bg-sutil hover:text-texto"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ContextoAvisos.Provider>
  );
}

/** `const avisos = useAvisos(); avisos.exito('Reporte guardado');` */
export function useAvisos() {
  const api = useContext(ContextoAvisos);
  if (!api) throw new Error('useAvisos necesita <ProveedorAvisos> alrededor de la aplicación');
  return api;
}
