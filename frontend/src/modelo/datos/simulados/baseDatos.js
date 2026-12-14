// Base de datos en memoria de los datos simulados.
// Se arma al arrancar: los datos vuelven a su estado inicial cada vez que se recarga la página.
import { normalizarArea } from '../../entidades/area.js';
import { normalizarCategoria } from '../../entidades/categoria.js';
import { normalizarColonia } from '../../entidades/colonia.js';
import { normalizarVersionReglas } from '../../entidades/regla.js';
import { crearFolio, normalizarReporte } from '../../entidades/reporte.js';
import { normalizarTermino } from '../../entidades/termino.js';
import { normalizarUsuario } from '../../entidades/usuario.js';
import { normalizarVia } from '../../entidades/via.js';
import { ACTOR_IA } from '../../reglas/transiciones.js';
import { AREAS } from './datos/areas.js';
import { CATEGORIAS_CATALOGO } from './datos/categorias.js';
import { COLONIAS } from './datos/colonias.js';
import { JERGA } from './datos/jerga.js';
import { VERSION_INICIAL_REGLAS } from './datos/reglas.js';
import { REPORTES_EJEMPLO } from './datos/reportes.js';
import { CONTRASENA_PRUEBA, USUARIOS } from './datos/usuarios.js';
import { VIAS } from './datos/vias.js';
import { aplicarCorreccion, clasificarYEncaminar, crearGeneradorIds, moverEstado } from './flujo.js';

const HORA_MS = 60 * 60 * 1000;
const MINUTO_MS = 60 * 1000;

/** Siguiente folio del año: REP-2026-0021. */
export function siguienteFolio(db, fecha) {
  const anio = new Date(fecha).getFullYear();
  const prefijo = `REP-${anio}-`;
  const mayor = db.reportes
    .filter((r) => r.folio.startsWith(prefijo))
    .reduce((maximo, r) => Math.max(maximo, Number(r.folio.slice(prefijo.length))), 0);
  return crearFolio(anio, mayor + 1);
}

/** Actor "persona" a partir de un usuario. */
export const actorDe = (usuario) => ({
  tipo: 'persona',
  id: usuario.id,
  nombre: usuario.nombre,
  rol: usuario.rol,
  areaId: usuario.areaId,
});

/**
 * Responsable de un área para los datos de ejemplo. Solo Agua Potable tiene usuario de prueba;
 * en las demás áreas el cambio lo firma "Responsable de <área>".
 */
function responsableDe(db, areaId) {
  const usuario = db.usuarios.find((u) => u.rol === 'responsableArea' && u.areaId === areaId);
  if (usuario) return actorDe(usuario);
  const area = db.areas.find((a) => a.id === areaId);
  return { tipo: 'persona', id: `sim-${areaId}`, nombre: `Responsable de ${area?.nombre ?? 'área'}`, rol: 'responsableArea', areaId };
}

function reproducirEjemplo(db, ejemplo, ahora) {
  const llegada = ahora - ejemplo.horasAtras * HORA_MS;
  const fecha = (horasDespues) => new Date(llegada + horasDespues * HORA_MS).toISOString();
  const supervisor = actorDe(db.usuarios.find((u) => u.rol === 'supervisor'));
  const capturista = actorDe(db.usuarios.find((u) => u.rol === 'capturista'));

  const reporte = normalizarReporte({
    id: db.crearId(),
    folio: siguienteFolio(db, llegada),
    canal: ejemplo.canal,
    fechaReporte: new Date(llegada).toISOString(),
    descripcion: ejemplo.descripcion,
    coloniaId: ejemplo.coloniaId,
    viaId: ejemplo.viaId,
    referencia: ejemplo.referencia ?? null,
    contacto: ejemplo.contacto ?? {},
    estado: 'recibido',
  });
  db.reportes.push(reporte);
  if (ejemplo.estado === 'recibido') return reporte;

  clasificarYEncaminar(db, reporte, fecha(1 / 60));

  if (ejemplo.correccion) {
    const { tras, cambios, motivo } = ejemplo.correccion;
    aplicarCorreccion(db, reporte, cambios, motivo, capturista, fecha(tras));
  }

  const orden = ['clasificado', 'pendienteValidacion', 'turnado', 'enAtencion', 'atendido', 'cerrado'];
  const llegar = (estado) => orden.indexOf(ejemplo.estado) >= orden.indexOf(estado);

  if (reporte.estado === 'pendienteValidacion' && llegar('turnado')) {
    moverEstado(db, reporte, 'turnado', supervisor, fecha(ejemplo.validadoTras ?? 1));
  }
  if (reporte.estado === 'clasificado' && llegar('turnado')) {
    moverEstado(db, reporte, 'turnado', capturista, fecha(ejemplo.validadoTras ?? 1));
  }
  if (llegar('enAtencion')) {
    moverEstado(db, reporte, 'enAtencion', responsableDe(db, reporte.areaId), fecha(ejemplo.atencionTras ?? 3));
  }
  if (llegar('atendido')) {
    moverEstado(db, reporte, 'atendido', responsableDe(db, reporte.areaId), fecha(ejemplo.atendidoTras ?? 24), {
      motivo: 'Trabajo terminado por la cuadrilla',
    });
  }
  if (llegar('cerrado')) {
    moverEstado(db, reporte, 'cerrado', supervisor, fecha(ejemplo.cerradoTras ?? 30), {
      motivo: 'Se confirmó con el área que quedó resuelto',
    });
  }
  if (reporte.estado !== ejemplo.estado) {
    throw new Error(`El reporte de ejemplo ${reporte.folio} quedó en "${reporte.estado}" y no en "${ejemplo.estado}"`);
  }
  return reporte;
}

/**
 * Crea la base de datos simulada.
 * @param {{ ahora?: () => Date }} opciones
 */
export function crearBaseDatos({ ahora = () => new Date() } = {}) {
  const momento = ahora().getTime();
  const db = {
    crearId: crearGeneradorIds(momento),
    ahora,
    emitir: () => {},
    colonias: COLONIAS.map(normalizarColonia),
    vias: VIAS.map(normalizarVia),
    areas: AREAS.map(normalizarArea),
    categorias: CATEGORIAS_CATALOGO.map(normalizarCategoria),
    jerga: JERGA.map(normalizarTermino),
    usuarios: USUARIOS.map(normalizarUsuario),
    /** Contraseñas: solo en memoria, nunca salen de los datos simulados. */
    contrasenas: new Map(USUARIOS.map((u) => [u.id, CONTRASENA_PRUEBA])),
    versionesReglas: [
      normalizarVersionReglas({ ...VERSION_INICIAL_REGLAS, fecha: new Date(momento - 60 * 24 * HORA_MS).toISOString() }),
    ],
    reportes: [],
    eventos: [],
    notificaciones: [],
    /** idLocal de la cola sin conexión -> id del reporte creado (evita duplicados). */
    idLocalesProcesados: new Map(),
  };

  for (const ejemplo of REPORTES_EJEMPLO) reproducirEjemplo(db, ejemplo, momento);

  // Los avisos de más de un día ya se leyeron.
  for (const notificacion of db.notificaciones) {
    notificacion.leida = momento - new Date(notificacion.fecha).getTime() > 24 * HORA_MS;
  }
  return db;
}

export { ACTOR_IA, HORA_MS, MINUTO_MS };
