// Modo oscuro: se activa con la clase .oscuro en <html> y se recuerda en el navegador.
import { useSyncExternalStore } from 'react';

const CLAVE = 'triage.modoOscuro';
const oyentes = new Set();

function leerGuardado() {
  try {
    return localStorage.getItem(CLAVE) === 'oscuro';
  } catch {
    return false;
  }
}

function aplicar(oscuro) {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('oscuro', oscuro);
}

let oscuroActual = typeof window !== 'undefined' ? leerGuardado() : false;
aplicar(oscuroActual);

export function cambiarModoOscuro(oscuro) {
  oscuroActual = oscuro;
  aplicar(oscuro);
  try {
    localStorage.setItem(CLAVE, oscuro ? 'oscuro' : 'claro');
  } catch {
    /* sin almacenamiento: solo dura esta visita */
  }
  for (const oyente of oyentes) oyente();
}

/** `const [oscuro, setOscuro] = useModoOscuro();` */
export function useModoOscuro() {
  const oscuro = useSyncExternalStore(
    (oyente) => {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    },
    () => oscuroActual,
    () => false,
  );
  return [oscuro, cambiarModoOscuro];
}
