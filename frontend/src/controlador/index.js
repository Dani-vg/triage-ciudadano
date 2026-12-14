// Capa de aplicación: un caso de uso por acción del usuario.
// Los casos de uso solo conocen los contratos (dominio), nunca una implementación.
// Las pantallas usan `casosUso()`; quien arranca la aplicación (main.jsx) llama antes a `configurarAplicacion`.
import { verificarRepositorios } from '../modelo/repositorios/index.js';
import { activarVersionReglas } from './casos-uso/activarVersionReglas.js';
import { buscarGlobal } from './casos-uso/buscarGlobal.js';
import { buscarReportes } from './casos-uso/buscarReportes.js';
import { cambiarContrasena } from './casos-uso/cambiarContrasena.js';
import { cambiarEstadoReporte } from './casos-uso/cambiarEstadoReporte.js';
import { cerrarSesion } from './casos-uso/cerrarSesion.js';
import { contarPendientes } from './casos-uso/contarPendientes.js';
import { corregirReporte } from './casos-uso/corregirReporte.js';
import { crearElementoCatalogo } from './casos-uso/crearElementoCatalogo.js';
import { crearReporte } from './casos-uso/crearReporte.js';
import { crearUsuario } from './casos-uso/crearUsuario.js';
import { crearVersionReglas } from './casos-uso/crearVersionReglas.js';
import { desactivarElementoCatalogo } from './casos-uso/desactivarElementoCatalogo.js';
import { desactivarUsuario } from './casos-uso/desactivarUsuario.js';
import { editarElementoCatalogo } from './casos-uso/editarElementoCatalogo.js';
import { editarUsuario } from './casos-uso/editarUsuario.js';
import { iniciarSesion } from './casos-uso/iniciarSesion.js';
import { listarBitacora } from './casos-uso/listarBitacora.js';
import { listarCatalogo } from './casos-uso/listarCatalogo.js';
import { listarNotificaciones } from './casos-uso/listarNotificaciones.js';
import { listarPendientes } from './casos-uso/listarPendientes.js';
import { listarReportes } from './casos-uso/listarReportes.js';
import { listarUsuarios } from './casos-uso/listarUsuarios.js';
import { listarVersionesReglas } from './casos-uso/listarVersionesReglas.js';
import { marcarNotificacionLeida } from './casos-uso/marcarNotificacionLeida.js';
import { marcarTodasLeidas } from './casos-uso/marcarTodasLeidas.js';
import { marcarTutorialVisto } from './casos-uso/marcarTutorialVisto.js';
import { observarConexion } from './casos-uso/observarConexion.js';
import { obtenerReporte } from './casos-uso/obtenerReporte.js';
import { obtenerUsuario } from './casos-uso/obtenerUsuario.js';
import { probarRegla } from './casos-uso/probarRegla.js';
import { reasignarReporte } from './casos-uso/reasignarReporte.js';
import { restaurarSesion } from './casos-uso/restaurarSesion.js';
import { sincronizarPendientes } from './casos-uso/sincronizarPendientes.js';
import { solicitarReasignacion } from './casos-uso/solicitarReasignacion.js';
import { suscribirseCambios } from './casos-uso/suscribirseCambios.js';
import { turnarReporte } from './casos-uso/turnarReporte.js';
import { validarReporte } from './casos-uso/validarReporte.js';
import { verAutomatizacion } from './casos-uso/verAutomatizacion.js';
import { verEquidad } from './casos-uso/verEquidad.js';
import { verHistorialReporte } from './casos-uso/verHistorialReporte.js';
import { verReglasVigentes } from './casos-uso/verReglasVigentes.js';
import { verReportesPorCategoria } from './casos-uso/verReportesPorCategoria.js';
import { verReportesPorDia } from './casos-uso/verReportesPorDia.js';
import { verReportesPorPrioridad } from './casos-uso/verReportesPorPrioridad.js';
import { verResumen } from './casos-uso/verResumen.js';
import { verTiempoTurnado } from './casos-uso/verTiempoTurnado.js';

const FABRICAS = {
  activarVersionReglas,
  buscarGlobal,
  buscarReportes,
  cambiarContrasena,
  cambiarEstadoReporte,
  cerrarSesion,
  contarPendientes,
  corregirReporte,
  crearElementoCatalogo,
  crearReporte,
  crearUsuario,
  crearVersionReglas,
  desactivarElementoCatalogo,
  desactivarUsuario,
  editarElementoCatalogo,
  editarUsuario,
  iniciarSesion,
  listarBitacora,
  listarCatalogo,
  listarNotificaciones,
  listarPendientes,
  listarReportes,
  listarUsuarios,
  listarVersionesReglas,
  marcarNotificacionLeida,
  marcarTodasLeidas,
  marcarTutorialVisto,
  observarConexion,
  obtenerReporte,
  obtenerUsuario,
  probarRegla,
  reasignarReporte,
  restaurarSesion,
  sincronizarPendientes,
  solicitarReasignacion,
  suscribirseCambios,
  turnarReporte,
  validarReporte,
  verAutomatizacion,
  verEquidad,
  verHistorialReporte,
  verReglasVigentes,
  verReportesPorCategoria,
  verReportesPorDia,
  verReportesPorPrioridad,
  verResumen,
  verTiempoTurnado,
};

/** Arma todos los casos de uso con un conjunto de repositorios que cumpla los contratos. */
export function crearCasosUso(repositorios) {
  verificarRepositorios(repositorios);
  return Object.freeze(
    Object.fromEntries(Object.entries(FABRICAS).map(([nombre, fabrica]) => [nombre, fabrica(repositorios)])),
  );
}

let instancia = null;

/** Se llama una sola vez al arrancar, con los repositorios que eligió el contenedor. */
export function configurarAplicacion(repositorios) {
  instancia = crearCasosUso(repositorios);
  return instancia;
}

/** Los casos de uso listos para usar desde las pantallas. */
export function casosUso() {
  if (!instancia) {
    throw new Error('La aplicación no está configurada: llama a configurarAplicacion() al arrancar');
  }
  return instancia;
}
