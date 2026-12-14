// El reporte abierto en el panel lateral vive en la dirección (?reporte=<id>):
// así el buscador global y la campanita pueden abrirlo, las migas de pan lo muestran
// y "Atrás" en el navegador cierra el panel.
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const PARAMETRO_REPORTE = 'reporte';

export function useReporteAbierto() {
  const [parametros, setParametros] = useSearchParams();
  const abierto = parametros.get(PARAMETRO_REPORTE);
  const abrir = useCallback(
    (id) =>
      setParametros((p) => {
        const nuevos = new URLSearchParams(p);
        nuevos.set(PARAMETRO_REPORTE, id);
        return nuevos;
      }),
    [setParametros],
  );
  const cerrar = useCallback(
    () =>
      setParametros(
        (p) => {
          const nuevos = new URLSearchParams(p);
          nuevos.delete(PARAMETRO_REPORTE);
          return nuevos;
        },
        { replace: true },
      ),
    [setParametros],
  );
  return [abierto, abrir, cerrar];
}
