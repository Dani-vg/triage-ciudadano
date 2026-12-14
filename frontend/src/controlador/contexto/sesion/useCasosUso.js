// Los casos de uso para las pantallas, con una sola diferencia: si alguno avisa que la sesión
// terminó (ErrorSesion 'vencida' o 'inactivo'), se saca a la persona al inicio de sesión con su mensaje.
// El error se vuelve a lanzar para que la pantalla deje de cargar.
import { useMemo } from 'react';
import { casosUso } from '../../index.js';
import { useSesion } from './ContextoSesion.jsx';

export function envolverCasosUso(base, manejarError) {
  return Object.freeze(
    Object.fromEntries(
      Object.entries(base).map(([nombre, caso]) => [
        nombre,
        (...argumentos) => {
          let resultado;
          try {
            resultado = caso(...argumentos);
          } catch (error) {
            manejarError(error);
            throw error;
          }
          // Solo las promesas se vigilan; las suscripciones (funciones para dejar de escuchar) pasan igual.
          if (resultado && typeof resultado.then === 'function') {
            return resultado.catch((error) => {
              manejarError(error);
              throw error;
            });
          }
          return resultado;
        },
      ]),
    ),
  );
}

/** Usar en las pantallas en lugar de `casosUso()`. */
export function useCasosUso() {
  const { manejarError } = useSesion();
  return useMemo(() => envolverCasosUso(casosUso(), manejarError), [manejarError]);
}
