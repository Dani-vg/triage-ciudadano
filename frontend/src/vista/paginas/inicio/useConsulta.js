// Carga datos de un caso de uso con sus tres estados: cargando, error y datos.
// Si cambian las dependencias (por ejemplo el periodo) se descarta la respuesta vieja.
import { useCallback, useEffect, useRef, useState } from 'react';
import { esErrorNegocio } from '../../../modelo/errores/index.js';

const MENSAJE_GENERAL = 'No pudimos cargar los datos.';

/** Texto para la persona: los errores del negocio ya traen su mensaje en español. */
export const mensajeDeError = (error) => (esErrorNegocio(error) ? error.message : MENSAJE_GENERAL);

/**
 * @param {() => Promise<any>} consultar  llamada al caso de uso
 * @param {any[]} dependencias            cuándo volver a consultar
 */
export function useConsulta(consultar, dependencias) {
  const [estado, setEstado] = useState({ datos: undefined, cargando: true, error: null });
  const [intento, setIntento] = useState(0);
  const turno = useRef(0);
  const consultarRef = useRef(consultar);
  consultarRef.current = consultar;

  useEffect(() => {
    const mio = ++turno.current;
    setEstado((e) => ({ ...e, cargando: true, error: null }));
    consultarRef.current().then(
      (datos) => mio === turno.current && setEstado({ datos, cargando: false, error: null }),
      (error) => mio === turno.current && setEstado({ datos: undefined, cargando: false, error: mensajeDeError(error) }),
    );
  }, [...dependencias, intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  return { ...estado, reintentar };
}
