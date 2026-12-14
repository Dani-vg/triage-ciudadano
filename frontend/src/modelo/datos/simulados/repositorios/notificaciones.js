// Repositorio de notificaciones simulado (campanita).
import { ErrorNoEncontrado } from '../../../errores/index.js';

const LIMITE = 50;

/** El responsable de área solo ve los avisos de su área; los demás roles ven todos. */
export const notificacionVisible = (usuario) => (notificacion) =>
  usuario.rol !== 'responsableArea' || notificacion.areaDestino === usuario.areaId;

export function crearRepositorioNotificaciones({ db, peticion, copiar }) {
  const visibles = (usuario) => db.notificaciones.filter(notificacionVisible(usuario));
  return {
    async listar() {
      const usuario = await peticion();
      return copiar(visibles(usuario).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, LIMITE));
    },

    async marcarLeida(id) {
      const usuario = await peticion();
      const notificacion = visibles(usuario).find((n) => n.id === id);
      if (!notificacion) throw new ErrorNoEncontrado('No encontramos ese aviso');
      notificacion.leida = true;
      return copiar(notificacion);
    },

    async marcarTodas() {
      const usuario = await peticion();
      for (const notificacion of visibles(usuario)) notificacion.leida = true;
    },
  };
}
