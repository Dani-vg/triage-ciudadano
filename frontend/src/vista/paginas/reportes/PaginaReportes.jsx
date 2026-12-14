// Reportes: tabla ordenable con paginación (tarjetas en celular), cuatro filtros en chips y detalle en panel lateral.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { ESTADOS, NOMBRE_ESTADO, NOMBRE_PRIORIDAD, POR_PAGINA, PRIORIDADES } from '../../../modelo/entidades/constantes.js';
import { Boton, EstadoVacio, FiltrosChips, InsigniaEstado, InsigniaPrioridad, Tabla, TarjetaReporte } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { fechaLegible, tiempoRelativo } from '../../componentes/utilidades/formato.js';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../inicio/useConsulta.js';
import { inicioPeriodo, OPCIONES_PERIODO } from './comunes/fechas.js';
import PanelReporte from './comunes/PanelReporte.jsx';
import { useReporteAbierto } from './comunes/useReporteAbierto.js';
import { useCatalogos } from './comunes/useCatalogos.js';

const SIN_FILTROS = { fecha: null, coloniaId: null, prioridad: null, estado: null };

export default function PaginaReportes() {
  const casos = useCasosUso();
  const catalogos = useCatalogos();
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [orden, setOrden] = useState({ campo: 'fechaReporte', direccion: 'desc' });
  const [pagina, setPagina] = useState(1);
  const [abierto, abrirReporte, cerrarReporte] = useReporteAbierto();
  const [version, setVersion] = useState(0);
  // "Ver todos los resultados" del buscador global llega como ?texto=…
  const [parametros, setParametros] = useSearchParams();
  const texto = parametros.get('texto') ?? '';
  useEffect(() => setPagina(1), [texto]);
  const quitarTexto = () =>
    setParametros((p) => {
      const nuevos = new URLSearchParams(p);
      nuevos.delete('texto');
      return nuevos;
    });

  const consulta = useConsulta(
    () =>
      casos.listarReportes(
        {
          fechaDesde: filtros.fecha ? inicioPeriodo(filtros.fecha) : undefined,
          coloniaId: filtros.coloniaId ?? undefined,
          prioridad: filtros.prioridad ?? undefined,
          estado: filtros.estado ?? undefined,
          texto: texto || undefined,
          orden: orden.campo,
          direccion: orden.direccion,
          porPagina: POR_PAGINA,
        },
        pagina,
      ),
    [filtros, orden, pagina, version, texto],
  );

  const cambiarFiltro = (id, valor) => {
    setFiltros((f) => ({ ...f, [id]: valor }));
    setPagina(1);
  };
  const hayFiltros = Object.values(filtros).some(Boolean) || Boolean(texto);

  const columnas = [
    { id: 'folio', titulo: 'Folio', ordenable: true, render: (r) => <span className="font-semibold text-primario-texto">{r.folio}</span> },
    { id: 'categoria', titulo: 'Categoría', ordenable: true, render: (r) => catalogos.nombreCategoria(r.categoria) },
    { id: 'coloniaId', titulo: 'Colonia', ordenable: true, render: (r) => catalogos.nombreColonia(r.coloniaId) },
    { id: 'prioridad', titulo: 'Prioridad', ordenable: true, render: (r) => <InsigniaPrioridad prioridad={r.prioridad} /> },
    { id: 'estado', titulo: 'Estado', ordenable: true, render: (r) => <InsigniaEstado estado={r.estado} /> },
    {
      id: 'fechaReporte',
      titulo: 'Hace cuánto',
      ordenable: true,
      render: (r) => (
        <span className="whitespace-nowrap text-texto-suave" title={fechaLegible(r.fechaReporte)}>
          {tiempoRelativo(r.fechaReporte)}
        </span>
      ),
    },
  ];

  return (
    <div className={`flex flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Reportes</h1>
      </header>

      <FiltrosChips
        filtros={[
          { id: 'fecha', etiqueta: 'Fecha', valor: filtros.fecha, opciones: OPCIONES_PERIODO },
          {
            id: 'coloniaId',
            etiqueta: 'Colonia',
            valor: filtros.coloniaId,
            opciones: catalogos.colonias.map((c) => ({ valor: c.id, etiqueta: c.nombre })),
          },
          { id: 'prioridad', etiqueta: 'Prioridad', valor: filtros.prioridad, opciones: PRIORIDADES.map((p) => ({ valor: p, etiqueta: NOMBRE_PRIORIDAD[p] })) },
          { id: 'estado', etiqueta: 'Estado', valor: filtros.estado, opciones: ESTADOS.map((e) => ({ valor: e, etiqueta: NOMBRE_ESTADO[e] })) },
        ]}
        alCambiar={cambiarFiltro}
        alLimpiar={() => {
          setFiltros(SIN_FILTROS);
          setPagina(1);
          quitarTexto();
        }}
      />
      {texto && (
        <p className="-mt-3 flex flex-wrap items-center gap-2 text-texto-suave">
          Resultados para <span className="font-semibold text-texto">“{texto}”</span>
          <Boton variante="discreto" icono={X} onClick={quitarTexto}>
            Quitar búsqueda
          </Boton>
        </p>
      )}

      <Tabla
        titulo="Reportes"
        columnas={columnas}
        filas={consulta.datos?.elementos ?? []}
        cargando={consulta.cargando || catalogos.cargando}
        error={consulta.error ?? catalogos.error}
        alReintentar={() => {
          consulta.reintentar();
          if (catalogos.error) catalogos.reintentar();
        }}
        orden={orden}
        alOrdenar={(campo, direccion) => {
          setOrden({ campo, direccion });
          setPagina(1);
        }}
        alElegirFila={(r) => abrirReporte(r.id)}
        renderTarjeta={(r) => (
          <TarjetaReporte
            reporte={r}
            nombreColonia={catalogos.nombreColonia(r.coloniaId)}
            nombreCategoria={catalogos.nombreCategoria(r.categoria)}
            alAbrir={() => abrirReporte(r.id)}
          />
        )}
        paginacion={{ pagina, total: consulta.datos?.total ?? 0, porPagina: POR_PAGINA, alCambiar: setPagina }}
        vacio={
          hayFiltros ? (
            <EstadoVacio titulo="No hay reportes con estos filtros" mensaje="Prueba con otros filtros o límpialos." />
          ) : (
            <EstadoVacio titulo="Todavía no hay reportes" mensaje="Cuando llegue uno aparecerá aquí." />
          )
        }
      />

      <PanelReporte reporteId={abierto} alCerrar={() => cerrarReporte()} catalogos={catalogos} alCambiar={() => setVersion((v) => v + 1)} />
    </div>
  );
}
