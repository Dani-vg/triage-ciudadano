// Cambios de estado: qué caso de uso se usa y con qué palabras se ofrece cada uno.
// Las reglas (quién puede y por qué no) vienen del dominio: evaluarTransicion y estadosPermitidos.

/** Texto del botón para llevar un reporte a `destino`. */
export function textoAccion(reporte, destino) {
  if (destino === 'turnado') return reporte.estado === 'pendienteValidacion' ? 'Confirmar y turnar' : 'Turnar al área';
  if (destino === 'enAtencion') return 'Empezar a atender';
  if (destino === 'atendido') return 'Ya se atendió';
  if (destino === 'cerrado') return 'Cerrar reporte';
  return 'Cambiar estado';
}

/**
 * Mueve el reporte con el caso de uso que corresponde:
 * confirmar uno de prioridad alta = validarReporte; turnar uno revisado = turnarReporte; lo demás = cambiarEstadoReporte.
 */
export function mover(casos, reporte, destino, nota) {
  if (destino === 'turnado' && reporte.estado === 'pendienteValidacion') return casos.validarReporte(reporte.id);
  if (destino === 'turnado') return casos.turnarReporte(reporte.id);
  return casos.cambiarEstadoReporte(reporte.id, destino, nota);
}

/** Mensaje del aviso de éxito. */
export function textoHecho(reporte, destino, nombreArea) {
  if (destino === 'turnado') return `${reporte.folio} se turnó a ${nombreArea}`;
  if (destino === 'enAtencion') return `${reporte.folio} está en atención`;
  if (destino === 'atendido') return `${reporte.folio} quedó atendido`;
  if (destino === 'cerrado') return `${reporte.folio} se cerró`;
  return `${reporte.folio} cambió de estado`;
}
