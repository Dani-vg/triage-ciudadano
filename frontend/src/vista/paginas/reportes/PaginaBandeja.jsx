// Bandeja: tablero Kanban con una columna por estado.
// Qué se puede mover y por qué no lo dice el dominio (evaluarTransicion); el repositorio lo vuelve a revisar.
// El responsable de área solo recibe los reportes de su área (lo filtra el repositorio).
// Los reportes nuevos y los cambios llegan sin recargar (suscribirseCambios).
import { useCallback, useEffect, useState } from 'react';
import { esErrorNegocio } from '../../../modelo/errores/index.js';
import { evaluarTransicion } from '../../../modelo/reglas/transiciones.js';
import { ErrorCarga, TableroKanban, TarjetaReporte, useAvisos, VentanaConfirmacion } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { mensajeDeError } from '../inicio/useConsulta.js';
import { mover, textoAccion, textoHecho } from './comunes/movimientos.js';
import PanelReporte from './comunes/PanelReporte.jsx';
import { useReporteAbierto } from './comunes/useReporteAbierto.js';
import { useCatalogos } from './comunes/useCatalogos.js';

const POR_PAGINA = 100;

/** Todos los reportes que el rol puede ver (el repositorio entrega como máximo 100 por página). */
async function cargarTodos(casos) {
  const primera = await casos.listarReportes({ porPagina: POR_PAGINA, orden: 'fechaReporte', direccion: 'desc' }, 1);
  const paginas = Math.ceil(primera.total / POR_PAGINA);
  const resto = await Promise.all(
    Array.from({ length: paginas - 1 }, (_, i) => casos.listarReportes({ porPagina: POR_PAGINA, orden: 'fechaReporte', direccion: 'desc' }, i + 2)),
  );
  return [primera, ...resto].flatMap((p) => p.elementos);
}

export default function PaginaBandeja() {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const catalogos = useCatalogos();
  const { usuario } = useSesion();
  const [reportes, setReportes] = useState([]);
  const [estado, setEstado] = useState({ cargando: true, error: null });
  const [intento, setIntento] = useState(0);
  const [nuevos, setNuevos] = useState(() => new Set());
  const [abierto, abrirReporte, cerrarReporte] = useReporteAbierto();
  const [aTurnar, setATurnar] = useState(null);
  const [moviendo, setMoviendo] = useState(false);
  const actor = usuario && { tipo: 'persona', ...usuario };

  useEffect(() => {
    let vigente = true;
    setEstado({ cargando: true, error: null });
    cargarTodos(casos).then(
      (lista) => {
        if (!vigente) return;
        setReportes(lista);
        setEstado({ cargando: false, error: null });
      },
      (error) => vigente && setEstado({ cargando: false, error: mensajeDeError(error) }),
    );
    return () => {
      vigente = false;
    };
  }, [casos, intento]);

  const ponerReporte = useCallback((reporte, esNuevo = false) => {
    setReportes((lista) => (lista.some((r) => r.id === reporte.id) ? lista.map((r) => (r.id === reporte.id ? reporte : r)) : [reporte, ...lista]));
    if (esNuevo) setNuevos((s) => new Set(s).add(reporte.id));
  }, []);

  useEffect(
    () =>
      casos.suscribirseCambios(({ tipo, datos }) => {
        if (tipo === 'reporteNuevo') ponerReporte(datos, true);
        if (tipo === 'reporteCambio' || tipo === 'validacionNueva') ponerReporte(datos);
      }),
    [casos, ponerReporte],
  );

  async function moverA(reporte, destino) {
    setMoviendo(true);
    try {
      const nuevo = await mover(casos, reporte, destino);
      ponerReporte(nuevo);
      avisos.exito(textoHecho(reporte, destino, catalogos.nombreArea(nuevo.areaId)));
      setATurnar(null);
    } catch (error) {
      avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos mover el reporte. Intenta de nuevo.', 'No se movió');
    } finally {
      setMoviendo(false);
    }
  }

  return (
    <div className={`flex flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Bandeja</h1>
        {usuario?.rol === 'responsableArea' && <p className="mt-1 text-texto-suave">{catalogos.nombreArea(usuario.areaId)}</p>}
      </header>

      {estado.error ? (
        <div className="rounded-tarjeta border border-borde bg-superficie shadow-suave">
          <ErrorCarga mensaje={estado.error} alReintentar={() => setIntento((n) => n + 1)} />
        </div>
      ) : (
        <TableroKanban
          elementos={reportes}
          cargando={estado.cargando || catalogos.cargando}
          textoColumnaVacia="Sin reportes"
          puedeMover={(r, destino) => evaluarTransicion(r, destino, actor)}
          alMover={(r, destino) => (destino === 'turnado' ? setATurnar(r) : moverA(r, destino))}
          alRechazar={(razon) => avisos.advertencia(razon, 'No se puede mover')}
          renderTarjeta={(r) => (
            <TarjetaReporte
              reporte={r}
              nombreColonia={catalogos.nombreColonia(r.coloniaId)}
              nombreCategoria={catalogos.nombreCategoria(r.categoria)}
              alAbrir={() => abrirReporte(r.id)}
              nuevo={nuevos.has(r.id)}
              ocultarEstado
            />
          )}
        />
      )}

      <VentanaConfirmacion
        abierto={Boolean(aTurnar)}
        titulo={aTurnar?.estado === 'pendienteValidacion' ? '¿Confirmar y turnar?' : '¿Turnar este reporte?'}
        mensaje={aTurnar ? `¿Seguro que quieres turnar este reporte a ${catalogos.nombreArea(aTurnar.areaId)}?` : undefined}
        textoConfirmar={aTurnar ? textoAccion(aTurnar, 'turnado') : 'Turnar'}
        cargando={moviendo}
        alCancelar={() => setATurnar(null)}
        alConfirmar={() => moverA(aTurnar, 'turnado')}
      />
      <PanelReporte reporteId={abierto} alCerrar={() => cerrarReporte()} catalogos={catalogos} alCambiar={(r) => ponerReporte(r)} />
    </div>
  );
}
