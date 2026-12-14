// Página de muestra: cada componente de la librería en sus estados, en claro y oscuro.
// Es una herramienta del agente Diseño UI; no es una pantalla de la aplicación.
import { useCallback, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CircleCheck,
  ClipboardList,
  Clock,
  FilePlus2,
  Gauge,
  House,
  Inbox,
  LayoutDashboard,
  Map as IconoMapa,
  Menu,
  Palette,
  Send,
  ShieldCheck,
  Sparkles,
  SquareKanban,
  Wrench,
} from 'lucide-react';
import { CANALES, ESTADOS, PRIORIDADES } from '../../../modelo/entidades/constantes.js';
import { evaluarTransicion } from '../../../modelo/reglas/transiciones.js';
import {
  AreaTexto,
  AvisoConexion,
  BarraConfianza,
  Boton,
  BotonModoOscuro,
  BuscadorColonias,
  BuscadorGlobal,
  CajaExplicacion,
  Campanita,
  CampoContrasena,
  CampoFechaHora,
  CampoTexto,
  COLOR_PRINCIPAL_GRAFICA,
  COLOR_REJILLA,
  COLOR_TEXTO_EJES,
  COLORES_PRIORIDAD,
  ContenedorGrafica,
  EsqueletoGrafica,
  EsqueletoMapa,
  EsqueletoTabla,
  EsqueletoTarjeta,
  ESTILO_TOOLTIP,
  EstadoVacio,
  FiltrosChips,
  HojaInferior,
  InsigniaCanal,
  InsigniaEstado,
  InsigniaPrioridad,
  LineaTiempo,
  MapaColonias,
  MedidorMeta,
  MenuLateral,
  MigasPan,
  PanelLateral,
  Pestanas,
  Selector,
  SubirFoto,
  Tabla,
  TablaReglas,
  TableroKanban,
  TarjetaAccesoDividida,
  TarjetaIndicador,
  TarjetaReporte,
  TutorialBienvenida,
  useAvisos,
  VentanaConfirmacion,
  Logotipo,
} from '../index.js';
import {
  CATEGORIAS_MUESTRA,
  COLONIAS_MUESTRA,
  EVENTOS_MUESTRA,
  IMAGEN_RELLENO,
  NOMBRE_AREA,
  NOMBRE_COLONIA,
  NOTIFICACIONES_MUESTRA,
  POR_CATEGORIA,
  POR_DIA,
  POR_PRIORIDAD,
  REGLAS_MUESTRA,
  REPORTES_MUESTRA,
  VALORES_MAPA,
} from './datosMuestra.js';

const SECCIONES = [
  { id: 'tokens', etiqueta: 'Tokens', icono: Palette },
  { id: 'base', etiqueta: 'Base', icono: LayoutDashboard },
  { id: 'reportes', etiqueta: 'Reportes', icono: ClipboardList },
  { id: 'kanban', etiqueta: 'Kanban', icono: SquareKanban },
  { id: 'indicadores', etiqueta: 'Indicadores', icono: Gauge },
  { id: 'mapa', etiqueta: 'Mapa', icono: IconoMapa },
  { id: 'sesion', etiqueta: 'Acceso y tutorial', icono: ShieldCheck },
];

const SUPERVISOR = { tipo: 'persona', id: 'u', nombre: 'Jorge Ramírez', rol: 'supervisor' };

function Seccion({ id, titulo, descripcion, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-24">
      <h2 id={`${id}-titulo`} className="text-2xl font-bold tracking-tight">
        {titulo}
      </h2>
      {descripcion && <p className="mt-1 text-texto-suave">{descripcion}</p>}
      <div className="mt-6 flex flex-col gap-8">{children}</div>
    </section>
  );
}

function Grupo({ titulo, children, className = 'flex flex-wrap items-start gap-3' }) {
  return (
    <div className="rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave">
      <h3 className="mb-4 text-sm font-semibold text-texto-suave">{titulo}</h3>
      <div className={className}>{children}</div>
    </div>
  );
}

function Muestra({ clase, nombre }) {
  return (
    <div className="flex w-28 flex-col gap-1.5">
      <span className={`h-12 rounded-campo border border-borde ${clase}`} />
      <span className="text-sm text-texto-suave">{nombre}</span>
    </div>
  );
}

export default function PaginaMuestra() {
  const avisos = useAvisos();
  const [encogido, setEncogido] = useState(false);
  const [menuMovil, setMenuMovil] = useState(false);
  const [pestana, setPestana] = useState('uno');
  const [ventana, setVentana] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [hoja, setHoja] = useState(false);
  const [panel, setPanel] = useState(false);
  const [tutorial, setTutorial] = useState(false);
  const [acceso, setAcceso] = useState(false);
  const [conexion, setConexion] = useState(null);
  const [colonia, setColonia] = useState(null);
  const [foto, setFoto] = useState(null);
  const [filtros, setFiltros] = useState({ fecha: null, colonia: null, prioridad: null, estado: null });
  const [orden, setOrden] = useState({ campo: 'fechaReporte', direccion: 'desc' });
  const [pagina, setPagina] = useState(1);
  const [tablaCargando, setTablaCargando] = useState(false);
  const [reportes, setReportes] = useState(REPORTES_MUESTRA);
  const [reglas, setReglas] = useState(REGLAS_MUESTRA);
  const [periodo, setPeriodo] = useState('7d');
  const [coloniaMapa, setColoniaMapa] = useState(null);
  const [notificaciones, setNotificaciones] = useState(NOTIFICACIONES_MUESTRA);

  const buscar = useCallback(async (texto) => {
    await new Promise((r) => setTimeout(r, 300));
    const t = texto.toLowerCase();
    return [
      { id: 'reportes', titulo: 'Reportes', resultados: REPORTES_MUESTRA.filter((r) => r.folio.toLowerCase().includes(t)).map((r) => ({ id: r.id, titulo: r.folio, subtitulo: NOMBRE_COLONIA[r.coloniaId], icono: ClipboardList })) },
      { id: 'colonias', titulo: 'Colonias', resultados: COLONIAS_MUESTRA.filter((c) => c.nombre.toLowerCase().includes(t)).map((c) => ({ id: c.id, titulo: c.nombre, icono: IconoMapa })) },
      { id: 'paginas', titulo: 'Páginas', resultados: [{ id: 'p1', titulo: 'Inicio', icono: House }, { id: 'p2', titulo: 'Bandeja', icono: Inbox }].filter((p) => p.titulo.toLowerCase().includes(t)) },
    ];
  }, []);

  const filas = [...reportes]
    .sort((a, b) => (orden.direccion === 'asc' ? 1 : -1) * String(a[orden.campo] ?? '').localeCompare(String(b[orden.campo] ?? '')))
    .slice((pagina - 1) * 5, pagina * 5);

  if (acceso) {
    return (
      <div>
        <TarjetaAccesoDividida
          imagen={IMAGEN_RELLENO}
          formulario={
            <div className="flex flex-1 flex-col">
              <Logotipo />
              <div className="my-auto flex flex-col gap-5 py-10">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Iniciar sesión</h1>
                  <p className="mt-2 text-texto-suave">Escribe tu usuario y tu contraseña para entrar.</p>
                </div>
                <CampoTexto etiqueta="Usuario" autoComplete="username" />
                <CampoContrasena />
                <Boton anchoCompleto onClick={() => setAcceso(false)}>
                  Entrar
                </Boton>
              </div>
              <p className="text-sm text-texto-suave">¿Olvidaste tu contraseña? Habla con el administrador.</p>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh">
      <MenuLateral
        elementos={SECCIONES.map((s, i) => ({ ...s, href: `#${s.id}`, activo: i === 0, contador: s.id === 'kanban' ? 2 : undefined }))}
        encogido={encogido}
        alAlternar={() => setEncogido((e) => !e)}
        abiertoMovil={menuMovil}
        alCerrarMovil={() => setMenuMovil(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AvisoConexion estado={conexion} pendientes={conexion === 'sinConexion' ? 2 : 0} />
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-borde bg-superficie/90 px-4 backdrop-blur sm:px-6">
          <Boton variante="discreto" soloIcono icono={Menu} aria-label="Abrir menú" className="lg:hidden" onClick={() => setMenuMovil(true)} />
          <div className="flex-1">
            <BuscadorGlobal alBuscar={buscar} alElegir={(r) => avisos.exito(`Elegiste: ${r.titulo}`)} />
          </div>
          <Campanita
            notificaciones={notificaciones}
            alElegir={(n) => setNotificaciones((l) => l.map((x) => (x.id === n.id ? { ...x, leida: true } : x)))}
            alMarcarTodas={() => setNotificaciones((l) => l.map((x) => ({ ...x, leida: true })))}
          />
          <BotonModoOscuro />
        </header>

        <main className={`mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-8 sm:px-6`}>
          <div>
            <MigasPan elementos={[{ etiqueta: 'Inicio', href: '#' }, { etiqueta: 'Diseño' }, { etiqueta: 'Muestra de componentes' }]} />
            <h1 className="mt-3 text-3xl font-bold tracking-tight">Muestra de componentes</h1>
            <p className="mt-2 max-w-2xl text-texto-suave">
              Todos los componentes de la librería en sus estados. Usa el botón de la luna para ver el modo oscuro, y Ctrl + K para el buscador.
            </p>
          </div>

          {/* ---------------- Tokens ---------------- */}
          <Seccion id="tokens" titulo="Tokens" descripcion="Los colores de prioridad solo se usan para la prioridad.">
            <Grupo titulo="Generales">
              <Muestra clase="bg-primario" nombre="Principal" />
              <Muestra clase="bg-primario-hover" nombre="Principal (encima)" />
              <Muestra clase="bg-fondo" nombre="Fondo" />
              <Muestra clase="bg-superficie" nombre="Superficie" />
              <Muestra clase="bg-texto" nombre="Texto" />
              <Muestra clase="bg-error" nombre="Error" />
              <Muestra clase="bg-exito" nombre="Éxito" />
            </Grupo>
            <Grupo titulo="Prioridad (solo prioridad)">
              <Muestra clase="bg-prioridad-alta" nombre="Alta" />
              <Muestra clase="bg-prioridad-media" nombre="Media" />
              <Muestra clase="bg-prioridad-baja" nombre="Baja" />
            </Grupo>
            <Grupo titulo="Escala de equidad (mapa) y gráficas">
              {/* Clases literales: Tailwind no genera clases armadas con plantillas. */}
              {['bg-equidad-1', 'bg-equidad-2', 'bg-equidad-3', 'bg-equidad-4', 'bg-equidad-5'].map((clase, i) => (
                <Muestra key={clase} clase={clase} nombre={`Equidad ${i + 1}`} />
              ))}
              {['bg-grafica-1', 'bg-grafica-2', 'bg-grafica-3', 'bg-grafica-4'].map((clase, i) => (
                <Muestra key={clase} clase={clase} nombre={`Serie ${i + 1}`} />
              ))}
            </Grupo>
            <Grupo titulo="Radios y sombras">
              <div className="flex h-16 w-32 items-center justify-center rounded-campo border border-borde-fuerte text-sm">Campo 8 px</div>
              <div className="flex h-16 w-32 items-center justify-center rounded-boton border border-borde-fuerte text-sm">Botón 12 px</div>
              <div className="flex h-16 w-32 items-center justify-center rounded-tarjeta bg-superficie text-sm shadow-suave">Tarjeta suave</div>
              <div className="flex h-16 w-32 items-center justify-center rounded-tarjeta bg-superficie text-sm shadow-media">Panel medio</div>
            </Grupo>
          </Seccion>

          {/* ---------------- Base ---------------- */}
          <Seccion id="base" titulo="Base">
            <Grupo titulo="Botones: normal, deshabilitado y cargando">
              <Boton>Guardar</Boton>
              <Boton variante="secundario">Cancelar</Boton>
              <Boton variante="peligro">Desactivar</Boton>
              <Boton variante="discreto">Ver detalle</Boton>
              <Boton icono={Send}>Turnar al área</Boton>
              <Boton disabled>Guardar</Boton>
              <Boton cargando>Guardar</Boton>
              <Boton variante="secundario" cargando>
                Enviar
              </Boton>
            </Grupo>
            <Grupo titulo="Campos: normal, con error y deshabilitado" className="grid gap-5 md:grid-cols-2">
              <CampoTexto etiqueta="Referencia" placeholder="Por ejemplo: frente a la escuela" ayuda="Ayuda a la cuadrilla a encontrar el lugar" opcional />
              <CampoTexto etiqueta="Teléfono de contacto" defaultValue="12345" error="El teléfono debe tener 10 números" inputMode="numeric" />
              <CampoContrasena ayuda="Al menos 6 caracteres, con letras y números" />
              <Selector etiqueta="Canal" requerido placeholder="Elige por dónde llegó" opciones={CANALES.map((c) => ({ valor: c, etiqueta: c }))} />
              <CampoFechaHora etiqueta="Fecha y hora del reporte" />
              <CampoTexto etiqueta="Folio" value="REP-2026-0021" disabled readOnly />
              <AreaTexto etiqueta="Descripción" requerido maximo={1000} defaultValue="" placeholder="¿Qué está pasando?" />
              <SubirFoto valor={foto} alCambiar={setFoto} />
            </Grupo>
            <Grupo titulo="Insignias">
              {PRIORIDADES.map((p) => (
                <InsigniaPrioridad key={p} prioridad={p} />
              ))}
              {ESTADOS.map((e) => (
                <InsigniaEstado key={e} estado={e} />
              ))}
              {CANALES.map((c) => (
                <InsigniaCanal key={c} canal={c} />
              ))}
            </Grupo>
            <Grupo titulo="Pestañas" className="flex flex-col gap-4">
              <Pestanas
                pestanas={[
                  { id: 'uno', etiqueta: 'Categorías' },
                  { id: 'dos', etiqueta: 'Áreas' },
                  { id: 'tres', etiqueta: 'Colonias', contador: 8 },
                  { id: 'cuatro', etiqueta: 'Vías' },
                ]}
                activa={pestana}
                alCambiar={setPestana}
              />
            </Grupo>
            <Grupo titulo="Ventana, hoja inferior y avisos flotantes">
              <Boton variante="secundario" onClick={() => setVentana(true)}>
                Abrir confirmación
              </Boton>
              <Boton variante="secundario" onClick={() => setHoja(true)}>
                Abrir hoja inferior
              </Boton>
              <Boton variante="secundario" onClick={() => avisos.exito('Reporte guardado con el folio REP-2026-0021')}>
                Aviso de éxito
              </Boton>
              <Boton variante="secundario" onClick={() => avisos.error('No pudimos guardar. Revisa tu conexión e intenta de nuevo.')}>
                Aviso de error
              </Boton>
              <Boton variante="secundario" onClick={() => avisos.advertencia('Guardado sin conexión; se enviará solo al volver internet', 'Sin conexión')}>
                Advertencia
              </Boton>
              <Boton variante="secundario" onClick={() => setConexion((c) => (c === null ? 'sinConexion' : c === 'sinConexion' ? 'reconectando' : null))}>
                Aviso de conexión: {conexion ?? 'en línea'}
              </Boton>
            </Grupo>
            <div className="grid gap-6 md:grid-cols-2">
              <Grupo titulo="Estado vacío" className="block">
                <EstadoVacio titulo="No hay reportes pendientes. ¡Buen trabajo!" mensaje="Cuando llegue uno nuevo aparecerá aquí." />
              </Grupo>
              <Grupo titulo="Esqueletos de carga" className="flex flex-col gap-4">
                <EsqueletoTarjeta />
                <EsqueletoGrafica />
              </Grupo>
            </div>
          </Seccion>

          {/* ---------------- Reportes ---------------- */}
          <Seccion id="reportes" titulo="Reportes">
            <Grupo titulo="Filtros en chips y buscador de colonias" className="flex flex-col gap-5">
              <FiltrosChips
                filtros={[
                  { id: 'fecha', etiqueta: 'Fecha', valor: filtros.fecha, opciones: [{ valor: 'hoy', etiqueta: 'Hoy' }, { valor: '7d', etiqueta: 'Últimos 7 días' }, { valor: '30d', etiqueta: 'Últimos 30 días' }] },
                  { id: 'colonia', etiqueta: 'Colonia', valor: filtros.colonia, opciones: COLONIAS_MUESTRA.map((c) => ({ valor: c.id, etiqueta: c.nombre })) },
                  { id: 'prioridad', etiqueta: 'Prioridad', valor: filtros.prioridad, opciones: PRIORIDADES.map((p) => ({ valor: p, etiqueta: p })) },
                  { id: 'estado', etiqueta: 'Estado', valor: filtros.estado, opciones: ESTADOS.map((e) => ({ valor: e, etiqueta: e })) },
                ]}
                alCambiar={(id, valor) => setFiltros((f) => ({ ...f, [id]: valor }))}
                alLimpiar={() => setFiltros({ fecha: null, colonia: null, prioridad: null, estado: null })}
              />
              <BuscadorColonias className="max-w-md" colonias={COLONIAS_MUESTRA} valor={colonia} alCambiar={setColonia} requerido />
            </Grupo>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {REPORTES_MUESTRA.slice(0, 3).map((r, i) => (
                <TarjetaReporte key={r.id} reporte={r} nombreColonia={NOMBRE_COLONIA[r.coloniaId]} alAbrir={() => setPanel(true)} nuevo={i === 0} />
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex justify-end">
                <Boton variante="discreto" onClick={() => setTablaCargando((c) => !c)}>
                  {tablaCargando ? 'Ver datos' : 'Ver tabla cargando'}
                </Boton>
              </div>
              <Tabla
                titulo="Reportes"
                cargando={tablaCargando}
                columnas={[
                  { id: 'folio', titulo: 'Folio', ordenable: true, render: (r) => <span className="font-semibold text-primario-texto">{r.folio}</span> },
                  { id: 'categoria', titulo: 'Categoría', ordenable: true, render: (r) => CATEGORIAS_MUESTRA.find((c) => c.id === r.categoria)?.nombre ?? 'Sin clasificar' },
                  { id: 'coloniaId', titulo: 'Colonia', render: (r) => NOMBRE_COLONIA[r.coloniaId] },
                  { id: 'prioridad', titulo: 'Prioridad', ordenable: true, render: (r) => <InsigniaPrioridad prioridad={r.prioridad} /> },
                  { id: 'estado', titulo: 'Estado', ordenable: true, render: (r) => <InsigniaEstado estado={r.estado} /> },
                  { id: 'fechaReporte', titulo: 'Hace cuánto', ordenable: true, render: (r) => <span className="text-texto-suave">{new Date(r.fechaReporte).toLocaleDateString('es-MX')}</span> },
                ]}
                filas={filas}
                orden={orden}
                alOrdenar={(campo, direccion) => setOrden({ campo, direccion })}
                alElegirFila={() => setPanel(true)}
                renderTarjeta={(r) => <TarjetaReporte reporte={r} nombreColonia={NOMBRE_COLONIA[r.coloniaId]} alAbrir={() => setPanel(true)} />}
                paginacion={{ pagina, total: reportes.length, porPagina: 5, alCambiar: setPagina }}
                vacio={<EstadoVacio titulo="No hay reportes con estos filtros" />}
              />
            </div>
            <Grupo titulo="Tabla de decisión de las reglas (lectura y edición)" className="grid gap-6 lg:grid-cols-2">
              <TablaReglas filas={REGLAS_MUESTRA} categorias={CATEGORIAS_MUESTRA} />
              <TablaReglas filas={reglas} categorias={CATEGORIAS_MUESTRA} editable alCambiar={setReglas} errores={{ 'filas.0.prioridad': undefined }} />
            </Grupo>
          </Seccion>

          {/* ---------------- Kanban ---------------- */}
          <Seccion id="kanban" titulo="Tablero Kanban" descripcion="Prueba arrastrar como supervisor: “Pendiente de validación” → “Turnado” sí se permite; “Turnado” → “En atención” no, y la tarjeta regresa con la explicación.">
            <TableroKanban
              elementos={reportes}
              renderTarjeta={(r) => <TarjetaReporte reporte={r} nombreColonia={NOMBRE_COLONIA[r.coloniaId]} ocultarEstado />}
              puedeMover={(r, destino) => evaluarTransicion(r, destino, SUPERVISOR)}
              alMover={(r, destino) => {
                setReportes((lista) => lista.map((x) => (x.id === r.id ? { ...x, estado: destino } : x)));
                avisos.exito(`${r.folio} pasó a otro estado`);
              }}
              alRechazar={(razon) => avisos.advertencia(razon, 'No se puede mover')}
            />
          </Seccion>

          {/* ---------------- Indicadores ---------------- */}
          <Seccion id="indicadores" titulo="Indicadores">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <TarjetaIndicador titulo="Reportes de hoy" valor={5} contexto="Llegaron por WhatsApp, Messenger y llamada" icono={Inbox} />
              <TarjetaIndicador titulo="Por validar" valor={2} contexto="Prioridad alta esperando a una persona" icono={ShieldCheck} />
              <TarjetaIndicador titulo="En atención" valor={3} contexto="Las áreas ya los están atendiendo" icono={Wrench} />
              <TarjetaIndicador titulo="Atendidos esta semana" cargando />
              <MedidorMeta titulo="Tiempo promedio de turnado" valor={1.6} unidad="h" meta={4} sentido="menor" textoMeta="Meta: menos de 4 horas" />
              <MedidorMeta titulo="Atendidos sin ayuda" valor={74} unidad="%" meta={90} sentido="mayor" textoMeta="Meta: 90 %" />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <ContenedorGrafica titulo="Reportes por categoría" descripcion="Fuga de agua y bache son las más comunes, con 5 reportes cada una." periodo={periodo} alCambiarPeriodo={setPeriodo}>
                <ResponsiveContainer>
                  <BarChart data={POR_CATEGORIA} layout="vertical" margin={{ left: 8, right: 8 }}>
                    <CartesianGrid horizontal={false} stroke={COLOR_REJILLA} />
                    <XAxis type="number" allowDecimals={false} tick={{ fill: COLOR_TEXTO_EJES, fontSize: 14 }} />
                    <YAxis type="category" dataKey="nombre" width={96} tick={{ fill: COLOR_TEXTO_EJES, fontSize: 14 }} />
                    <Tooltip contentStyle={ESTILO_TOOLTIP} cursor={{ fill: 'var(--color-sutil)' }} />
                    <Bar dataKey="total" name="Reportes" fill={COLOR_PRINCIPAL_GRAFICA} radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ContenedorGrafica>
              <ContenedorGrafica titulo="Reportes por día" descripcion="La demanda subió hoy a 5 reportes." periodo={periodo} alCambiarPeriodo={setPeriodo}>
                <ResponsiveContainer>
                  <LineChart data={POR_DIA} margin={{ left: -16, right: 8 }}>
                    <CartesianGrid vertical={false} stroke={COLOR_REJILLA} />
                    <XAxis dataKey="etiqueta" tick={{ fill: COLOR_TEXTO_EJES, fontSize: 14 }} />
                    <YAxis allowDecimals={false} tick={{ fill: COLOR_TEXTO_EJES, fontSize: 14 }} />
                    <Tooltip contentStyle={ESTILO_TOOLTIP} />
                    <Line dataKey="total" name="Reportes" stroke={COLOR_PRINCIPAL_GRAFICA} strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </ContenedorGrafica>
              <ContenedorGrafica titulo="Reportes por prioridad" descripcion="8 de prioridad alta, 6 media y 5 baja." periodo={periodo} alCambiarPeriodo={setPeriodo}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={POR_PRIORIDAD} dataKey="total" nameKey="nombre" innerRadius="55%" outerRadius="85%" paddingAngle={3} stroke="var(--color-superficie)">
                      {POR_PRIORIDAD.map((p) => (
                        <Cell key={p.prioridad} fill={COLORES_PRIORIDAD[p.prioridad]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={ESTILO_TOOLTIP} />
                  </PieChart>
                </ResponsiveContainer>
              </ContenedorGrafica>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <ContenedorGrafica titulo="Gráfica cargando" cargando periodo="hoy" alCambiarPeriodo={() => {}} />
              <ContenedorGrafica titulo="Gráfica vacía" vacio periodo="hoy" alCambiarPeriodo={() => {}} />
              <ContenedorGrafica titulo="Gráfica con error" error="No pudimos cargar los datos." alReintentar={() => avisos.exito('Reintentando…')} />
            </div>
          </Seccion>

          {/* ---------------- Mapa ---------------- */}
          <Seccion id="mapa" titulo="Mapa de colonias" descripcion="Solo azules. El color mide el porcentaje atendido, no cuántos reportes manda la colonia. Recórrelo con el tabulador.">
            <div className="grid gap-6 lg:grid-cols-2">
              <Grupo titulo="Con datos" className="block">
                <MapaColonias
                  titulo="Porcentaje de reportes atendidos por colonia"
                  colonias={COLONIAS_MUESTRA}
                  valores={VALORES_MAPA}
                  etiquetaValor={(v) => (v === null || v === undefined ? 'Sin datos' : `${v} % atendido`)}
                  marcas={{ c1: true }}
                  seleccionada={coloniaMapa}
                  alElegir={setColoniaMapa}
                />
              </Grupo>
              <Grupo titulo="Cargando" className="block">
                <EsqueletoMapa />
              </Grupo>
            </div>
          </Seccion>

          {/* ---------------- Sesión ---------------- */}
          <Seccion id="sesion" titulo="Acceso, panel lateral y tutorial">
            <Grupo titulo="Abrir">
              <Boton variante="secundario" onClick={() => setAcceso(true)}>
                Ver tarjeta de acceso dividida
              </Boton>
              <Boton variante="secundario" onClick={() => setPanel(true)}>
                Ver panel lateral
              </Boton>
              <Boton variante="secundario" onClick={() => setTutorial(true)}>
                Ver tutorial de bienvenida
              </Boton>
            </Grupo>
            <EsqueletoTabla filas={2} />
          </Seccion>
        </main>
      </div>

      <VentanaConfirmacion
        abierto={ventana}
        titulo="¿Turnar este reporte?"
        mensaje="¿Seguro que quieres turnar este reporte a Agua Potable?"
        textoConfirmar="Confirmar y turnar"
        cargando={enviando}
        alCancelar={() => setVentana(false)}
        alConfirmar={() => {
          setEnviando(true);
          setTimeout(() => {
            setEnviando(false);
            setVentana(false);
            avisos.exito('Reporte turnado a Agua Potable');
          }, 900);
        }}
      />
      <HojaInferior abierto={hoja} alCerrar={() => setHoja(false)} titulo="Datos de la colonia">
        <p className="text-texto-suave">En celular, los detalles se abren en una hoja desde abajo.</p>
      </HojaInferior>
      <PanelLateral
        abierto={panel}
        alCerrar={() => setPanel(false)}
        titulo="REP-2026-0014"
        subtitulo={
          <span className="flex flex-wrap gap-2">
            <InsigniaEstado estado="turnado" />
            <InsigniaCanal canal="manual" />
          </span>
        }
        pie={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Boton variante="secundario" anchoCompleto>
              Corregir
            </Boton>
            <Boton anchoCompleto icono={CircleCheck}>
              Confirmar y turnar
            </Boton>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          <p className="leading-relaxed">“Brota agua de la banqueta desde la mañana y se está desperdiciando mucha.”</p>
          <BarraConfianza porcentaje={97} palabrasClave={['agua', 'brota', 'desperdicia']} />
          <BarraConfianza porcentaje={45} palabrasClave={[]} requiereRevisionHumana />
          <CajaExplicacion prioridad="alta" explicacion="Alta porque es fuga de agua: en cualquier calle es prioridad alta." versionReglas={1} />
          <p className="flex items-center gap-2 text-texto-suave">
            <Clock className="size-4" aria-hidden="true" /> Área asignada: <span className="font-medium text-texto">Agua Potable</span>
          </p>
          <LineaTiempo eventos={EVENTOS_MUESTRA} nombresAreas={NOMBRE_AREA} />
        </div>
      </PanelLateral>
      <TutorialBienvenida
        abierto={tutorial}
        alTerminar={() => setTutorial(false)}
        pasos={[
          { titulo: '¡Bienvenida, bienvenido!', texto: 'Aquí recibes, revisas y turnas los reportes de la ciudadanía.', icono: Sparkles },
          { titulo: 'Captura un reporte', texto: 'Usa “Nuevo reporte” para registrar lo que llega por teléfono.', icono: FilePlus2 },
          { titulo: 'La IA sugiere, tú decides', texto: 'El sistema propone categoría y prioridad; tú puedes corregirlas.', icono: ShieldCheck },
          { titulo: 'Sigue cada reporte', texto: 'En la Bandeja ves en qué estado está cada uno.', icono: SquareKanban },
        ]}
      />
    </div>
  );
}
