// Flujo del reporte dentro de los datos simulados: hace lo que haría el servidor.
// Toda transición pasa por la tabla de transiciones del dominio, y cada cambio deja un evento.
import { normalizarEvento } from '../../entidades/evento.js';
import { normalizarNotificacion } from '../../entidades/notificacion.js';
import { ErrorNegocio } from '../../errores/index.js';
import { ACTOR_IA, evaluarTransicion } from '../../reglas/transiciones.js';
import { clasificar } from './clasificador.js';

/** Identificadores de texto con forma de ObjectId de MongoDB (24 caracteres hexadecimales). */
export function crearGeneradorIds(semilla = Date.now()) {
  let contador = 0;
  const inicio = Math.floor(semilla / 1000).toString(16).padStart(8, '0').slice(-8);
  return () => {
    contador += 1;
    return `${inicio}${contador.toString(16).padStart(16, '0')}`;
  };
}

export const autorDe = (actor) => ({ tipo: actor.tipo === 'ia' ? 'ia' : 'persona', id: actor.id, nombre: actor.nombre });

export function registrarEvento(db, datos) {
  const evento = normalizarEvento({ id: db.crearId(), ...datos, autor: autorDe(datos.autor) });
  db.eventos.push(evento);
  return evento;
}

export function versionVigente(db) {
  return db.versionesReglas.find((v) => v.vigente);
}

export function ubicacionTexto(db, reporte) {
  const colonia = db.colonias.find((c) => c.id === reporte.coloniaId)?.nombre;
  const via = db.vias.find((v) => v.id === reporte.viaId)?.nombre;
  return [via, colonia ? `col. ${colonia}` : null, reporte.referencia].filter(Boolean).join(', ');
}

function crearNotificacion(db, reporte, fecha) {
  const notificacion = normalizarNotificacion({
    id: db.crearId(),
    areaDestino: reporte.areaId,
    folio: reporte.folio,
    categoria: reporte.categoria,
    ubicacion: ubicacionTexto(db, reporte),
    descripcion: reporte.descripcion,
    prioridad: reporte.prioridad,
    fecha,
    canal: reporte.canal,
    leida: false,
  });
  db.notificaciones.push(notificacion);
  db.emitir('notificacionNueva', notificacion);
  return notificacion;
}

/**
 * Mueve el reporte a `destino` si la tabla lo permite; si no, lanza ErrorNegocio con la razón.
 * Registra el evento que corresponde (turno, validación o cambio de estado).
 */
export function moverEstado(db, reporte, destino, actor, fecha, { motivo = null } = {}) {
  const { permitido, razon } = evaluarTransicion(reporte, destino, actor);
  if (!permitido) throw new ErrorNegocio(razon, { razon });

  const anterior = reporte.estado;
  reporte.estado = destino;
  const base = { reporteId: reporte.id, autor: actor, fecha, campo: 'estado', valorAnterior: anterior, valorNuevo: destino };

  if (anterior === 'pendienteValidacion' && destino === 'turnado') {
    registrarEvento(db, { ...base, tipo: 'validacion', motivo: motivo ?? 'Una persona confirmó la prioridad alta' });
  } else if (destino === 'turnado') {
    const area = db.areas.find((a) => a.id === reporte.areaId)?.nombre ?? 'el área';
    registrarEvento(db, {
      ...base,
      tipo: 'turno',
      motivo: motivo ?? (actor.tipo === 'ia' ? `Turnado automáticamente a ${area}` : `Turnado a ${area} después de revisarlo`),
    });
  } else {
    registrarEvento(db, { ...base, tipo: 'cambioEstado', motivo });
  }

  if (destino === 'turnado') crearNotificacion(db, reporte, fecha);
  if (destino === 'pendienteValidacion') db.emitir('validacionNueva', reporte);
  return reporte;
}

/**
 * La IA simulada clasifica el reporte y lo encamina:
 * prioridad alta -> pendiente de validación; sin dudas -> turnado; con dudas -> se queda clasificado.
 */
export function clasificarYEncaminar(db, reporte, fecha) {
  const resultado = clasificar({
    descripcion: reporte.descripcion,
    via: db.vias.find((v) => v.id === reporte.viaId) ?? null,
    version: versionVigente(db),
    jerga: db.jerga,
    categorias: db.categorias,
  });
  Object.assign(reporte, resultado);
  const anterior = reporte.estado;
  reporte.estado = 'clasificado';
  registrarEvento(db, {
    reporteId: reporte.id,
    tipo: 'clasificacion',
    autor: ACTOR_IA,
    fecha,
    motivo: resultado.explicacionPrioridad,
    campo: 'estado',
    valorAnterior: anterior,
    valorNuevo: { estado: 'clasificado', categoria: resultado.categoria, prioridad: resultado.prioridad, confianzaIA: resultado.confianzaIA },
  });

  if (reporte.prioridad === 'alta') {
    moverEstado(db, reporte, 'pendienteValidacion', ACTOR_IA, fecha, {
      motivo: 'Prioridad alta: espera la confirmación de una persona',
    });
  } else if (!reporte.requiereRevisionHumana && reporte.areaId) {
    moverEstado(db, reporte, 'turnado', ACTOR_IA, fecha);
  }
  return reporte;
}

/**
 * Una persona corrige categoría, prioridad o área. Cada dato corregido deja su evento con el motivo.
 * Si un reporte todavía sin turnar queda en prioridad alta, pasa a esperar la validación de una persona.
 */
export function aplicarCorreccion(db, reporte, cambios, motivo, actor, fecha) {
  const nombres = { categoria: 'categoria', prioridad: 'prioridad', areaId: 'areaId' };
  for (const campo of Object.keys(nombres)) {
    if (cambios[campo] === undefined || cambios[campo] === reporte[campo]) continue;
    registrarEvento(db, {
      reporteId: reporte.id,
      tipo: 'correccion',
      autor: actor,
      fecha,
      motivo,
      campo,
      valorAnterior: reporte[campo],
      valorNuevo: cambios[campo],
    });
    reporte[campo] = cambios[campo];
  }
  if (cambios.prioridad !== undefined) {
    reporte.explicacionPrioridad = `Prioridad corregida por ${actor.nombre}: ${motivo}`;
  }
  if (reporte.estado === 'clasificado' && reporte.prioridad === 'alta') {
    reporte.estado = 'pendienteValidacion';
    registrarEvento(db, {
      reporteId: reporte.id,
      tipo: 'cambioEstado',
      autor: actor,
      fecha,
      motivo: 'Prioridad alta: espera la confirmación de una persona',
      campo: 'estado',
      valorAnterior: 'clasificado',
      valorNuevo: 'pendienteValidacion',
    });
    db.emitir('validacionNueva', reporte);
  }
  return reporte;
}

/** Pasa el reporte a otra área. Si ya estaba turnado, la nueva área recibe el aviso. */
export function aplicarReasignacion(db, reporte, areaId, motivo, actor, fecha) {
  registrarEvento(db, {
    reporteId: reporte.id,
    tipo: 'reasignacion',
    autor: actor,
    fecha,
    motivo,
    campo: 'areaId',
    valorAnterior: reporte.areaId,
    valorNuevo: areaId,
  });
  reporte.areaId = areaId;
  if (['turnado', 'enAtencion'].includes(reporte.estado)) crearNotificacion(db, reporte, fecha);
  return reporte;
}
