import { useEffect, useState } from 'react';

/** Clases de Animate CSS. `rapida` usa la duración corta. */
export const animar = (nombre, { rapida = false } = {}) =>
  nombre ? `animate__animated animate__${nombre}${rapida ? ' animacion-rapida' : ''}` : '';

/**
 * Mantiene montado un elemento mientras hace su animación de salida.
 * Devuelve { montado, saliendo }.
 */
export function usePresencia(abierto, duracionSalida = 260) {
  const [montado, setMontado] = useState(abierto);
  const [saliendo, setSaliendo] = useState(false);
  useEffect(() => {
    if (abierto) {
      setMontado(true);
      setSaliendo(false);
      return undefined;
    }
    if (!montado) return undefined;
    setSaliendo(true);
    const reloj = setTimeout(() => {
      setMontado(false);
      setSaliendo(false);
    }, duracionSalida);
    return () => clearTimeout(reloj);
  }, [abierto]);
  return { montado, saliendo };
}

/** Vuelve a disparar una animación cada vez que cambia `clave` (por ejemplo, un error nuevo). */
export function useAnimacionAlCambiar(clave) {
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    if (clave) setVuelta((v) => v + 1);
  }, [clave]);
  return vuelta;
}
