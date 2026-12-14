// Estado de la conexión para el banner del layout:
//   'sinConexion'  sin internet (con cuántos reportes esperan enviarse)
//   'reconectando' volvió internet y se están enviando los pendientes
//   null           todo bien: el banner no se muestra
import { useEffect, useState } from 'react';
import { useCasosUso } from '../contexto/sesion/useCasosUso.js';

const REVISAR_CADA_MS = 2000;

export function useConexion() {
  const casos = useCasosUso();
  const [estado, setEstado] = useState(null);
  const [pendientes, setPendientes] = useState(0);

  useEffect(() => {
    let vigente = true;
    let enLineaAntes = true;
    let reloj = null;
    const contar = () => casos.contarPendientes().then((n) => (vigente ? (setPendientes(n), n) : n), () => 0);
    const detener = () => clearInterval(reloj);

    const cancelar = casos.observarConexion((enLinea) => {
      detener();
      if (!enLinea) {
        setEstado('sinConexion');
        contar();
        // Los reportes guardados mientras no hay internet suben el contador.
        reloj = setInterval(contar, REVISAR_CADA_MS);
      } else if (!enLineaAntes) {
        // Se envían solos al volver; el aviso se quita cuando ya no queda ninguno.
        setEstado('reconectando');
        reloj = setInterval(async () => {
          if ((await contar()) === 0 && vigente) {
            detener();
            setEstado(null);
          }
        }, REVISAR_CADA_MS / 2);
      }
      enLineaAntes = enLinea;
    });
    return () => {
      vigente = false;
      detener();
      cancelar?.();
    };
  }, [casos]);

  return { estado, pendientes };
}
