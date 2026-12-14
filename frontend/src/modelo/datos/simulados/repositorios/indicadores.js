// Repositorio de indicadores simulado. Calcula lo que hoy calcularía el servidor.
// La equidad NO se pondera por volumen: mide cómo se atiende cada colonia, no cuánto reporta.
import {
  CATEGORIAS,
  DIAS_PERIODO,
  META_HORAS_TURNADO,
  META_PORCENTAJE_AUTOMATIZACION,
  NOMBRE_CATEGORIA,
  NOMBRE_PRIORIDAD,
  PERIODOS,
  PRIORIDADES,
} from '../../../entidades/constantes.js';
import { ErrorValidacion } from '../../../errores/index.js';

const INICIO = ['administrador', 'supervisor', 'capturista', 'auditor'];
const MAPA = ['administrador', 'supervisor', 'auditor'];
const HORA_MS = 60 * 60 * 1000;
const DIA_MS = 24 * HORA_MS;
const DESFASE_MEXICO_MS = 6 * HORA_MS; // UTC-6 todo el año
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** Medianoche de hoy en la hora de México, en milisegundos UTC. */
function inicioDeHoy(ahora) {
  const local = new Date(ahora - DESFASE_MEXICO_MS);
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) + DESFASE_MEXICO_MS;
}

function rango(periodo, ahora) {
  if (!PERIODOS.includes(periodo)) {
    throw new ErrorValidacion([{ campo: 'periodo', mensaje: 'Elige un periodo: hoy, 7 días o 30 días' }]);
  }
  const hoy = inicioDeHoy(ahora);
  return { desde: hoy - (DIAS_PERIODO[periodo] - 1) * DIA_MS, hasta: ahora, dias: DIAS_PERIODO[periodo], hoy };
}

const redondear = (valor, decimales = 1) =>
  valor === null || Number.isNaN(valor) ? null : Math.round(valor * 10 ** decimales) / 10 ** decimales;
const promedio = (lista) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : null);
const ms = (fecha) => new Date(fecha).getTime();

export function crearRepositorioIndicadores({ db, peticion }) {
  const ahora = () => db.ahora().getTime();
  const enRango = ({ desde, hasta }) => (r) => ms(r.fechaReporte) >= desde && ms(r.fechaReporte) <= hasta;
  const eventosDe = (reporteId) => db.eventos.filter((e) => e.reporteId === reporteId);

  /** Momento en que el reporte llegó a `estado` por primera vez. */
  const llegoA = (reporte, estado) =>
    eventosDe(reporte.id)
      .filter((e) => e.campo === 'estado' && e.valorNuevo === estado)
      .map((e) => ms(e.fecha))
      .sort((a, b) => a - b)[0] ?? null;

  const horasHasta = (reporte, estado) => {
    const momento = llegoA(reporte, estado);
    return momento === null ? null : (momento - ms(reporte.fechaReporte)) / HORA_MS;
  };

  return {
    async resumen(periodo = 'hoy') {
      await peticion({ roles: INICIO });
      const { hoy } = rango(periodo, ahora());
      const haceSieteDias = ahora() - 7 * DIA_MS;
      return {
        reportesHoy: db.reportes.filter((r) => ms(r.fechaReporte) >= hoy).length,
        porValidar: db.reportes.filter((r) => r.estado === 'pendienteValidacion').length,
        enAtencion: db.reportes.filter((r) => r.estado === 'enAtencion').length,
        atendidosSemana: db.reportes.filter((r) => (llegoA(r, 'atendido') ?? 0) >= haceSieteDias).length,
      };
    },

    async tiempoTurnado(periodo = '7d') {
      await peticion({ roles: INICIO });
      const horas = db.reportes
        .filter(enRango(rango(periodo, ahora())))
        .map((r) => horasHasta(r, 'turnado'))
        .filter((h) => h !== null);
      const promedioHoras = redondear(promedio(horas));
      return {
        promedioHoras,
        metaHoras: META_HORAS_TURNADO,
        cumpleMeta: promedioHoras !== null && promedioHoras < META_HORAS_TURNADO,
        totalTurnados: horas.length,
      };
    },

    /** Procesado automáticamente: la IA lo clasificó sin que nadie tuviera que corregirlo ni revisarlo. */
    async automatizacion(periodo = '7d') {
      await peticion({ roles: INICIO });
      const clasificados = db.reportes.filter(enRango(rango(periodo, ahora()))).filter((r) => r.estado !== 'recibido');
      const automaticos = clasificados.filter(
        (r) => !r.requiereRevisionHumana && !eventosDe(r.id).some((e) => e.tipo === 'correccion'),
      );
      const porcentaje = clasificados.length ? Math.round((automaticos.length / clasificados.length) * 100) : null;
      return {
        porcentaje,
        meta: META_PORCENTAJE_AUTOMATIZACION,
        cumpleMeta: porcentaje !== null && porcentaje >= META_PORCENTAJE_AUTOMATIZACION,
        total: clasificados.length,
      };
    },

    async porCategoria(periodo = '7d') {
      await peticion({ roles: INICIO });
      const lista = db.reportes.filter(enRango(rango(periodo, ahora())));
      const categorias = db.categorias.filter((c) => c.activa || lista.some((r) => r.categoria === c.id));
      return categorias.map((c) => ({
        categoria: c.id,
        nombre: c.nombre ?? NOMBRE_CATEGORIA[c.id],
        total: lista.filter((r) => r.categoria === c.id).length,
      }));
    },

    async porPrioridad(periodo = '7d') {
      await peticion({ roles: INICIO });
      const lista = db.reportes.filter(enRango(rango(periodo, ahora())));
      return PRIORIDADES.map((prioridad) => ({
        prioridad,
        nombre: NOMBRE_PRIORIDAD[prioridad],
        total: lista.filter((r) => r.prioridad === prioridad).length,
      }));
    },

    async tendencia(periodo = '7d') {
      await peticion({ roles: INICIO });
      const { hoy, dias } = rango(periodo, ahora());
      return Array.from({ length: dias }, (_, i) => {
        const inicio = hoy - (dias - 1 - i) * DIA_MS;
        const local = new Date(inicio - DESFASE_MEXICO_MS);
        const fecha = `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(2, '0')}-${String(local.getUTCDate()).padStart(2, '0')}`;
        return {
          fecha,
          etiqueta: `${local.getUTCDate()} ${MESES[local.getUTCMonth()]}`,
          total: db.reportes.filter((r) => ms(r.fechaReporte) >= inicio && ms(r.fechaReporte) < inicio + DIA_MS).length,
        };
      });
    },

    async equidad(periodo = '30d', categoria = null) {
      await peticion({ roles: MAPA });
      if (categoria && !CATEGORIAS.includes(categoria) && !db.categorias.some((c) => c.id === categoria)) {
        throw new ErrorValidacion([{ campo: 'categoria', mensaje: 'Elige una categoría de la lista' }]);
      }
      const lista = db.reportes
        .filter(enRango(rango(periodo, ahora())))
        .filter((r) => !categoria || r.categoria === categoria);
      const colonias = db.colonias.filter((c) => c.activa);
      const filas = colonias.map((colonia) => {
        const propios = lista.filter((r) => r.coloniaId === colonia.id);
        const atendidos = propios.filter((r) => ['atendido', 'cerrado'].includes(r.estado));
        const conteo = {};
        for (const r of propios) if (r.categoria) conteo[r.categoria] = (conteo[r.categoria] ?? 0) + 1;
        return {
          coloniaId: colonia.id,
          nombre: colonia.nombre,
          recibidos: propios.length,
          atendidos: atendidos.length,
          porcentajeAtendido: propios.length ? Math.round((atendidos.length / propios.length) * 100) : null,
          tiempoPromedioHoras: redondear(promedio(atendidos.map((r) => horasHasta(r, 'atendido')).filter((h) => h !== null))),
          categoriasFrecuentes: Object.entries(conteo)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([id, total]) => ({ categoria: id, total })),
        };
      });
      // Posible subreporte: muy pocos reportes comparada con las demás (menos de la mitad del promedio).
      // Solo se marca si hay datos suficientes para comparar.
      const media = promedio(filas.map((f) => f.recibidos)) ?? 0;
      return filas.map((f) => ({ ...f, pocosReportes: media >= 2 && f.recibidos < media / 2 }));
    },
  };
}
