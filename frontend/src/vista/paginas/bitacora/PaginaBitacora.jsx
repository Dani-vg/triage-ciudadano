// Bitácora (solo lectura): cada cambio con quién lo hizo, qué cambió, cuándo y por qué.
// Filtros por fecha y por tipo de cambio. Nada se edita ni se borra desde aquí.
import { useState } from 'react';
import { Bot, User } from 'lucide-react';
import { NOMBRE_TIPO_EVENTO, POR_PAGINA, TIPOS_EVENTO } from '../../../modelo/entidades/constantes.js';
import { describirEvento, EstadoVacio, FiltrosChips, Tabla } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { fechaLegible, tiempoRelativo } from '../../componentes/utilidades/formato.js';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../inicio/useConsulta.js';
import { inicioPeriodo, OPCIONES_PERIODO } from '../reportes/comunes/fechas.js';
import { useCatalogos } from '../reportes/comunes/useCatalogos.js';

const SIN_FILTROS = { fecha: null, tipo: null };

function Quien({ evento }) {
  const esIA = evento.autor?.tipo === 'ia';
  const Icono = esIA ? Bot : User;
  return (
    <span className="flex items-center gap-2 whitespace-nowrap font-medium">
      <Icono className="size-4 text-texto-suave" aria-hidden="true" />
      {esIA ? 'Sistema (IA)' : (evento.autor?.nombre ?? '—')}
    </span>
  );
}

export default function PaginaBitacora() {
  const casos = useCasosUso();
  const catalogos = useCatalogos();
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [pagina, setPagina] = useState(1);

  const consulta = useConsulta(
    () =>
      casos.listarBitacora(
        {
          fechaDesde: filtros.fecha ? inicioPeriodo(filtros.fecha) : undefined,
          tipo: filtros.tipo ?? undefined,
          porPagina: POR_PAGINA,
        },
        pagina,
      ),
    [filtros, pagina],
  );

  const queCambio = (e) => (
    <span>
      <span className="font-medium">{NOMBRE_TIPO_EVENTO[e.tipo] ?? e.tipo}</span>
      <span className="text-texto-suave"> · {describirEvento(e, catalogos.nombresAreas)}</span>
    </span>
  );
  const cuando = (e) => (
    <time className="whitespace-nowrap text-texto-suave" dateTime={e.fecha} title={fechaLegible(e.fecha)}>
      {tiempoRelativo(e.fecha)}
    </time>
  );

  const columnas = [
    { id: 'autor', titulo: 'Quién', render: (e) => <Quien evento={e} /> },
    { id: 'folio', titulo: 'Reporte', render: (e) => <span className="font-semibold text-primario-texto">{e.folio || '—'}</span> },
    { id: 'tipo', titulo: 'Qué cambió', render: queCambio },
    { id: 'fecha', titulo: 'Cuándo', render: cuando },
    { id: 'motivo', titulo: 'Por qué', render: (e) => <span className="text-texto-suave">{e.motivo || '—'}</span> },
  ];

  return (
    <div className={`flex flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Bitácora</h1>
      </header>

      <FiltrosChips
        filtros={[
          { id: 'fecha', etiqueta: 'Fecha', valor: filtros.fecha, opciones: OPCIONES_PERIODO },
          { id: 'tipo', etiqueta: 'Tipo de cambio', valor: filtros.tipo, opciones: TIPOS_EVENTO.map((t) => ({ valor: t, etiqueta: NOMBRE_TIPO_EVENTO[t] })) },
        ]}
        alCambiar={(id, valor) => {
          setFiltros((f) => ({ ...f, [id]: valor }));
          setPagina(1);
        }}
        alLimpiar={() => {
          setFiltros(SIN_FILTROS);
          setPagina(1);
        }}
      />

      <Tabla
        titulo="Bitácora"
        columnas={columnas}
        filas={consulta.datos?.elementos ?? []}
        cargando={consulta.cargando || catalogos.cargando}
        error={consulta.error}
        alReintentar={consulta.reintentar}
        renderTarjeta={(e) => (
          <div className="flex flex-col gap-2 rounded-tarjeta border border-borde bg-superficie p-4 shadow-suave">
            <div className="flex items-center justify-between gap-3">
              <Quien evento={e} />
              {cuando(e)}
            </div>
            <p className="text-sm font-semibold text-primario-texto">{e.folio}</p>
            <p>{queCambio(e)}</p>
            {e.motivo && <p className="rounded-campo bg-sutil px-3 py-2 text-sm text-texto-suave">{e.motivo}</p>}
          </div>
        )}
        paginacion={{ pagina, total: consulta.datos?.total ?? 0, porPagina: POR_PAGINA, alCambiar: setPagina }}
        vacio={
          Object.values(filtros).some(Boolean) ? (
            <EstadoVacio titulo="No hay cambios con estos filtros" mensaje="Prueba con otros filtros o límpialos." />
          ) : (
            <EstadoVacio titulo="Todavía no hay cambios registrados" />
          )
        }
      />
    </div>
  );
}
