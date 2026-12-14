// Rutas de la aplicación (agente Navegación).
// Las rutas salen de la misma tabla de permisos que el menú (contexto/sesion/permisos.js):
// aquí solo se dice qué página dibuja cada pantalla.
//
//   /acceso            layout público, solo para quien no ha entrado
//   todo lo demás      RequiereSesion → LayoutPrincipal → RequiereRol(pantalla) → página
//   /                  el responsable de área se va a /bandeja
//   cualquier otra     "No encontramos esta página" dentro del layout
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProveedorAvisos } from './vista/componentes/index.js';
import {
  PANTALLAS,
  ProveedorSesion,
  RequiereRol,
  RequiereSesion,
  RUTA_ACCESO,
  SoloInvitados,
  useSesion,
} from './controlador/contexto/sesion/index.js';
import LayoutPrincipal from './vista/layouts/LayoutPrincipal.jsx';
import LimiteErrores from './vista/layouts/LimiteErrores.jsx';
import { AlgoSalioMal, PaginaNoEncontrada } from './vista/paginas/errores/PaginasError.jsx';
import PaginaAcceso from './vista/paginas/acceso/PaginaAcceso.jsx';
import PaginaInicio from './vista/paginas/inicio/PaginaInicio.jsx';
import PaginaMapa from './vista/paginas/mapa/PaginaMapa.jsx';
import PaginaReportes from './vista/paginas/reportes/PaginaReportes.jsx';
import PaginaNuevoReporte from './vista/paginas/reportes/PaginaNuevoReporte.jsx';
import PaginaValidaciones from './vista/paginas/reportes/PaginaValidaciones.jsx';
import PaginaBandeja from './vista/paginas/reportes/PaginaBandeja.jsx';
import PaginaUsuarios from './vista/paginas/usuarios/PaginaUsuarios.jsx';
import PaginaCatalogos from './vista/paginas/catalogos/PaginaCatalogos.jsx';
import PaginaReglas from './vista/paginas/reglas/PaginaReglas.jsx';
import PaginaBitacora from './vista/paginas/bitacora/PaginaBitacora.jsx';
import PaginaConfiguracion from './vista/paginas/configuracion/PaginaConfiguracion.jsx';

/** Qué página dibuja cada pantalla de la tabla de permisos. */
const PAGINAS = {
  inicio: PaginaInicio,
  nuevoReporte: PaginaNuevoReporte,
  bandeja: PaginaBandeja,
  validaciones: PaginaValidaciones,
  reportes: PaginaReportes,
  mapa: PaginaMapa,
  catalogos: PaginaCatalogos,
  reglas: PaginaReglas,
  bitacora: PaginaBitacora,
  usuarios: PaginaUsuarios,
  configuracion: PaginaConfiguracion,
};

// Muestra de componentes (fase 03): solo mientras se desarrolla; no es una pantalla del sistema.
const PaginaMuestra = import.meta.env.DEV ? lazy(() => import('./vista/componentes/muestra/PaginaMuestra.jsx')) : null;

/** "/" lleva al responsable de área a su bandeja. */
function Inicio() {
  const { usuario } = useSesion();
  if (usuario.rol === 'responsableArea') return <Navigate to={PANTALLAS.bandeja.ruta} replace />;
  return (
    <RequiereRol pantalla="inicio">
      <PaginaInicio />
    </RequiereRol>
  );
}

const pantallaCompleta = (reintentar) => (
  <div className="flex min-h-dvh flex-col bg-fondo">
    <AlgoSalioMal alReintentar={reintentar} />
  </div>
);

export default function App() {
  return (
    <LimiteErrores respaldo={pantallaCompleta}>
      <BrowserRouter>
        <ProveedorAvisos>
          <ProveedorSesion>
            <Routes>
              <Route
                path={RUTA_ACCESO}
                element={
                  <SoloInvitados>
                    <PaginaAcceso />
                  </SoloInvitados>
                }
              />
              <Route element={<RequiereSesion />}>
                <Route element={<LayoutPrincipal />}>
                  <Route index element={<Inicio />} />
                  {Object.entries(PANTALLAS)
                    .filter(([id]) => id !== 'inicio')
                    .map(([id, pantalla]) => {
                      const Pagina = PAGINAS[id];
                      return (
                        <Route key={id} element={<RequiereRol pantalla={id} />}>
                          <Route path={pantalla.ruta} element={<Pagina />} />
                        </Route>
                      );
                    })}
                  {PaginaMuestra && (
                    <Route
                      path="/muestra"
                      element={
                        <Suspense fallback={null}>
                          <PaginaMuestra />
                        </Suspense>
                      }
                    />
                  )}
                  <Route path="*" element={<PaginaNoEncontrada />} />
                </Route>
              </Route>
            </Routes>
          </ProveedorSesion>
        </ProveedorAvisos>
      </BrowserRouter>
    </LimiteErrores>
  );
}
