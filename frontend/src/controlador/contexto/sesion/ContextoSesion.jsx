// Contexto de sesión: quién entró, su rol y las acciones de entrar y salir.
// Solo usa los casos de uso del arquitecto: nunca guarda contraseñas ni tokens.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { casosUso } from '../../index.js';
import { ErrorConexion, ErrorSesion } from '../../../modelo/errores/index.js';
import AvisoInactividad from '../../../vista/componentes/sesion/AvisoInactividad.jsx';
import { crearTemporizadorInactividad, MINUTOS_AVISO_ANTES, MINUTOS_INACTIVIDAD } from './inactividad.js';
import { puedeEditar, puedeVer, tieneRol } from './permisos.js';

const ContextoSesion = createContext(null);

/** Motivos que sacan a la persona de la aplicación. */
const MOTIVOS_SALIDA = ['vencida', 'inactivo'];
const MENSAJE_SALIDA = {
  vencida: new ErrorSesion('vencida').message, // "Tu sesión terminó, vuelve a entrar"
  inactivo: new ErrorSesion('inactivo').message,
};
const EVENTOS_ACTIVIDAD = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'mousemove'];
const CADA_CUANTO_ACTIVIDAD = 5000; // los movimientos se cuentan como mucho una vez cada 5 s

/**
 * @param {{ children: any, limiteInactividadMs?: number, avisoAntesMs?: number }} props
 *   Los tiempos se pueden cambiar solo para probar; por defecto 15 minutos y aviso 1 minuto antes.
 */
export function ProveedorSesion({
  children,
  limiteInactividadMs = MINUTOS_INACTIVIDAD * 60 * 1000,
  avisoAntesMs = MINUTOS_AVISO_ANTES * 60 * 1000,
}) {
  // cargando: se está revisando la sesión al abrir la página (se muestra pantalla de carga, nunca el login).
  const [estado, setEstado] = useState({ cargando: true, usuario: null, sinConexion: false });
  const [mensajeAcceso, setMensajeAcceso] = useState(null);
  const [salidaVoluntaria, setSalidaVoluntaria] = useState(false);
  const [msAviso, setMsAviso] = useState(null);
  const temporizador = useRef(null);
  const usuario = estado.usuario;

  const restaurar = useCallback(async () => {
    setEstado({ cargando: true, usuario: null, sinConexion: false });
    try {
      const encontrado = await casosUso().restaurarSesion();
      setEstado({ cargando: false, usuario: encontrado, sinConexion: false });
    } catch (error) {
      if (error instanceof ErrorConexion) {
        setEstado({ cargando: false, usuario: null, sinConexion: true });
        return;
      }
      if (error instanceof ErrorSesion) setMensajeAcceso(MENSAJE_SALIDA[error.motivo] ?? MENSAJE_SALIDA.vencida);
      setEstado({ cargando: false, usuario: null, sinConexion: false });
    }
  }, []);

  useEffect(() => {
    restaurar();
  }, [restaurar]);

  const iniciarSesion = useCallback(async (nombreUsuario, contrasena) => {
    const entro = await casosUso().iniciarSesion(nombreUsuario, contrasena);
    setMensajeAcceso(null);
    setSalidaVoluntaria(false);
    setEstado({ cargando: false, usuario: entro, sinConexion: false });
    return entro;
  }, []);

  /** Salir. `motivo` ('vencida' | 'inactivo') deja un mensaje en la pantalla de acceso. */
  const cerrarSesion = useCallback(async ({ motivo } = {}) => {
    temporizador.current?.detener();
    setMsAviso(null);
    try {
      await casosUso().cerrarSesion();
    } catch {
      // Aunque falle, la persona sale de la aplicación.
    }
    setSalidaVoluntaria(!motivo);
    setMensajeAcceso(motivo ? (MENSAJE_SALIDA[motivo] ?? MENSAJE_SALIDA.vencida) : null);
    setEstado({ cargando: false, usuario: null, sinConexion: false });
  }, []);

  /** Cualquier pantalla le pasa aquí sus errores: si la sesión terminó, saca a la persona. Devuelve true si lo manejó. */
  const manejarError = useCallback(
    (error) => {
      if (error instanceof ErrorSesion && MOTIVOS_SALIDA.includes(error.motivo)) {
        cerrarSesion({ motivo: error.motivo });
        return true;
      }
      return false;
    },
    [cerrarSesion],
  );

  const marcarTutorialVisto = useCallback(async () => {
    setEstado((e) => (e.usuario ? { ...e, usuario: { ...e.usuario, tutorialVisto: true } } : e));
    try {
      const actualizado = await casosUso().marcarTutorialVisto();
      setEstado((e) => (e.usuario?.id === actualizado.id ? { ...e, usuario: actualizado } : e));
    } catch (error) {
      manejarError(error);
    }
  }, [manejarError]);

  // Cierre por inactividad: solo mientras hay alguien dentro.
  useEffect(() => {
    if (!usuario) return undefined;
    const t = crearTemporizadorInactividad({
      limiteMs: limiteInactividadMs,
      avisoAntesMs,
      alAvisar: (restantes) => setMsAviso(restantes),
      alVencer: () => cerrarSesion({ motivo: 'vencida' }),
    });
    temporizador.current = t;
    t.iniciar();
    let ultima = 0;
    const alActuar = () => {
      const ahora = Date.now();
      if (ahora - ultima < CADA_CUANTO_ACTIVIDAD) return;
      ultima = ahora;
      t.actividad();
    };
    const alVolver = () => {
      if (document.visibilityState === 'visible') t.revisar();
    };
    EVENTOS_ACTIVIDAD.forEach((e) => window.addEventListener(e, alActuar, { passive: true }));
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      t.detener();
      temporizador.current = null;
      setMsAviso(null);
      EVENTOS_ACTIVIDAD.forEach((e) => window.removeEventListener(e, alActuar));
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [usuario?.id, limiteInactividadMs, avisoAntesMs, cerrarSesion]);

  const seguirConectado = useCallback(() => {
    temporizador.current?.seguir();
    setMsAviso(null);
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      cargando: estado.cargando,
      sinConexion: estado.sinConexion,
      mensajeAcceso,
      salidaVoluntaria,
      iniciarSesion,
      cerrarSesion,
      reintentar: restaurar,
      manejarError,
      marcarTutorialVisto,
      limpiarMensajeAcceso: () => setMensajeAcceso(null),
      tieneRol: (...roles) => tieneRol(usuario, ...roles),
      puedeVer: (pantalla) => puedeVer(usuario, pantalla),
      puedeEditar: (pantalla) => puedeEditar(usuario, pantalla),
    }),
    [usuario, estado.cargando, estado.sinConexion, mensajeAcceso, salidaVoluntaria, iniciarSesion, cerrarSesion, restaurar, manejarError, marcarTutorialVisto],
  );

  return (
    <ContextoSesion.Provider value={valor}>
      {children}
      <AvisoInactividad
        abierto={msAviso !== null && Boolean(usuario)}
        msRestantes={msAviso ?? 0}
        alSeguir={seguirConectado}
        alSalir={() => cerrarSesion()}
      />
    </ContextoSesion.Provider>
  );
}

/** La sesión desde cualquier componente dentro de <ProveedorSesion>. */
export function useSesion() {
  const valor = useContext(ContextoSesion);
  if (!valor) throw new Error('useSesion se usa dentro de <ProveedorSesion>');
  return valor;
}
