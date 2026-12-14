import { useState } from 'react';
import { createPortal } from 'react-dom';
import Boton from '../base/Boton.jsx';
import { animar, usePresencia } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { useAtraparFoco, useBloquearDesplazamiento } from '../utilidades/foco.js';

/**
 * Tutorial de bienvenida de 4 o 5 pasos. Quien arma la pantalla decide cuándo mostrarlo
 * (solo la primera vez) y qué dice cada paso: `pasos` = [{ titulo, texto, icono? }].
 */
export default function TutorialBienvenida({ abierto, pasos = [], alTerminar }) {
  const [indice, setIndice] = useState(0);
  const { montado, saliendo } = usePresencia(abierto, 200);
  const ref = useAtraparFoco(abierto, alTerminar);
  useBloquearDesplazamiento(abierto);
  if (!montado || pasos.length === 0) return null;
  const paso = pasos[Math.min(indice, pasos.length - 1)];
  const ultimo = indice >= pasos.length - 1;
  const Icono = paso.icono;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className={unir('absolute inset-0 bg-velo', animar(saliendo ? 'fadeOut' : 'fadeIn', { rapida: true }))} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-titulo"
        aria-describedby="tutorial-texto"
        tabIndex={-1}
        className={unir('relative w-full max-w-ventana rounded-tarjeta bg-superficie p-6 text-center shadow-media outline-none', animar(saliendo ? 'zoomOut' : 'zoomIn', { rapida: true }))}
      >
        <p className="text-sm font-medium text-texto-tenue">
          Paso {indice + 1} de {pasos.length}
        </p>
        <div key={indice} className={unir('mt-4 flex flex-col items-center gap-3', animar('fadeIn', { rapida: true }))}>
          {Icono && (
            <span className="flex size-16 items-center justify-center rounded-full bg-primario-suave text-primario-texto">
              <Icono className="size-8" aria-hidden="true" />
            </span>
          )}
          <h2 id="tutorial-titulo" className="text-xl font-semibold">
            {paso.titulo}
          </h2>
          <p id="tutorial-texto" className="text-texto-suave">
            {paso.texto}
          </p>
        </div>
        <div className="mt-5 flex justify-center gap-2" aria-hidden="true">
          {pasos.map((_, i) => (
            <span key={i} className={unir('h-2 rounded-full transition-all', i === indice ? 'w-6 bg-primario' : 'w-2 bg-sutil-fuerte')} />
          ))}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Boton variante="discreto" onClick={alTerminar}>
            Saltar
          </Boton>
          <div className="flex gap-3">
            {indice > 0 && (
              <Boton variante="secundario" onClick={() => setIndice((i) => i - 1)} className="flex-1">
                Anterior
              </Boton>
            )}
            <Boton data-foco-inicial onClick={() => (ultimo ? alTerminar() : setIndice((i) => i + 1))} className="flex-1">
              {ultimo ? 'Empezar' : 'Siguiente'}
            </Boton>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
