// Sesión, permisos y guardias (agente Autenticación).
export { ProveedorSesion, useSesion } from './ContextoSesion.jsx';
export { RequiereSesion, RequiereRol, SoloInvitados } from './Guardias.jsx';
export { PantallaCarga, PantallaSinConexion, SinAcceso } from '../../../vista/componentes/sesion/PantallasSesion.jsx';
export { useCasosUso } from './useCasosUso.js';
export {
  PANTALLAS,
  RUTA_ACCESO,
  tieneRol,
  puedeVer,
  puedeEditar,
  pantallasPermitidas,
  pantallaDeRuta,
  destinoInicial,
  destinoTrasEntrar,
} from './permisos.js';
export { MINUTOS_INACTIVIDAD, MINUTOS_AVISO_ANTES } from './inactividad.js';
