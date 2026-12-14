// Notificaciones de la campanita: se cargan al entrar y las nuevas llegan solas.
import { useCallback, useEffect, useState } from 'react';
import { useCasosUso } from '../contexto/sesion/useCasosUso.js';

export function useNotificaciones() {
  const casos = useCasosUso();
  const [lista, setLista] = useState([]);

  useEffect(() => {
    let vigente = true;
    casos.listarNotificaciones().then(
      (n) => vigente && setLista(n),
      () => {},
    );
    const cancelar = casos.suscribirseCambios(({ tipo, datos }) => {
      if (tipo === 'notificacionNueva') setLista((l) => [datos, ...l.filter((n) => n.id !== datos.id)]);
    });
    return () => {
      vigente = false;
      cancelar?.();
    };
  }, [casos]);

  const marcarLeida = useCallback(
    (id) => {
      setLista((l) => l.map((n) => (n.id === id ? { ...n, leida: true } : n)));
      casos.marcarNotificacionLeida(id).catch(() => {});
    },
    [casos],
  );
  const marcarTodas = useCallback(() => {
    setLista((l) => l.map((n) => ({ ...n, leida: true })));
    casos.marcarTodasLeidas().catch(() => {});
  }, [casos]);

  return { notificaciones: lista, marcarLeida, marcarTodas };
}
