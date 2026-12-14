// Pantalla de Mapa y equidad por colonia (agente Dashboard).
// El color de cada colonia es su porcentaje de reportes atendidos (dato de verEquidad): mide cómo se atiende,
// no cuántos reportes manda. Solo se usan azules; rojo, ámbar y verde son exclusivos de la prioridad.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CircleAlert } from 'lucide-react';
import { NOMBRE_PERIODO, PERIODOS } from '../../../modelo/entidades/constantes.js';
import { ErrorCarga, EstadoVacio, FiltrosChips, HojaInferior, MapaColonias, PanelLateral } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../inicio/useConsulta.js';

const PERIODO_INICIAL = '30d';
const TEXTO_POCOS = 'Pocos reportes: revisa si tiene poca conectividad';
const numero = (n) => Number(n ?? 0).toLocaleString('es-MX');

/** ¿Pantalla de computadora? En celular y tablet vertical los datos se abren en una hoja desde abajo. */
const CONSULTA_GRANDE = '(min-width: 1024px)';
function useEsPantallaGrande() {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(CONSULTA_GRANDE);
      m.addEventListener('change', avisar);
      return () => m.removeEventListener('change', avisar);
    },
    () => window.matchMedia(CONSULTA_GRANDE).matches,
    () => true,
  );
}

function etiqueta(fila) {
  if (!fila || !fila.recibidos) return 'Sin reportes en este periodo';
  const tiempo = fila.tiempoPromedioHoras === null ? 'sin tiempo de atención todavía' : `${fila.tiempoPromedioHoras} h en promedio`;
  return `${fila.porcentajeAtendido} % atendido · ${tiempo}`;
}

function DatosColonia({ fila, nombreCategoria }) {
  const datos = [
    ['Reportes recibidos', numero(fila.recibidos)],
    ['Atendidos', numero(fila.atendidos)],
    ['Porcentaje atendido', fila.porcentajeAtendido === null ? 'Sin datos' : `${fila.porcentajeAtendido} %`],
    ['Tiempo promedio de atención', fila.tiempoPromedioHoras === null ? 'Sin datos' : `${fila.tiempoPromedioHoras} horas`],
  ];
  return (
    <div className="flex flex-col gap-6">
      {fila.pocosReportes && (
        <p className="flex items-start gap-2 rounded-campo border border-borde bg-sutil px-4 py-3 text-texto-suave">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {TEXTO_POCOS}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-3">
        {datos.map(([titulo, valor]) => (
          <div key={titulo} className="rounded-campo bg-sutil p-4">
            <dt className="text-sm text-texto-suave">{titulo}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight">{valor}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="font-semibold">Categorías más frecuentes</h3>
        {fila.categoriasFrecuentes.length ? (
          <ol className="mt-3 flex flex-col divide-y divide-borde rounded-campo border border-borde">
            {fila.categoriasFrecuentes.map((c) => (
              <li key={c.categoria} className="flex items-center justify-between gap-3 px-4 py-3">
                <span>{nombreCategoria(c.categoria)}</span>
                <span className="font-semibold tabular-nums">{numero(c.total)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-texto-suave">Sin reportes en este periodo.</p>
        )}
      </div>
    </div>
  );
}

export default function PaginaMapa() {
  const casos = useCasosUso();
  const grande = useEsPantallaGrande();
  const [periodo, setPeriodo] = useState(PERIODO_INICIAL);
  const [categoria, setCategoria] = useState(null);
  const [elegida, setElegida] = useState(null);

  const colonias = useConsulta(() => casos.listarCatalogo('colonias'), []);
  const categorias = useConsulta(() => casos.listarCatalogo('categorias'), []);
  const equidad = useConsulta(() => casos.verEquidad(periodo, categoria), [periodo, categoria]);

  const filas = Object.fromEntries((equidad.datos ?? []).map((f) => [f.coloniaId, f]));
  const nombreCategoria = (id) => categorias.datos?.find((c) => c.id === id)?.nombre ?? id;
  const coloniaElegida = elegida ? filas[elegida] : null;
  const cargando = colonias.cargando || equidad.cargando;
  const error = colonias.error ?? equidad.error;
  const sinReportes = equidad.datos && equidad.datos.every((f) => !f.recibidos);

  // Si con el nuevo filtro la colonia elegida ya no está, se cierra el panel.
  useEffect(() => {
    if (elegida && equidad.datos && !filas[elegida]) setElegida(null);
  }, [equidad.datos]);

  const filtros = [
    {
      id: 'periodo',
      etiqueta: 'Periodo',
      valor: periodo === PERIODO_INICIAL ? null : periodo,
      opciones: PERIODOS.map((p) => ({ valor: p, etiqueta: NOMBRE_PERIODO[p] })),
    },
    {
      id: 'categoria',
      etiqueta: 'Categoría',
      valor: categoria,
      opciones: (categorias.datos ?? []).map((c) => ({ valor: c.id, etiqueta: c.nombre })),
    },
  ];

  // Mientras el panel se cierra con su animación sigue mostrando la última colonia.
  const ultima = useRef(null);
  if (coloniaElegida) ultima.current = coloniaElegida;
  const vista = coloniaElegida ?? ultima.current;
  const detalle = vista && <DatosColonia fila={vista} nombreCategoria={nombreCategoria} />;
  const cerrar = () => setElegida(null);

  return (
    <div className={`flex flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Mapa</h1>
      </header>

      <FiltrosChips
        filtros={filtros}
        alCambiar={(id, valor) => (id === 'periodo' ? setPeriodo(valor ?? PERIODO_INICIAL) : setCategoria(valor))}
        alLimpiar={() => {
          setPeriodo(PERIODO_INICIAL);
          setCategoria(null);
        }}
      />

      <section aria-label="Mapa de colonias" className="rounded-tarjeta border border-borde bg-superficie p-4 shadow-suave sm:p-6">
        <p className="mb-4 text-sm text-texto-suave">
          {NOMBRE_PERIODO[periodo]}
          {categoria ? ` · ${nombreCategoria(categoria)}` : ' · Todas las categorías'}
        </p>
        {error ? (
          <ErrorCarga
            mensaje={error}
            alReintentar={() => {
              if (colonias.error) colonias.reintentar();
              if (equidad.error) equidad.reintentar();
            }}
          />
        ) : sinReportes && !cargando ? (
          <EstadoVacio titulo="Todavía no hay reportes en este periodo" mensaje="Prueba con otro periodo o quita el filtro de categoría." />
        ) : (
          <div className="mx-auto w-full max-w-3xl">
            <MapaColonias
              titulo="Porcentaje de reportes atendidos por colonia"
              cargando={cargando}
              colonias={colonias.datos ?? []}
              valores={Object.fromEntries(Object.values(filas).map((f) => [f.coloniaId, f.recibidos ? f.porcentajeAtendido : null]))}
              etiquetaValor={(_, colonia) => etiqueta(filas[colonia.id])}
              marcas={Object.fromEntries(Object.values(filas).map((f) => [f.coloniaId, Boolean(f.pocosReportes)]))}
              textoMarca={TEXTO_POCOS}
              seleccionada={elegida}
              alElegir={setElegida}
            />
          </div>
        )}
      </section>

      {grande ? (
        <PanelLateral abierto={Boolean(coloniaElegida)} alCerrar={cerrar} titulo={vista?.nombre} subtitulo={vista && etiqueta(vista)}>
          {detalle}
        </PanelLateral>
      ) : (
        <HojaInferior abierto={Boolean(coloniaElegida)} alCerrar={cerrar} titulo={vista?.nombre}>
          {detalle}
        </HojaInferior>
      )}
    </div>
  );
}
