// Validaciones: reportes de prioridad alta que esperan a una persona.
// Ninguno se turna sin "Confirmar y turnar" (el dominio y el repositorio también lo impiden).
import { useEffect, useState } from 'react';
import { Building2, CircleCheck, Clock, MapPin, PenLine } from 'lucide-react';
import { esErrorNegocio } from '../../../modelo/errores/index.js';
import { Boton, ErrorCarga, EsqueletoTarjeta, EstadoVacio, InsigniaPrioridad, useAvisos, VentanaConfirmacion } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { tiempoRelativo } from '../../componentes/utilidades/formato.js';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../inicio/useConsulta.js';
import PanelReporte from './comunes/PanelReporte.jsx';
import { useReporteAbierto } from './comunes/useReporteAbierto.js';
import { useCatalogos } from './comunes/useCatalogos.js';

export default function PaginaValidaciones() {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const catalogos = useCatalogos();
  const [version, setVersion] = useState(0);
  const [aConfirmar, setAConfirmar] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [abierto, abrirReporte, cerrarReporte] = useReporteAbierto();

  const consulta = useConsulta(
    () => casos.listarReportes({ estado: 'pendienteValidacion', orden: 'fechaReporte', direccion: 'asc', porPagina: 100 }, 1),
    [version],
  );

  // Los nuevos pendientes aparecen solos.
  useEffect(
    () =>
      casos.suscribirseCambios(({ tipo }) => {
        if (['validacionNueva', 'reporteCambio', 'reporteNuevo'].includes(tipo)) setVersion((v) => v + 1);
      }),
    [casos],
  );

  async function confirmar() {
    setConfirmando(true);
    try {
      const nuevo = await casos.validarReporte(aConfirmar.id);
      avisos.exito(`${nuevo.folio} se turnó a ${catalogos.nombreArea(nuevo.areaId)}`, 'Confirmado');
      setAConfirmar(null);
      setVersion((v) => v + 1);
    } catch (error) {
      avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos confirmar el reporte. Intenta de nuevo.');
    } finally {
      setConfirmando(false);
    }
  }

  const lista = consulta.datos?.elementos ?? [];
  const cargandoPrimeraVez = (consulta.cargando && !consulta.datos) || catalogos.cargando;

  return (
    <div className={`mx-auto flex w-full max-w-3xl flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Validaciones</h1>
      </header>

      {consulta.error || catalogos.error ? (
        <div className="rounded-tarjeta border border-borde bg-superficie shadow-suave">
          <ErrorCarga mensaje={consulta.error ?? catalogos.error} alReintentar={consulta.error ? consulta.reintentar : catalogos.reintentar} />
        </div>
      ) : cargandoPrimeraVez ? (
        <div className="flex flex-col gap-4">
          <EsqueletoTarjeta />
          <EsqueletoTarjeta />
        </div>
      ) : lista.length === 0 ? (
        <div className="rounded-tarjeta border border-borde bg-superficie shadow-suave">
          <EstadoVacio titulo="No hay reportes pendientes. ¡Buen trabajo!" mensaje="Cuando un reporte de prioridad alta llegue, aparecerá aquí." />
        </div>
      ) : (
        <ul className="flex flex-col gap-4" aria-label="Reportes por validar">
          {lista.map((r) => (
            <li key={r.id} className={`flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave ${animar('fadeIn', { rapida: true })}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-primario-texto">{r.folio}</p>
                  <h2 className="text-lg font-semibold">{catalogos.nombreCategoria(r.categoria)}</h2>
                </div>
                <InsigniaPrioridad prioridad={r.prioridad} />
              </div>
              <p className="line-clamp-3 leading-relaxed">“{r.descripcion}”</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-texto-suave">
                <li className="flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden="true" />
                  {catalogos.nombreColonia(r.coloniaId)}
                </li>
                <li className="flex items-center gap-1.5">
                  <Building2 className="size-4" aria-hidden="true" />
                  Se turnará a {catalogos.nombreArea(r.areaId)}
                </li>
                <li className="flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden="true" />
                  {tiempoRelativo(r.fechaReporte)}
                </li>
              </ul>
              {r.explicacionPrioridad && <p className="rounded-campo bg-sutil px-4 py-3 text-sm text-texto-suave">{r.explicacionPrioridad}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                <Boton icono={CircleCheck} anchoCompleto onClick={() => setAConfirmar(r)}>
                  Confirmar y turnar
                </Boton>
                <Boton variante="secundario" icono={PenLine} anchoCompleto onClick={() => abrirReporte(r.id)}>
                  Corregir
                </Boton>
              </div>
            </li>
          ))}
        </ul>
      )}

      <VentanaConfirmacion
        abierto={Boolean(aConfirmar)}
        titulo="¿Confirmar y turnar?"
        mensaje={aConfirmar ? `¿Seguro que quieres turnar este reporte a ${catalogos.nombreArea(aConfirmar.areaId)}?` : undefined}
        textoConfirmar="Confirmar y turnar"
        cargando={confirmando}
        alCancelar={() => setAConfirmar(null)}
        alConfirmar={confirmar}
      />
      <PanelReporte reporteId={abierto} alCerrar={() => cerrarReporte()} catalogos={catalogos} alCambiar={() => setVersion((v) => v + 1)} />
    </div>
  );
}
