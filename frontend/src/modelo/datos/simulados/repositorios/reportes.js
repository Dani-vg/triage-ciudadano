// Repositorio de reportes simulado. Valida y aplica permisos como lo haría un servidor.
import { PRIORIDADES } from '../../../entidades/constantes.js';
import { normalizarReporte } from '../../../entidades/reporte.js';
import { ErrorNegocio, ErrorNoEncontrado, ErrorPermiso, ErrorValidacion } from '../../../errores/index.js';
import { textoComparable } from '../../../reglas/normalizacion.js';
import {
  exigirNuevoReporteValido,
  validarCorreccion,
  validarMotivo,
  validarReasignacion,
} from '../../../reglas/reporte.js';
import { evaluarCorreccion, evaluarSolicitudReasignacion } from '../../../reglas/transiciones.js';
import { crearIdLocal } from '../../almacenamiento/colaPendientes.js';
import { actorDe, siguienteFolio } from '../baseDatos.js';
import { paginar } from '../entorno.js';
import {
  aplicarCorreccion,
  aplicarReasignacion,
  clasificarYEncaminar,
  moverEstado,
  registrarEvento,
} from '../flujo.js';

const LECTURA = ['administrador', 'supervisor', 'capturista', 'responsableArea', 'auditor'];
const CAPTURA = ['administrador', 'capturista'];
const CAMPOS_ORDEN = ['fechaReporte', 'folio', 'categoria', 'coloniaId', 'prioridad', 'estado'];

/** Tiempo que tarda la IA simulada en clasificar un reporte nuevo. */
export const ESPERA_CLASIFICACION_MS = 2500;

export function crearRepositorioReportes(contexto, { cola, esperaClasificacion = ESPERA_CLASIFICACION_MS } = {}) {
  const { db, peticion, copiar, ahoraIso, conexion } = contexto;

  const catalogos = () => ({ catalogos: { colonias: db.colonias, vias: db.vias, areas: db.areas, categorias: db.categorias } });

  /** El responsable de área solo puede ver los reportes de su área. */
  const visiblePara = (usuario) => (reporte) =>
    usuario.rol !== 'responsableArea' || reporte.areaId === usuario.areaId;

  function buscarReporte(id, usuario) {
    const reporte = db.reportes.find((r) => r.id === id || r.folio === id);
    if (!reporte) throw new ErrorNoEncontrado('No encontramos ese reporte');
    if (usuario && !visiblePara(usuario)(reporte)) throw new ErrorPermiso('Este reporte no es de tu área');
    return reporte;
  }

  const coloniaDe = (reporte) => db.colonias.find((c) => c.id === reporte.coloniaId)?.nombre ?? '';
  const coincide = (reporte, texto) =>
    textoComparable(`${reporte.folio} ${coloniaDe(reporte)} ${reporte.descripcion}`).includes(texto);

  function ordenar(lista, campo = 'fechaReporte', direccion = 'desc') {
    const clave = CAMPOS_ORDEN.includes(campo) ? campo : 'fechaReporte';
    const valor = (r) => {
      if (clave === 'prioridad') return PRIORIDADES.indexOf(r.prioridad ?? '') === -1 ? 9 : PRIORIDADES.indexOf(r.prioridad);
      if (clave === 'coloniaId') return coloniaDe(r);
      return r[clave] ?? '';
    };
    const signo = direccion === 'asc' ? 1 : -1;
    return [...lista].sort((a, b) => {
      const x = valor(a);
      const y = valor(b);
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * signo;
    });
  }

  /** Crea el reporte en la "base de datos" y, poco después, la IA simulada lo clasifica. */
  function guardarNuevo(datos, idLocal) {
    if (idLocal && db.idLocalesProcesados.has(idLocal)) {
      return db.reportes.find((r) => r.id === db.idLocalesProcesados.get(idLocal));
    }
    const ahora = ahoraIso();
    const foto =
      datos.foto && typeof URL !== 'undefined' && URL.createObjectURL && typeof Blob !== 'undefined' && datos.foto instanceof Blob
        ? { nombre: datos.foto.name, tipo: datos.foto.type, tamano: datos.foto.size, url: URL.createObjectURL(datos.foto) }
        : datos.foto;
    const reporte = normalizarReporte({
      ...datos,
      foto,
      id: db.crearId(),
      folio: siguienteFolio(db, datos.fechaReporte ?? ahora),
      estado: 'recibido',
      contacto: { nombre: datos.contactoNombre, telefono: datos.contactoTelefono },
    });
    db.reportes.push(reporte);
    if (idLocal) db.idLocalesProcesados.set(idLocal, reporte.id);
    db.emitir('reporteNuevo', reporte);

    const clasificarAhora = () => {
      if (reporte.estado !== 'recibido') return;
      clasificarYEncaminar(db, reporte, ahoraIso());
      db.emitir('reporteCambio', reporte);
    };
    if (esperaClasificacion > 0) setTimeout(clasificarAhora, esperaClasificacion);
    else clasificarAhora();
    return reporte;
  }

  const repositorio = {
    async listar(filtros = {}, pagina = 1) {
      const usuario = await peticion({ roles: LECTURA });
      const texto = textoComparable(filtros.texto ?? '').trim();
      const desde = filtros.fechaDesde ? new Date(filtros.fechaDesde).getTime() : null;
      const hasta = filtros.fechaHasta ? new Date(filtros.fechaHasta).getTime() : null;
      const lista = db.reportes
        .filter(visiblePara(usuario))
        .filter((r) => !filtros.coloniaId || r.coloniaId === filtros.coloniaId)
        .filter((r) => !filtros.prioridad || r.prioridad === filtros.prioridad)
        .filter((r) => !filtros.estado || r.estado === filtros.estado)
        .filter((r) => !filtros.areaId || r.areaId === filtros.areaId)
        .filter((r) => desde === null || new Date(r.fechaReporte).getTime() >= desde)
        .filter((r) => hasta === null || new Date(r.fechaReporte).getTime() <= hasta)
        .filter((r) => !texto || coincide(r, texto));
      const ordenada = ordenar(lista, filtros.orden, filtros.direccion);
      return copiar(paginar(ordenada, pagina, filtros.porPagina));
    },

    async buscar(texto, limite = 5) {
      const usuario = await peticion({ roles: LECTURA });
      const buscado = textoComparable(texto ?? '').trim();
      if (!buscado) return [];
      return copiar(
        ordenar(db.reportes.filter(visiblePara(usuario)).filter((r) => coincide(r, buscado))).slice(0, limite),
      );
    },

    async obtener(id) {
      const usuario = await peticion({ roles: LECTURA });
      return copiar(buscarReporte(id, usuario));
    },

    async crear(datos) {
      // Sin conexión: se valida, se guarda en la cola local y se envía al volver internet.
      if (!conexion.enLinea()) {
        const limpios = exigirNuevoReporteValido(datos);
        const idLocal = crearIdLocal();
        await cola.guardar({ idLocal, fechaCaptura: ahoraIso(), datos: limpios });
        return { pendiente: true, idLocal };
      }
      await peticion({ roles: CAPTURA });
      const limpios = exigirNuevoReporteValido(datos, catalogos());
      return { reporte: copiar(guardarNuevo(limpios)) };
    },

    async corregir(id, cambios, motivo) {
      const usuario = await peticion();
      const reporte = buscarReporte(id, usuario);
      const permiso = evaluarCorreccion(reporte, actorDe(usuario));
      if (!permiso.permitido) throw new ErrorPermiso(permiso.razon);
      const resultado = validarCorreccion(cambios, motivo, catalogos());
      if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
      const { motivo: motivoLimpio, ...limpios } = resultado.datos;
      aplicarCorreccion(db, reporte, limpios, motivoLimpio, actorDe(usuario), ahoraIso());
      db.emitir('reporteCambio', reporte);
      return copiar(reporte);
    },

    async cambiarEstado(id, estado, nota) {
      const usuario = await peticion();
      const reporte = buscarReporte(id, usuario);
      moverEstado(db, reporte, estado, actorDe(usuario), ahoraIso(), { motivo: nota || null });
      db.emitir('reporteCambio', reporte);
      return copiar(reporte);
    },

    async turnar(id) {
      const usuario = await peticion();
      const reporte = buscarReporte(id, usuario);
      if (reporte.estado === 'pendienteValidacion') {
        throw new ErrorNegocio('Los reportes de prioridad alta se confirman en Validaciones');
      }
      moverEstado(db, reporte, 'turnado', actorDe(usuario), ahoraIso());
      db.emitir('reporteCambio', reporte);
      return copiar(reporte);
    },

    async validar(id) {
      const usuario = await peticion();
      const reporte = buscarReporte(id, usuario);
      if (reporte.estado !== 'pendienteValidacion') {
        throw new ErrorNegocio('Este reporte no está esperando validación');
      }
      moverEstado(db, reporte, 'turnado', actorDe(usuario), ahoraIso());
      db.emitir('reporteCambio', reporte);
      return copiar(reporte);
    },

    async reasignar(id, areaId, motivo) {
      const usuario = await peticion();
      const reporte = buscarReporte(id, usuario);
      const permiso = evaluarCorreccion(reporte, actorDe(usuario));
      if (!permiso.permitido) throw new ErrorPermiso(permiso.razon);
      const resultado = validarReasignacion(areaId, motivo, catalogos());
      if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
      if (resultado.datos.areaId === reporte.areaId) {
        throw new ErrorValidacion([{ campo: 'areaId', mensaje: 'El reporte ya está en esa área' }]);
      }
      aplicarReasignacion(db, reporte, resultado.datos.areaId, resultado.datos.motivo, actorDe(usuario), ahoraIso());
      db.emitir('reporteCambio', reporte);
      return copiar(reporte);
    },

    async solicitarReasignacion(id, motivo) {
      const usuario = await peticion();
      const reporte = buscarReporte(id, usuario);
      const permiso = evaluarSolicitudReasignacion(reporte, actorDe(usuario));
      if (!permiso.permitido) throw new ErrorPermiso(permiso.razon);
      const resultado = validarMotivo(motivo);
      if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
      const evento = registrarEvento(db, {
        reporteId: reporte.id,
        tipo: 'reasignacion',
        autor: actorDe(usuario),
        fecha: ahoraIso(),
        motivo: `Pide cambiar de área: ${resultado.datos.motivo}`,
        campo: 'areaId',
        valorAnterior: reporte.areaId,
        valorNuevo: null,
      });
      db.emitir('reporteCambio', reporte);
      return copiar(evento);
    },

    async historial(id) {
      const usuario = await peticion({ roles: LECTURA });
      const reporte = buscarReporte(id, usuario);
      return copiar(
        db.eventos
          .filter((e) => e.reporteId === reporte.id)
          .sort((a, b) => a.fecha.localeCompare(b.fecha)),
      );
    },
  };

  /** Lo usa el repositorio de pendientes al sincronizar: vuelve a validar y evita duplicados. */
  repositorio.__crearDesdeCola = async ({ idLocal, datos }) => {
    await peticion({ roles: CAPTURA });
    const limpios = exigirNuevoReporteValido(datos, catalogos());
    return guardarNuevo(limpios, idLocal);
  };

  /** Lo usa el tiempo real imitado: un reporte que llega por WhatsApp, Messenger o llamada. */
  repositorio.__recibirDeCanal = (datos) => guardarNuevo({ ...datos, fechaReporte: ahoraIso() });

  return repositorio;
}

