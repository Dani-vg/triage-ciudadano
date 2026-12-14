// Pantalla de Inicio (agente Dashboard): seis tarjetas, dos de ellas medidores de meta, y tres gráficas.
// Todos los números vienen de los casos de uso de indicadores; aquí solo se acomodan y se describen.
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CircleCheck, Inbox, ShieldAlert, Wrench } from 'lucide-react';
import {
  COLOR_PRINCIPAL_GRAFICA,
  COLOR_REJILLA,
  COLOR_TEXTO_EJES,
  COLORES_PRIORIDAD,
  ContenedorGrafica,
  ESTILO_TOOLTIP,
  InsigniaPrioridad,
  MedidorMeta,
  TarjetaIndicador,
} from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from './useConsulta.js';

const EJES = { fill: COLOR_TEXTO_EJES, fontSize: 14 };
const numero = (n) => Number(n ?? 0).toLocaleString('es-MX');

/** Las cuatro tarjetas del resumen salen de una sola consulta. */
function TarjetasResumen({ casos }) {
  const { datos, cargando, error, reintentar } = useConsulta(() => casos.verResumen('hoy'), []);
  const comun = { cargando, error: error && 'No pudimos cargar este número.', alReintentar: reintentar };
  return (
    <>
      <TarjetaIndicador
        {...comun}
        titulo="Reportes de hoy"
        icono={Inbox}
        valor={datos && numero(datos.reportesHoy)}
      />
      <TarjetaIndicador
        {...comun}
        titulo="Por validar"
        icono={ShieldAlert}
        valor={datos && numero(datos.porValidar)}
      />
      <TarjetaIndicador
        {...comun}
        titulo="En atención"
        icono={Wrench}
        valor={datos && numero(datos.enAtencion)}
      />
      <TarjetaIndicador
        {...comun}
        titulo="Atendidos esta semana"
        icono={CircleCheck}
        valor={datos && numero(datos.atendidosSemana)}
      />
    </>
  );
}

function MedidorTurnado({ casos }) {
  const { datos, cargando, error, reintentar } = useConsulta(() => casos.verTiempoTurnado('7d'), []);
  return (
    <MedidorMeta
      titulo="Tiempo promedio de turnado"
      valor={datos?.promedioHoras ?? null}
      meta={datos?.metaHoras ?? 4}
      sentido="menor"
      unidad="h"
      textoMeta="Meta: menos de 4 horas"
      textoVacio="Sin turnados en 7 días"
      cargando={cargando}
      error={error && 'No pudimos cargar este número.'}
      alReintentar={reintentar}
    />
  );
}

function MedidorAutomatizacion({ casos }) {
  const { datos, cargando, error, reintentar } = useConsulta(() => casos.verAutomatizacion('7d'), []);
  return (
    <MedidorMeta
      titulo="Atendidos sin ayuda"
      valor={datos?.total ? datos.porcentaje : null}
      meta={datos?.meta ?? 90}
      sentido="mayor"
      unidad="%"
      textoMeta="Meta: 90 %"
      textoVacio="Sin reportes en 7 días"
      cargando={cargando}
      error={error && 'No pudimos cargar este número.'}
      alReintentar={reintentar}
    />
  );
}

/** Gráfica con su propio periodo. `dibujar(datos)` devuelve { vacio, descripcion, grafica }. */
function Grafica({ titulo, consultar, dibujar }) {
  const [periodo, setPeriodo] = useState('7d');
  const { datos, cargando, error, reintentar } = useConsulta(() => consultar(periodo), [periodo]);
  const listo = datos ? dibujar(datos, periodo) : null;
  return (
    <ContenedorGrafica
      titulo={titulo}
      periodo={periodo}
      alCambiarPeriodo={setPeriodo}
      cargando={cargando}
      error={error}
      alReintentar={reintentar}
      vacio={listo?.vacio}
      descripcion={listo?.descripcion}
    >
      {listo?.grafica}
    </ContenedorGrafica>
  );
}

function dibujarCategorias(datos) {
  const filas = datos.filter((d) => d.total > 0).sort((a, b) => b.total - a.total);
  return {
    vacio: filas.length === 0,
    descripcion: `Reportes por categoría, de la más común a la menos común: ${filas.map((f) => `${f.nombre}, ${f.total}`).join('; ')}.`,
    grafica: (
      <ResponsiveContainer>
        <BarChart data={filas} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid horizontal={false} stroke={COLOR_REJILLA} />
          <XAxis type="number" allowDecimals={false} tick={EJES} />
          <YAxis type="category" dataKey="nombre" width={104} tick={EJES} />
          <Tooltip contentStyle={ESTILO_TOOLTIP} cursor={{ fill: 'var(--color-sutil)' }} />
          <Bar dataKey="total" name="Reportes" fill={COLOR_PRINCIPAL_GRAFICA} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    ),
  };
}

function dibujarDias(datos) {
  return {
    vacio: datos.every((d) => d.total === 0),
    descripcion: `Reportes por día: ${datos.map((d) => `${d.etiqueta}, ${d.total}`).join('; ')}.`,
    grafica: (
      <ResponsiveContainer>
        <LineChart data={datos} margin={{ left: -16, right: 16, top: 8 }}>
          <CartesianGrid vertical={false} stroke={COLOR_REJILLA} />
          <XAxis dataKey="etiqueta" tick={EJES} interval="preserveStartEnd" minTickGap={24} />
          <YAxis allowDecimals={false} tick={EJES} />
          <Tooltip contentStyle={ESTILO_TOOLTIP} />
          <Line dataKey="total" name="Reportes" stroke={COLOR_PRINCIPAL_GRAFICA} strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    ),
  };
}

function dibujarPrioridad(datos) {
  const filas = datos.filter((d) => d.total > 0);
  return {
    vacio: filas.length === 0,
    descripcion: `Reportes por prioridad: ${datos.map((d) => `${d.nombre}, ${d.total}`).join('; ')}.`,
    grafica: (
      <div className="flex h-full items-center gap-4">
        <div className="h-full min-w-0 flex-1">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={filas} dataKey="total" nameKey="nombre" innerRadius="55%" outerRadius="88%" paddingAngle={3} stroke="var(--color-superficie)">
                {filas.map((p) => (
                  <Cell key={p.prioridad} fill={COLORES_PRIORIDAD[p.prioridad]} />
                ))}
              </Pie>
              <Tooltip contentStyle={ESTILO_TOOLTIP} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        {/* El color nunca va solo: cada prioridad lleva su ícono, su nombre y su número. */}
        <ul className="flex shrink-0 flex-col gap-3">
          {datos.map((p) => (
            <li key={p.prioridad} className="flex items-center justify-between gap-3">
              <InsigniaPrioridad prioridad={p.prioridad} />
              <span className="font-semibold tabular-nums">{numero(p.total)}</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  };
}

export default function PaginaInicio() {
  const casos = useCasosUso();
  return (
    <div className={`flex flex-col gap-8 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Inicio</h1>
      </header>

      <section aria-label="Números del día" className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <TarjetasResumen casos={casos} />
        <MedidorTurnado casos={casos} />
        <MedidorAutomatizacion casos={casos} />
      </section>

      <section aria-label="Gráficas" className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Grafica titulo="Reportes por categoría" consultar={casos.verReportesPorCategoria} dibujar={dibujarCategorias} />
        <Grafica titulo="Reportes por día" consultar={casos.verReportesPorDia} dibujar={dibujarDias} />
        <Grafica titulo="Reportes por prioridad" consultar={casos.verReportesPorPrioridad} dibujar={dibujarPrioridad} />
      </section>
    </div>
  );
}

