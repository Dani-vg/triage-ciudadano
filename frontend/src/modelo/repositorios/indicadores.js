/**
 * Contrato del repositorio de indicadores. periodo: 'hoy' | '7d' | '30d'.
 *
 * resumen(periodo)          -> { reportesHoy, porValidar, enAtencion, atendidosSemana }
 * tiempoTurnado(periodo)    -> { promedioHoras, metaHoras: 4, cumpleMeta, totalTurnados }
 * automatizacion(periodo)   -> { porcentaje, meta: 90, cumpleMeta, total }
 * porCategoria(periodo)     -> [{ categoria, nombre, total }]
 * porPrioridad(periodo)     -> [{ prioridad, nombre, total }]
 * tendencia(periodo)        -> [{ fecha: 'AAAA-MM-DD', etiqueta: '12 dic', total }]   un punto por día
 * equidad(periodo, categoria) -> [{ coloniaId, nombre, recibidos, atendidos, porcentajeAtendido,
 *                                  tiempoPromedioHoras, pocosReportes, categoriasFrecuentes: [{ categoria, total }] }]
 *     No se pondera por volumen de reportes: mide cómo se atiende, no cuánto reporta cada colonia.
 *     `pocosReportes` marca colonias con muy pocos reportes comparadas con las demás (posible subreporte).
 */
export const CONTRATO_INDICADORES = [
  'resumen',
  'tiempoTurnado',
  'automatizacion',
  'porCategoria',
  'porPrioridad',
  'tendencia',
  'equidad',
];
