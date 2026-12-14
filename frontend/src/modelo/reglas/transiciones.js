// Estados del reporte y cambios permitidos.
// Las pantallas usan estas funciones para saber qué cambios se pueden hacer y, si no, por qué.
// Los repositorios las usan para impedir cualquier cambio no permitido.
import { NOMBRE_ESTADO } from '../entidades/constantes.js';

/** La IA (simulada hoy, el backend en el futuro) también es un actor. */
export const ACTOR_IA = Object.freeze({ tipo: 'ia', id: 'ia', nombre: 'Sistema (IA)' });

const esIA = (actor) => actor?.tipo === 'ia';
const tieneRol = (actor, roles) => !esIA(actor) && roles.includes(actor?.rol);
const esDeSuArea = (actor, reporte) =>
  actor?.rol === 'responsableArea' && Boolean(actor.areaId) && actor.areaId === reporte.areaId;

const SUPERVISION = ['supervisor', 'administrador'];
const TURNO_MANUAL = ['capturista', 'supervisor', 'administrador'];

/**
 * Tabla de transiciones permitidas.
 * `puede(actor, reporte)` devuelve `null` si se permite o la razón (en español sencillo) si no.
 */
export const TRANSICIONES = [
  {
    de: 'recibido',
    a: 'clasificado',
    quien: 'La IA',
    condicion: 'Siempre',
    puede: (actor) => (esIA(actor) ? null : 'La clasificación la hace el sistema automáticamente'),
  },
  {
    de: 'clasificado',
    a: 'turnado',
    quien: 'La IA',
    condicion: 'Prioridad no alta y sin "requiere revisión humana"',
    puede: (actor, reporte) => {
      if (!esIA(actor)) return 'no-aplica';
      if (reporte.prioridad === 'alta') return 'Los reportes de prioridad alta necesitan que una persona los confirme';
      if (reporte.requiereRevisionHumana) return 'Este reporte necesita que una persona lo revise antes de turnarlo';
      return null;
    },
  },
  {
    de: 'clasificado',
    a: 'pendienteValidacion',
    quien: 'La IA',
    condicion: 'Prioridad alta',
    puede: (actor, reporte) => {
      if (!esIA(actor)) return 'Los reportes pasan a validación automáticamente cuando su prioridad es alta';
      return reporte.prioridad === 'alta' ? null : 'Solo los reportes de prioridad alta pasan a validación';
    },
  },
  {
    de: 'clasificado',
    a: 'turnado',
    quien: 'Capturista, supervisor o administrador',
    condicion: 'Casos que requieren revisión humana y no son de prioridad alta',
    puede: (actor, reporte) => {
      if (esIA(actor)) return 'no-aplica';
      if (!tieneRol(actor, TURNO_MANUAL)) return 'Solo el capturista, el supervisor o el administrador pueden turnar este reporte';
      if (reporte.prioridad === 'alta') return 'Los reportes de prioridad alta necesitan la confirmación del supervisor o del administrador';
      if (!reporte.requiereRevisionHumana) return 'Este reporte lo turna el sistema automáticamente';
      if (!reporte.areaId) return 'Primero elige el área que debe atenderlo';
      return null;
    },
  },
  {
    de: 'pendienteValidacion',
    a: 'turnado',
    quien: 'Supervisor o administrador',
    condicion: 'Siempre lo confirma una persona',
    puede: (actor, reporte) => {
      if (!tieneRol(actor, SUPERVISION)) return 'Solo el supervisor o el administrador pueden confirmar los reportes de prioridad alta';
      if (!reporte.areaId) return 'Primero elige el área que debe atenderlo';
      return null;
    },
  },
  {
    de: 'turnado',
    a: 'enAtencion',
    quien: 'Responsable del área',
    condicion: 'Solo de su área',
    puede: (actor, reporte) =>
      esDeSuArea(actor, reporte) ? null : 'Solo el responsable del área asignada puede empezar a atenderlo',
  },
  {
    de: 'enAtencion',
    a: 'atendido',
    quien: 'Responsable del área',
    condicion: 'Solo de su área',
    puede: (actor, reporte) =>
      esDeSuArea(actor, reporte) ? null : 'Solo el responsable del área asignada puede marcarlo como atendido',
  },
  {
    de: 'atendido',
    a: 'cerrado',
    quien: 'Supervisor o administrador',
    condicion: 'Siempre',
    puede: (actor) => (tieneRol(actor, SUPERVISION) ? null : 'Solo el supervisor o el administrador pueden cerrar un reporte'),
  },
];

/**
 * ¿Puede `actor` pasar `reporte` al estado `destino`?
 * @returns {{ permitido: boolean, razon: string | null, transicion?: object }}
 */
export function evaluarTransicion(reporte, destino, actor) {
  if (!reporte) return { permitido: false, razon: 'No encontramos el reporte' };
  if (reporte.estado === destino) return { permitido: false, razon: 'El reporte ya está en ese estado' };
  if (reporte.estado === 'cerrado') return { permitido: false, razon: 'El reporte está cerrado y ya no se puede cambiar' };

  const candidatas = TRANSICIONES.filter((t) => t.de === reporte.estado && t.a === destino);
  if (candidatas.length === 0) {
    return {
      permitido: false,
      razon: `Un reporte "${NOMBRE_ESTADO[reporte.estado]}" no puede pasar a "${NOMBRE_ESTADO[destino] ?? destino}"`,
    };
  }
  let razon = null;
  for (const transicion of candidatas) {
    const resultado = transicion.puede(actor, reporte);
    if (resultado === null) return { permitido: true, razon: null, transicion };
    if (resultado !== 'no-aplica' && razon === null) razon = resultado;
  }
  return { permitido: false, razon: razon ?? 'Este cambio no está permitido' };
}

/** Estados a los que `actor` puede mover el reporte ahora mismo. */
export function estadosPermitidos(reporte, actor) {
  const destinos = [...new Set(TRANSICIONES.filter((t) => t.de === reporte?.estado).map((t) => t.a))];
  return destinos.filter((destino) => evaluarTransicion(reporte, destino, actor).permitido);
}

/** Roles que pueden corregir categoría, prioridad o área. */
export const ROLES_CORRECCION = ['capturista', 'supervisor', 'administrador'];

/**
 * ¿Puede `actor` corregir o reasignar el reporte?
 * Se puede en cualquier momento mientras el reporte no esté cerrado, siempre con un motivo.
 */
export function evaluarCorreccion(reporte, actor) {
  if (!reporte) return { permitido: false, razon: 'No encontramos el reporte' };
  if (reporte.estado === 'cerrado') return { permitido: false, razon: 'El reporte está cerrado y ya no se puede cambiar' };
  if (!tieneRol(actor, ROLES_CORRECCION)) {
    return { permitido: false, razon: 'Solo el capturista, el supervisor o el administrador pueden corregir un reporte' };
  }
  return { permitido: true, razon: null };
}

/** El responsable del área puede pedir que su reporte pase a otra área. */
export function evaluarSolicitudReasignacion(reporte, actor) {
  if (!reporte) return { permitido: false, razon: 'No encontramos el reporte' };
  if (reporte.estado === 'cerrado') return { permitido: false, razon: 'El reporte está cerrado y ya no se puede cambiar' };
  if (!esDeSuArea(actor, reporte)) return { permitido: false, razon: 'Solo el responsable del área asignada puede pedir el cambio' };
  return { permitido: true, razon: null };
}

/**
 * Qué pasa con el estado cuando una persona corrige la prioridad:
 * si un reporte todavía no turnado queda en prioridad alta, espera la validación de una persona.
 */
export function estadoTrasCorreccion(reporte, prioridadNueva) {
  if (reporte.estado === 'clasificado' && prioridadNueva === 'alta') return 'pendienteValidacion';
  return reporte.estado;
}
