// Barra superior, de izquierda a derecha y nada más:
// 1) menú (celular y tablet) y migas de pan · 2) buscador · 3) campanita · 4) modo oscuro · 5) persona · 6) Salir.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import { NOMBRE_ROL } from '../../modelo/entidades/constantes.js';
import { Boton, BotonModoOscuro, Campanita, MigasPan, VentanaConfirmacion } from '../componentes/index.js';
import { animar } from '../componentes/utilidades/animacion.js';
import { useClicFuera } from '../componentes/utilidades/foco.js';
import { useSesion } from '../../controlador/contexto/sesion/ContextoSesion.jsx';
import { PANTALLAS } from '../../controlador/contexto/sesion/permisos.js';
import { useCasosUso } from '../../controlador/contexto/sesion/useCasosUso.js';
import BuscadorPrincipal from './BuscadorPrincipal.jsx';
import { rutaDeReporte } from '../rutas/menu.js';
import { useNotificaciones } from '../../controlador/hooks/useNotificaciones.js';

export const EnlaceRouter = ({ href, ...props }) => <Link to={href} {...props} />;

/** Nombre y rol, con un menú pequeño que lleva a Configuración. En celular, solo el ícono de la persona. */
function MenuPersona({ usuario }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useClicFuera(abierto, () => setAbierto(false));
  return (
    <div ref={ref} className="relative" onKeyDown={(e) => e.key === 'Escape' && setAbierto(false)}>
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        aria-haspopup="true"
        aria-label={`${usuario.nombre}, ${NOMBRE_ROL[usuario.rol]}`}
        className="flex min-h-control items-center gap-2 rounded-boton px-2 text-left transition-colors hover:bg-sutil md:px-3"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primario-suave text-primario-texto">
          <User className="size-4" aria-hidden="true" />
        </span>
        <span className="hidden md:block">
          <span className="block text-sm leading-tight font-semibold">{usuario.nombre}</span>
          <span className="block text-sm leading-tight text-texto-suave">{NOMBRE_ROL[usuario.rol]}</span>
        </span>
        <ChevronDown className="hidden size-4 text-texto-suave md:block" aria-hidden="true" />
      </button>
      {abierto && (
        <div className={`absolute top-full right-0 z-40 mt-2 w-60 rounded-tarjeta border border-borde bg-superficie p-1.5 shadow-media ${animar('fadeIn', { rapida: true })}`}>
          <div className="px-3 py-2 md:hidden">
            <p className="font-semibold">{usuario.nombre}</p>
            <p className="text-sm text-texto-suave">{NOMBRE_ROL[usuario.rol]}</p>
          </div>
          <Link
            to={PANTALLAS.configuracion.ruta}
            onClick={() => setAbierto(false)}
            className="flex min-h-control items-center gap-3 rounded-campo px-3 font-medium hover:bg-sutil"
          >
            <Settings className="size-5 text-texto-suave" aria-hidden="true" />
            Configuración
          </Link>
        </div>
      )}
    </div>
  );
}

export default function BarraSuperior({ migas, alAbrirMenu }) {
  const { usuario, cerrarSesion } = useSesion();
  const casos = useCasosUso();
  const navegar = useNavigate();
  const { notificaciones, marcarLeida, marcarTodas } = useNotificaciones();
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  // La notificación trae el folio: se busca el reporte y se abre su panel.
  async function abrirNotificacion(n) {
    marcarLeida(n.id);
    try {
      const encontrados = await casos.buscarReportes(n.folio, 5);
      const reporte = encontrados.find((r) => r.folio === n.folio);
      if (reporte) navegar(rutaDeReporte(usuario, reporte.id));
    } catch {
      /* el aviso de error lo da useCasosUso si la sesión venció */
    }
  }

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-borde bg-superficie/95 px-3 py-2 backdrop-blur sm:gap-3 sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          onClick={alAbrirMenu}
          aria-label="Abrir menú"
          className="flex size-control shrink-0 items-center justify-center rounded-boton text-texto-suave hover:bg-sutil hover:text-texto lg:hidden"
        >
          <Menu className="size-6" aria-hidden="true" />
        </button>
        <div className="hidden min-w-0 sm:block">
          <MigasPan elementos={migas} Enlace={EnlaceRouter} />
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-end sm:w-72 lg:w-96">
        <BuscadorPrincipal />
      </div>
      <Campanita notificaciones={notificaciones} alElegir={abrirNotificacion} alMarcarTodas={marcarTodas} />
      <BotonModoOscuro />
      <MenuPersona usuario={usuario} />
      <Boton variante="secundario" icono={LogOut} onClick={() => setConfirmarSalida(true)} className="max-sm:px-3" aria-label="Salir">
        <span className="max-sm:sr-only">Salir</span>
      </Boton>

      <VentanaConfirmacion
        abierto={confirmarSalida}
        titulo="¿Seguro que quieres salir?"
        mensaje="Tendrás que volver a escribir tu usuario y contraseña para entrar."
        textoConfirmar="Salir"
        alCancelar={() => setConfirmarSalida(false)}
        alConfirmar={() => {
          setConfirmarSalida(false);
          cerrarSesion();
        }}
      />
    </header>
  );
}
