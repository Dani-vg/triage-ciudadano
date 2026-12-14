import { useEffect, useRef, useState } from 'react';

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Para ventanas y paneles: lleva el foco adentro, no deja que el tabulador salga,
 * cierra con Escape y devuelve el foco a donde estaba al cerrar.
 * Devuelve una ref de función (`ref={ref}`): el contenedor suele montarse un momento después de
 * abrir (por la animación de entrada) y el foco tiene que esperar a que exista.
 */
export function useAtraparFoco(activo, alEscapar) {
  const [contenedor, setContenedor] = useState(null);
  const alEscaparRef = useRef(alEscapar);
  alEscaparRef.current = alEscapar;

  useEffect(() => {
    if (!activo || !contenedor) return undefined;
    const anterior = document.activeElement;
    const primero = contenedor.querySelector('[data-foco-inicial]') ?? contenedor.querySelector(ENFOCABLES);
    (primero ?? contenedor).focus({ preventScroll: true });

    function alTeclear(evento) {
      if (evento.key === 'Escape') {
        evento.stopPropagation();
        alEscaparRef.current?.();
        return;
      }
      if (evento.key !== 'Tab') return;
      const elementos = [...contenedor.querySelectorAll(ENFOCABLES)].filter((e) => e.offsetParent !== null);
      if (elementos.length === 0) return;
      const [inicio, fin] = [elementos[0], elementos[elementos.length - 1]];
      if (evento.shiftKey && document.activeElement === inicio) {
        evento.preventDefault();
        fin.focus();
      } else if (!evento.shiftKey && document.activeElement === fin) {
        evento.preventDefault();
        inicio.focus();
      }
    }
    contenedor.addEventListener('keydown', alTeclear);
    return () => {
      contenedor.removeEventListener('keydown', alTeclear);
      if (anterior && typeof anterior.focus === 'function') anterior.focus({ preventScroll: true });
    };
  }, [activo, contenedor]);

  return setContenedor;
}

/** Cierra algo (un menú, una lista) al hacer clic fuera o presionar Escape. */
export function useClicFuera(activo, alCerrar) {
  const ref = useRef(null);
  const alCerrarRef = useRef(alCerrar);
  alCerrarRef.current = alCerrar;
  useEffect(() => {
    if (!activo) return undefined;
    const alClic = (e) => {
      if (ref.current && !ref.current.contains(e.target)) alCerrarRef.current?.();
    };
    const alTecla = (e) => e.key === 'Escape' && alCerrarRef.current?.();
    document.addEventListener('mousedown', alClic);
    document.addEventListener('touchstart', alClic);
    document.addEventListener('keydown', alTecla);
    return () => {
      document.removeEventListener('mousedown', alClic);
      document.removeEventListener('touchstart', alClic);
      document.removeEventListener('keydown', alTecla);
    };
  }, [activo]);
  return ref;
}

/** Bloquea el desplazamiento de la página mientras hay una ventana o panel abierto. */
export function useBloquearDesplazamiento(activo) {
  useEffect(() => {
    if (!activo) return undefined;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [activo]);
}
