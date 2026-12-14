// Piezas que comparten los repositorios simulados: conexión imitada, espera de red,
// sesión actual y canal de eventos en tiempo real.
import { ErrorConexion, ErrorPermiso, ErrorSesion } from '../../errores/index.js';

// ---------- Conexión ----------

/**
 * Conexión imitada. Sigue la conexión real del navegador (se puede probar con
 * "Sin conexión" en las herramientas del navegador) y además se puede forzar con `simular(enLinea)`.
 */
export function crearConexion({ escucharNavegador = true } = {}) {
  const oyentes = new Set();
  const navegadorEnLinea = () => (typeof navigator !== 'undefined' && 'onLine' in navigator ? navigator.onLine : true);
  let forzada = null;
  const enLinea = () => (forzada ?? navegadorEnLinea());
  let ultimo = enLinea();

  const avisar = () => {
    const actual = enLinea();
    if (actual === ultimo) return;
    ultimo = actual;
    for (const oyente of oyentes) oyente(actual);
  };

  if (escucharNavegador && typeof window !== 'undefined') {
    window.addEventListener('online', avisar);
    window.addEventListener('offline', avisar);
  }

  return {
    enLinea,
    /** Fuerza la conexión (true / false) o vuelve a seguir al navegador (null). */
    simular(valor) {
      forzada = valor;
      avisar();
    },
    escuchar(oyente) {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    },
  };
}

// ---------- Espera de red ----------

/** Imita el tiempo de respuesta de un servidor, para que se vean los estados de carga. */
export function crearEspera({ minimo = 150, maximo = 450 } = {}) {
  return () => {
    if (maximo <= 0) return Promise.resolve();
    const ms = minimo + Math.random() * (maximo - minimo);
    return new Promise((resolver) => setTimeout(resolver, ms));
  };
}

// ---------- Sesión ----------

const CLAVE_SESION = 'triage.sesionSimulada';

function almacenNavegador() {
  try {
    if (typeof sessionStorage !== 'undefined') return sessionStorage;
  } catch {
    /* el navegador no deja usar el almacenamiento */
  }
  return null;
}

/**
 * Sesión simulada: guarda SOLO el id y el rol de la persona (nunca la contraseña ni un token),
 * en el almacenamiento de la pestaña para poder restaurarla al recargar.
 */
export function crearSesionActual({ persistir = true } = {}) {
  const almacen = persistir ? almacenNavegador() : null;
  let enMemoria = null;
  return {
    leer() {
      if (!almacen) return enMemoria;
      try {
        return JSON.parse(almacen.getItem(CLAVE_SESION) ?? 'null');
      } catch {
        return null;
      }
    },
    guardar(usuario) {
      const datos = { usuarioId: usuario.id, rol: usuario.rol };
      if (almacen) almacen.setItem(CLAVE_SESION, JSON.stringify(datos));
      else enMemoria = datos;
    },
    borrar() {
      if (almacen) almacen.removeItem(CLAVE_SESION);
      enMemoria = null;
    },
  };
}

// ---------- Eventos en tiempo real ----------

export function crearCanalEventos() {
  const oyentes = new Set();
  return {
    emitir(tipo, datos) {
      const copia = structuredClone(datos);
      for (const oyente of oyentes) {
        try {
          oyente({ tipo, datos: copia });
        } catch {
          /* un oyente con error no detiene a los demás */
        }
      }
    },
    suscribir(oyente) {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    },
    get cantidad() {
      return oyentes.size;
    },
  };
}

// ---------- Contexto común de los repositorios ----------

/**
 * Prepara cada llamada como lo haría un servidor: espera, revisa la conexión y la sesión.
 * `peticion({ roles })` devuelve el usuario que hace la petición.
 */
export function crearContexto({ db, conexion, espera, sesionActual }) {
  async function peticion({ roles = null, sinSesion = false } = {}) {
    await espera();
    if (!conexion.enLinea()) throw new ErrorConexion();
    if (sinSesion) return null;
    const guardada = sesionActual.leer();
    const usuario = guardada && db.usuarios.find((u) => u.id === guardada.usuarioId);
    if (!usuario) throw new ErrorSesion('vencida');
    if (!usuario.activo) {
      sesionActual.borrar();
      throw new ErrorSesion('inactivo');
    }
    if (roles && !roles.includes(usuario.rol)) throw new ErrorPermiso();
    return usuario;
  }
  const copiar = (dato) => structuredClone(dato);
  const ahoraIso = () => db.ahora().toISOString();
  return { db, conexion, sesionActual, peticion, copiar, ahoraIso };
}

/** Lista paginada con la forma del contrato: { elementos, total, pagina, porPagina }. */
export function paginar(lista, pagina = 1, porPagina = 10) {
  const tamano = Math.max(1, Math.min(100, Number(porPagina) || 10));
  const total = lista.length;
  const ultima = Math.max(1, Math.ceil(total / tamano));
  const actual = Math.min(Math.max(1, Number(pagina) || 1), ultima);
  return {
    elementos: lista.slice((actual - 1) * tamano, actual * tamano),
    total,
    pagina: actual,
    porPagina: tamano,
  };
}
