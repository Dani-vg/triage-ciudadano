// Repositorio de bitácora simulado (solo lectura).
import { paginar } from '../entorno.js';

const CONSULTA = ['administrador', 'supervisor', 'auditor'];

export function crearRepositorioBitacora({ db, peticion, copiar }) {
  return {
    async listar(filtros = {}, pagina = 1) {
      await peticion({ roles: CONSULTA });
      const desde = filtros.fechaDesde ? new Date(filtros.fechaDesde).getTime() : null;
      const hasta = filtros.fechaHasta ? new Date(filtros.fechaHasta).getTime() : null;
      const folios = new Map(db.reportes.map((r) => [r.id, r.folio]));
      const lista = db.eventos
        .filter((e) => !filtros.tipo || e.tipo === filtros.tipo)
        .filter((e) => !filtros.reporteId || e.reporteId === filtros.reporteId)
        .filter((e) => desde === null || new Date(e.fecha).getTime() >= desde)
        .filter((e) => hasta === null || new Date(e.fecha).getTime() <= hasta)
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
        .map((e) => ({ ...e, folio: folios.get(e.reporteId) ?? '' }));
      return copiar(paginar(lista, pagina, filtros.porPagina));
    },
  };
}
