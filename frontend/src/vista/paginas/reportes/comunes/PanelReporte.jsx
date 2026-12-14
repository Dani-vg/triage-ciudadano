// Detalle de un reporte en panel lateral, sin salir de la lista.
// Orden: descripción, categoría y prioridad con la confianza de la IA, explicación de la prioridad,
// área asignada, línea de tiempo y, abajo, las acciones que el rol puede hacer.
import { useEffect, useRef, useState } from 'react';
import { ArrowRightLeft, Building2, MapPin, PenLine, Tags } from 'lucide-react';
import { estadosPermitidos, evaluarCorreccion } from '../../../../modelo/reglas/transiciones.js';
import { esErrorNegocio } from '../../../../modelo/errores/index.js';
import {
  BarraConfianza,
  Boton,
  CajaExplicacion,
  ErrorCarga,
  Esqueleto,
  InsigniaCanal,
  InsigniaEstado,
  InsigniaPrioridad,
  LineaTiempo,
  PanelLateral,
  useAvisos,
  VentanaConfirmacion,
} from '../../../componentes/index.js';
import { fechaLegible, tiempoRelativo } from '../../../componentes/utilidades/formato.js';
import { useSesion } from '../../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { useCasosUso } from '../../../../controlador/contexto/sesion/useCasosUso.js';
import { mover, textoAccion, textoHecho } from './movimientos.js';
import VentanaCambio from './VentanaCambio.jsx';

function Seccion({ titulo, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-texto-suave">{titulo}</h3>
      {children}
    </section>
  );
}

function Cargando() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando el reporte">
      <Esqueleto className="h-20 w-full" />
      <Esqueleto className="h-12 w-2/3" />
      <Esqueleto className="h-24 w-full" />
      <Esqueleto className="h-40 w-full" />
    </div>
  );
}

/**
 * @param {{ reporteId: string|null, alCerrar: () => void, catalogos, alCambiar?: (reporte) => void }} props
 * `alCambiar` avisa a la lista cuando el reporte cambió (corrección, área o estado).
 */
export default function PanelReporte({ reporteId, alCerrar, catalogos, alCambiar }) {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const { usuario } = useSesion();
  const [estado, setEstado] = useState({ reporte: null, eventos: [], cargando: false, error: null });
  const [intento, setIntento] = useState(0);
  const [modo, setModo] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [moviendo, setMoviendo] = useState(false);
  const ultimoId = useRef(reporteId);
  if (reporteId) ultimoId.current = reporteId;

  // Carga el reporte y su historial; se recarga si llega un cambio del mismo reporte.
  useEffect(() => {
    if (!reporteId) return undefined;
    let vigente = true;
    const cargar = (silencioso) => {
      if (!silencioso) setEstado((e) => ({ ...e, cargando: true, error: null }));
      Promise.all([casos.obtenerReporte(reporteId), casos.verHistorialReporte(reporteId)]).then(
        ([reporte, eventos]) => vigente && setEstado({ reporte, eventos, cargando: false, error: null }),
        (error) =>
          vigente &&
          setEstado((e) => ({ ...e, cargando: false, error: esErrorNegocio(error) ? error.message : 'No pudimos cargar el reporte.' })),
      );
    };
    cargar(false);
    const cancelar = casos.suscribirseCambios(({ tipo, datos }) => {
      if (['reporteCambio', 'validacionNueva'].includes(tipo) && datos?.id === reporteId) cargar(true);
    });
    return () => {
      vigente = false;
      cancelar?.();
    };
  }, [reporteId, intento, casos]);

  const reporte = estado.reporte?.id === ultimoId.current ? estado.reporte : null;
  const actor = usuario && { tipo: 'persona', ...usuario };
  const puedeCorregir = reporte && evaluarCorreccion(reporte, actor).permitido;
  const destinos = reporte ? estadosPermitidos(reporte, actor) : [];

  function actualizado(nuevo) {
    setModo(null);
    setEstado((e) => ({ ...e, reporte: nuevo }));
    casos.verHistorialReporte(nuevo.id).then((eventos) => setEstado((e) => ({ ...e, eventos })), () => {});
    alCambiar?.(nuevo);
  }

  async function moverA(destino) {
    setMoviendo(true);
    try {
      const nuevo = await mover(casos, reporte, destino);
      avisos.exito(textoHecho(reporte, destino, catalogos.nombreArea(nuevo.areaId)));
      setConfirmar(null);
      actualizado(nuevo);
    } catch (error) {
      avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos cambiar el estado. Intenta de nuevo.');
    } finally {
      setMoviendo(false);
    }
  }

  const acciones = reporte && (puedeCorregir || destinos.length > 0) && (
    <div className="flex flex-col gap-3">
      {destinos.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row">
          {destinos.map((d) => (
            <Boton key={d} anchoCompleto onClick={() => (d === 'turnado' ? setConfirmar(d) : moverA(d))} cargando={moviendo && confirmar === null}>
              {textoAccion(reporte, d)}
            </Boton>
          ))}
        </div>
      )}
      {puedeCorregir && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Boton variante="secundario" icono={Tags} onClick={() => setModo('categoria')}>
            Corregir categoría
          </Boton>
          <Boton variante="secundario" icono={PenLine} onClick={() => setModo('prioridad')}>
            Corregir prioridad
          </Boton>
          <Boton variante="secundario" icono={ArrowRightLeft} onClick={() => setModo('area')}>
            Cambiar de área
          </Boton>
        </div>
      )}
    </div>
  );

  return (
    <>
      <PanelLateral
        abierto={Boolean(reporteId)}
        alCerrar={alCerrar}
        titulo={reporte?.folio ?? 'Reporte'}
        subtitulo={
          reporte && (
            <span className="flex flex-wrap items-center gap-2">
              <InsigniaEstado estado={reporte.estado} />
              <InsigniaCanal canal={reporte.canal} />
              <span className="text-sm text-texto-suave" title={fechaLegible(reporte.fechaReporte)}>
                {tiempoRelativo(reporte.fechaReporte)}
              </span>
            </span>
          )
        }
        pie={acciones || undefined}
      >
        {estado.error ? (
          <ErrorCarga mensaje={estado.error} alReintentar={() => setIntento((n) => n + 1)} />
        ) : !reporte || estado.cargando ? (
          <Cargando />
        ) : (
          <div className="flex flex-col gap-7">
            <Seccion titulo="Lo que reportó la persona">
              <blockquote className="rounded-campo bg-sutil px-4 py-3 leading-relaxed">“{reporte.descripcion}”</blockquote>
              <p className="flex items-start gap-2 text-sm text-texto-suave">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  {catalogos.nombreColonia(reporte.coloniaId)}
                  {reporte.referencia ? ` · ${reporte.referencia}` : ''}
                </span>
              </p>
            </Seccion>

            <Seccion titulo="Categoría y prioridad">
              {reporte.estado === 'recibido' ? (
                <p className="text-texto-suave">El sistema lo está clasificando…</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{catalogos.nombreCategoria(reporte.categoria)}</span>
                    <InsigniaPrioridad prioridad={reporte.prioridad} />
                  </div>
                  <BarraConfianza
                    porcentaje={reporte.confianzaIA}
                    palabrasClave={reporte.palabrasClave}
                    requiereRevisionHumana={reporte.requiereRevisionHumana}
                  />
                </>
              )}
            </Seccion>

            {reporte.explicacionPrioridad && (
              <CajaExplicacion prioridad={reporte.prioridad} explicacion={reporte.explicacionPrioridad} versionReglas={reporte.versionReglas} />
            )}

            <Seccion titulo="Área asignada">
              <p className="flex items-center gap-2 font-medium">
                <Building2 className="size-5 text-texto-suave" aria-hidden="true" />
                {catalogos.nombreArea(reporte.areaId)}
              </p>
            </Seccion>

            <Seccion titulo="Línea de tiempo">
              <LineaTiempo eventos={estado.eventos} nombresAreas={catalogos.nombresAreas} />
            </Seccion>
          </div>
        )}
      </PanelLateral>

      <VentanaCambio modo={modo} reporte={reporte} catalogos={catalogos} alCerrar={() => setModo(null)} alListo={actualizado} />

      <VentanaConfirmacion
        abierto={Boolean(confirmar)}
        titulo={reporte?.estado === 'pendienteValidacion' ? '¿Confirmar y turnar?' : '¿Turnar este reporte?'}
        mensaje={reporte ? `¿Seguro que quieres turnar este reporte a ${catalogos.nombreArea(reporte.areaId)}?` : undefined}
        textoConfirmar={reporte ? textoAccion(reporte, 'turnado') : 'Turnar'}
        cargando={moviendo}
        alCancelar={() => setConfirmar(null)}
        alConfirmar={() => moverA('turnado')}
      />
    </>
  );
}
