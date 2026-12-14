// Guardias de rutas. Navegación las pone en su tabla de rutas:
//   <Route element={<RequiereSesion />}>                       todas menos /acceso
//     <Route element={<RequiereRol pantalla="usuarios" />}>    las que tienen restricción
//       <Route path="/usuarios" element={<PaginaUsuarios />} />
//   <Route path="/acceso" element={<SoloInvitados><PaginaAcceso /></SoloInvitados>} />
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSesion } from './ContextoSesion.jsx';
import { PantallaCarga, PantallaSinConexion, SinAcceso } from '../../../vista/componentes/sesion/PantallasSesion.jsx';
import { destinoInicial, destinoTrasEntrar, puedeVer, RUTA_ACCESO, tieneRol } from './permisos.js';
import TutorialPrimeraVez from '../../../vista/componentes/sesion/TutorialPrimeraVez.jsx';

/** Pide sesión. Sin sesión lleva a /acceso y recuerda la página pedida. También muestra el tutorial la primera vez. */
export function RequiereSesion({ children }) {
  const { cargando, sinConexion, usuario, salidaVoluntaria, reintentar } = useSesion();
  const ubicacion = useLocation();
  if (cargando) return <PantallaCarga />;
  if (sinConexion) return <PantallaSinConexion alReintentar={reintentar} />;
  if (!usuario) {
    const desde = salidaVoluntaria ? undefined : `${ubicacion.pathname}${ubicacion.search}`;
    return <Navigate to={RUTA_ACCESO} replace state={desde ? { desde } : undefined} />;
  }
  return (
    <>
      {children ?? <Outlet />}
      <TutorialPrimeraVez />
    </>
  );
}

/**
 * Pide un rol. Usa `pantalla` (clave de la tabla de permisos) o una lista de `roles`.
 * Si no le toca, muestra "No tienes acceso a esta sección" sin cambiar la dirección.
 */
export function RequiereRol({ pantalla, roles, children }) {
  const { usuario } = useSesion();
  const permitido = pantalla ? puedeVer(usuario, pantalla) : tieneRol(usuario, roles ?? []);
  if (!permitido) return <SinAcceso rutaInicio={destinoInicial(usuario)} />;
  return children ?? <Outlet />;
}

/** Para /acceso: si ya hay sesión, manda a la página pedida o al destino de su rol. */
export function SoloInvitados({ children }) {
  const { cargando, usuario } = useSesion();
  const ubicacion = useLocation();
  if (cargando) return <PantallaCarga />;
  if (usuario) return <Navigate to={destinoTrasEntrar(usuario, ubicacion.state?.desde)} replace />;
  return children ?? <Outlet />;
}
