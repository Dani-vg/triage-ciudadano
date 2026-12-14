// Layout principal: menú lateral, barra superior con migas de pan y el contenido de la página.
// El menú y la barra se montan una sola vez: al cambiar de página solo cambia el <Outlet />.
// El aviso de conexión vive aquí, debajo de la barra superior.
// El aviso de inactividad (ProveedorSesion), el tutorial (RequiereSesion) y los avisos flotantes
// (ProveedorAvisos) ya quedan montados una sola vez alrededor de este layout.
import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { AvisoConexion, MenuLateral } from '../componentes/index.js';
import { useSesion } from '../../controlador/contexto/sesion/ContextoSesion.jsx';
import { useCasosUso } from '../../controlador/contexto/sesion/useCasosUso.js';
import { PARAMETRO_REPORTE } from '../paginas/reportes/comunes/useReporteAbierto.js';
import BarraSuperior, { EnlaceRouter } from './BarraSuperior.jsx';
import { menuPara, migasPara } from '../rutas/menu.js';
import LimiteErrores from './LimiteErrores.jsx';
import { useConexion } from '../../controlador/hooks/useConexion.js';

const CLAVE_MENU = 'triage.menuEncogido';

/** El menú encogido o abierto se recuerda en este navegador. */
function useMenuEncogido() {
  const [encogido, setEncogido] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_MENU) === 'si';
    } catch {
      return false;
    }
  });
  const alternar = () =>
    setEncogido((e) => {
      try {
        localStorage.setItem(CLAVE_MENU, e ? 'no' : 'si');
      } catch {
        /* sin almacenamiento: solo dura esta visita */
      }
      return !e;
    });
  return [encogido, alternar];
}

/** Folio del reporte abierto (?reporte=…) para las migas de pan. */
function useFolioAbierto() {
  const casos = useCasosUso();
  const [parametros] = useSearchParams();
  const id = parametros.get(PARAMETRO_REPORTE);
  const [folio, setFolio] = useState({ id: null, folio: null });
  useEffect(() => {
    if (!id) return undefined;
    let vigente = true;
    casos.obtenerReporte(id).then(
      (r) => vigente && setFolio({ id, folio: r.folio }),
      () => {},
    );
    return () => {
      vigente = false;
    };
  }, [id, casos]);
  return id && folio.id === id ? folio.folio : null;
}

export default function LayoutPrincipal() {
  const { usuario } = useSesion();
  const ubicacion = useLocation();
  const [encogido, alternar] = useMenuEncogido();
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const folio = useFolioAbierto();
  const conexion = useConexion();
  const { grupos, pie } = menuPara(usuario, ubicacion.pathname);
  const contenido = useRef(null);
  const primera = useRef(true);

  // Al cambiar de página: arriba del todo y el foco al contenido (para lectores de pantalla).
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    contenido.current?.focus({ preventScroll: true });
  }, [ubicacion.pathname]);

  return (
    <div className="flex min-h-dvh bg-fondo">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-boton bg-primario px-4 py-2 font-semibold text-sobre-primario focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <MenuLateral
        grupos={grupos}
        elementosPie={pie}
        encogido={encogido}
        alAlternar={alternar}
        abiertoMovil={abiertoMovil}
        alCerrarMovil={() => setAbiertoMovil(false)}
        Enlace={EnlaceRouter}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior migas={migasPara(usuario, ubicacion.pathname, folio)} alAbrirMenu={() => setAbiertoMovil(true)} />
        <AvisoConexion estado={conexion.estado} pendientes={conexion.pendientes} />
        <main ref={contenido} id="contenido" tabIndex={-1} className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 outline-none sm:px-6 lg:py-8">
          <LimiteErrores clave={ubicacion.pathname}>
            <Outlet />
          </LimiteErrores>
        </main>
      </div>
    </div>
  );
}
