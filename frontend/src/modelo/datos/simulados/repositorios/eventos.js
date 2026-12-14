// Repositorio de eventos en tiempo real simulado.
// Mientras alguien escucha, de vez en cuando "llega" un reporte nuevo por WhatsApp, Messenger
// o llamada, para imitar la actualización en tiempo real.
import { REPORTES_ENTRANTES } from '../datos/reportes.js';
import { notificacionVisible } from './notificaciones.js';

export function crearRepositorioEventos(
  { db, conexion, sesionActual },
  { canal, recibirDeCanal, intervaloLlegadas = 90_000, maximoLlegadas = REPORTES_ENTRANTES.length },
) {
  let temporizador = null;
  let llegadas = 0;

  const usuarioActual = () => {
    const guardada = sesionActual.leer();
    return guardada ? db.usuarios.find((u) => u.id === guardada.usuarioId && u.activo) : null;
  };

  /** Cada persona solo recibe lo que puede ver (el responsable, solo lo de su área). */
  function puedeVer(usuario, { tipo, datos }) {
    if (!usuario) return false;
    if (tipo === 'notificacionNueva') return notificacionVisible(usuario)(datos);
    return usuario.rol !== 'responsableArea' || datos.areaId === usuario.areaId;
  }

  function llegaReporte() {
    if (llegadas >= maximoLlegadas || !conexion.enLinea() || !usuarioActual()) return;
    recibirDeCanal(REPORTES_ENTRANTES[llegadas % REPORTES_ENTRANTES.length]);
    llegadas += 1;
  }

  function revisarTemporizador() {
    if (canal.cantidad > 0 && !temporizador && intervaloLlegadas > 0) {
      temporizador = setInterval(llegaReporte, intervaloLlegadas);
    } else if (canal.cantidad === 0 && temporizador) {
      clearInterval(temporizador);
      temporizador = null;
    }
  }

  return {
    suscribirse(alRecibir) {
      const cancelar = canal.suscribir((evento) => {
        if (puedeVer(usuarioActual(), evento)) alRecibir(evento);
      });
      revisarTemporizador();
      return () => {
        cancelar();
        revisarTemporizador();
      };
    },

    estadoConexion(alCambiar) {
      alCambiar(conexion.enLinea());
      return conexion.escuchar(alCambiar);
    },
  };
}
