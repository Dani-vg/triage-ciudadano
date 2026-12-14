# Catálogo de componentes — Triage Ciudadano

Entregado por el agente **Diseño UI** (fase 03) para el orquestador y los agentes de Autenticación, Dashboard, CRUD y Navegación.

- Todo se importa desde un solo lugar: `src/vista/componentes/index.js`.
- Ningún componente trae datos: todo llega por props. Los nombres de los eventos empiezan con `al…` (`alCambiar`, `alCerrar`, `alElegir`).
- Para verlos todos: `npm run dev` → `http://localhost:5173` (página de muestra, provisional hasta la fase 06).
- Capturas: `docs/capturas-ui/` (computadora claro/oscuro, tablet oscuro, celular claro).

## 1. Tokens (`src/index.css`)

Nadie escribe colores ni medidas a mano: se usan las clases de Tailwind que salen de estos tokens. El modo oscuro cambia los valores solo (clase `.oscuro` en `<html>`).

| Grupo | Clases | Claro | Uso |
| --- | --- | --- | --- |
| Principal | `primario`, `primario-hover`, `primario-texto`, `primario-suave`, `sobre-primario` | `#1E3A8A` / `#1D4ED8` | Acción principal, enlaces, menú activo |
| Superficies | `fondo`, `superficie`, `sutil`, `sutil-fuerte`, `velo` | `#F8FAFC` / `#FFFFFF` | Página, tarjetas, hover, fondo de ventanas |
| Bordes | `borde`, `borde-fuerte` | `#E2E8F0` / `#CBD5E1` | |
| Texto | `texto`, `texto-suave`, `texto-tenue` | `#0F172A` / `#475569` | Texto, ayudas |
| Mensajes | `error(-suave)`, `exito(-suave)`, `advertencia(-suave)` | rojo oscuro, verde azulado, gris pizarra | Avisos y validación. **No** son los de prioridad |
| Prioridad (solo prioridad) | `prioridad-alta/media/baja` (+ `-suave`, `-texto`) | `#DC2626` / `#F59E0B` / `#16A34A` | Insignia de prioridad y gráfica por prioridad |
| Estados | `estado-recibido`, `-clasificado`, `-validacion`, `-turnado`, `-atencion`, `-atendido`, `-cerrado` (+ `-suave`) | gris, azul claro, morado, azul, cian, verde azulado, gris oscuro | Siempre con ícono y nombre |
| Equidad (mapa) | `equidad-1` … `equidad-5`, `equidad-sin-datos`, `mapa-borde` | 5 azules de claro a oscuro | Solo el mapa |
| Gráficas | `grafica-1` … `grafica-4`, `grafica-rejilla` | 3 azules y un gris | Series de Recharts (vía `coloresGrafica.js`) |
| Acceso | `fondo-acceso` | `#E8EEF9` | Fondo de la pantalla de acceso |
| Radios | `rounded-campo` 8 px, `rounded-boton` 12 px, `rounded-tarjeta` 16 px, `rounded-acceso` 24 px | | |
| Sombras | `shadow-suave` (tarjetas), `shadow-media` (paneles y ventanas) | | |
| Medidas | `h-control`/`min-h-control` 44 px, `max-w-acceso` 1120 px, `max-w-panel`, `max-w-ventana` | | Espaciado en múltiplos de 4 px (escala de Tailwind) |
| Letra | `font-sans` = Inter (Google Fonts); `text-xs` se subió a 14 px | | Ningún texto menor a 14 px |

**Clases completas:** Tailwind solo genera las clases que ve escritas completas. No armes clases con plantillas (`` `bg-equidad-${n}` ``). Usa los mapas de `utilidades/significados.js` o escribe la clase entera.

### Animaciones (Animate CSS)

`animar('fadeIn', { rapida: true })` devuelve las clases. Duración normal: 0.45 s; rápida: 0.25 s. Todo se apaga con "reducir movimiento".

| Situación | Dónde ya está |
| --- | --- |
| Entrada de página `fadeIn` rápida | La pone quien arma la página: `className={animar('fadeIn', { rapida: true })}` |
| Panel lateral `slideInRight/OutRight` | `PanelLateral` |
| Ventana `zoomIn` | `VentanaConfirmacion` |
| Avisos `fadeInDown/fadeOutUp` | `ProveedorAvisos` |
| Error de campo `headShake` | Todos los campos, al cambiar `error` |
| Campanita `bounce` una vez | `Campanita`, cuando suben las no leídas |
| Reporte nuevo `fadeIn` | `TarjetaReporte` con `nuevo` |

## 2. Base

| Componente | Props | Estados |
| --- | --- | --- |
| `Boton` | `variante` (`principal`·`secundario`·`peligro`·`discreto`), `cargando`, `icono`, `iconoDerecha`, `anchoCompleto`, `soloIcono` (requiere `aria-label`), `disabled`, `type`, resto de `<button>` | normal, encima, presionado, foco, deshabilitado, cargando (bloquea y avisa a lectores) |
| `Tarjeta` | `as` (`section` por defecto), `className`, `children` | — |
| `CampoTexto` | `etiqueta`, `ayuda`, `error`, `requerido`, `opcional`, `id`, `inputRef`, resto de `<input>` | normal, foco, error (rojo + `headShake` + `aria-invalid`), deshabilitado |
| `CampoContrasena` | igual que `CampoTexto` (`etiqueta` = "Contraseña"); botón para mostrar/ocultar | ídem |
| `AreaTexto` | igual + `maximo` (muestra contador), `filas` | ídem |
| `Selector` | igual + `opciones` `[{ valor, etiqueta }]`, `placeholder` | ídem |
| `CampoFechaHora` | igual que `CampoTexto` (`datetime-local`) | ídem |
| `SubirFoto` | `valor` (File o null), `alCambiar(file\|null)`, `etiqueta`, `ayuda`, `error`, `opcional`, `disabled` | vacío, con vista previa (nombre, tamaño, quitar), error |
| `CampoBase` | envoltorio de etiqueta/ayuda/error para campos propios | — |
| `InsigniaPrioridad` | `prioridad` (`alta`·`media`·`baja`·null → "Sin prioridad") | ícono + nombre |
| `InsigniaEstado` | `estado` (los 7 del dominio) | ícono + nombre |
| `InsigniaCanal` | `canal` (`whatsapp`·`messenger`·`llamada`·`manual`) | ícono + nombre |
| `Pestanas` | `pestanas` `[{ id, etiqueta, contador? }]`, `activa`, `alCambiar(id)`, `etiqueta`, `idPanel` | activa, foco; flechas del teclado |
| `HojaInferior` | `abierto`, `alCerrar`, `titulo`, `children` | sube desde abajo; Esc y clic fuera cierran; atrapa el foco |
| `VentanaConfirmacion` | `abierto`, `titulo`, `mensaje`, `textoConfirmar`, `textoCancelar`, `variante` (`principal`·`peligro`), `cargando`, `alConfirmar`, `alCancelar`, `children` | abierta, enviando; Esc cancela |
| `ProveedorAvisos` + `useAvisos()` | envolver la app una vez; `avisos.exito(msg, titulo?)`, `.error(...)` (7 s), `.advertencia(...)`, `.mostrar({ tipo, titulo, mensaje, duracion })` | se van solos; se pueden cerrar |
| `AvisoConexion` | `estado` (`'sinConexion'`·`'reconectando'`·null), `pendientes` | oculto en línea |
| `EstadoVacio` | `titulo`, `mensaje`, `accion` (nodo), `compacto` | — |
| `Esqueleto`, `EsqueletoTarjeta`, `EsqueletoTabla` (`filas`, `columnas`), `EsqueletoGrafica`, `EsqueletoMapa` | `className` | pulso gris |

## 3. Reportes

| Componente | Props | Notas |
| --- | --- | --- |
| `TarjetaReporte` | `reporte`, `nombreColonia`, `nombreCategoria` (si no, usa el nombre del dominio), `alAbrir`, `acciones` (nodo), `nuevo` (`fadeIn`), `ocultarEstado` | folio, categoría, colonia, prioridad, estado y "hace 2 horas" |
| `Tabla` | `columnas` `[{ id, titulo, ordenable?, render(fila) }]`, `filas`, `claveFila`, `titulo` (para lectores), `orden` `{ campo, direccion }`, `alOrdenar(campo, direccion)`, `alElegirFila`, `renderTarjeta` (celular), `cargando`, `vacio` (nodo), `error` (texto), `paginacion` `{ pagina, total, porPagina, alCambiar }` | ordena con `aria-sort`; en celular se vuelve lista de tarjetas |
| `Paginacion` | `pagina`, `total`, `porPagina`, `alCambiar` | |
| `TableroKanban` | `elementos`, `columnas` (por defecto los 7 estados), `columnaDe`, `renderTarjeta`, `etiquetaDe`, `puedeMover(el, destino) → { permitido, razon }`, `alMover(el, destino)`, `alRechazar(razon, el)`, `cargando`, `textoColumnaVacia` | al arrastrar marca columnas permitidas y bloqueadas; si no se permite, la tarjeta regresa y se llama a `alRechazar`. Teclado: botón de agarre + flechas. Celular: pestañas + "Cambiar estado" en hoja inferior. Pasar `evaluarTransicion` del dominio en `puedeMover` |
| `PanelLateral` | `abierto`, `alCerrar`, `titulo`, `subtitulo`, `children`, `pie` (acciones) | desde la derecha; Esc cierra; atrapa el foco |
| `LineaTiempo` | `eventos` (entidad Evento), `nombresAreas` `{ id: nombre }` | quién (IA o persona), cuándo y por qué |
| `FiltrosChips` | `filtros` `[{ id, etiqueta, opciones: [{ valor, etiqueta }], valor }]`, `alCambiar(id, valor\|null)`, `alLimpiar` | chip activo muestra su valor; "Limpiar filtros" |
| `BuscadorColonias` | `colonias` `[{ id, nombre }]`, `valor` (id), `alCambiar(id\|null)`, `alSalir`, `etiqueta`, `ayuda`, `error`, `requerido`, `disabled` | combobox con sugerencias y flechas |
| `BarraConfianza` | `porcentaje`, `palabrasClave`, `requiereRevisionHumana` | |
| `CajaExplicacion` | `prioridad`, `explicacion`, `versionReglas` | "¿Por qué esta prioridad?" |
| `TablaReglas` | `filas` `[{ categoria, tipoVia, prioridad, requiereRevisionHumana }]`, `categorias` `[{ id, nombre }]`, `editable`, `alCambiar(filas)`, `errores` (`'filas.N.campo'`) | lectura o edición; nunca muestra código |

## 4. Indicadores

| Componente | Props | Notas |
| --- | --- | --- |
| `TarjetaIndicador` | `titulo`, `valor`, `contexto`, `icono`, `cargando` | |
| `MedidorMeta` | `titulo`, `valor`, `meta`, `sentido` (`'menor'` = menos es mejor, `'mayor'`), `unidad`, `textoMeta`, `cargando` | azul si se cumple, gris si no; marca de la meta. Nunca colores de prioridad |
| `ContenedorGrafica` | `titulo`, `descripcion` (texto para lectores), `periodo`, `alCambiarPeriodo`, `cargando`, `vacio`, `textoVacio`, `error`, `alReintentar`, `children` (gráfica de Recharts en `ResponsiveContainer`) | |
| `SelectorPeriodo` | `valor`, `alCambiar`, `periodos`, `etiqueta` | Hoy · 7 días · 30 días |
| Colores de gráficas | `COLORES_SERIES`, `COLOR_PRINCIPAL_GRAFICA`, `COLORES_PRIORIDAD` (solo la gráfica por prioridad), `COLOR_REJILLA`, `COLOR_TEXTO_EJES`, `ESTILO_TOOLTIP` | cambian solos con el modo oscuro |
| `MapaColonias` | `colonias` `[{ id, nombre, forma }]` (path SVG en lienzo 400×300), `valores` `{ id: 0–100 \| null }`, `etiquetaValor(v)`, `marcas` `{ id: true }`, `textoMarca`, `seleccionada`, `alElegir(id)`, `titulo`, `leyenda` `{ menor, mayor }`, `cargando` | 5 azules + "sin datos"; tabulador recorre colonias y Enter elige; nombre y valor al enfocar o tocar |

## 5. Navegación y sesión

| Componente | Props | Notas |
| --- | --- | --- |
| `TarjetaAccesoDividida` | `formulario` (nodo), `imagen` (URL) | dos paneles en computadora; solo formulario en tablet y celular; la imagen se recorta sin deformarse |
| `Logotipo` | `compacto` | |
| `MenuLateral` | `elementos` `[{ id, etiqueta, icono, href, activo, contador? }]` o `grupos` `[{ id, titulo, elementos }]` (fase 06), `elementosPie` (opciones fijas al pie, también encogido), `encogido`, `alAlternar`, `abiertoMovil`, `alCerrarMovil`, `Enlace` (componente que recibe `href`; con React Router: `({ href, ...p }) => <NavLink to={href} {...p} />`), `pie` | ancho, encogido (nombre al enfocar) y panel de celular |
| `BuscadorGlobal` | `alBuscar(texto) → Promise<[{ id, titulo, resultados: [{ id, titulo, subtitulo?, icono? }] }]>`, `alElegir(resultado)`, `placeholder`, `textoVacio`, `alVerTodos(texto)` (fase 06) | `Ctrl + K`, espera 250 ms entre teclas, flechas y Enter; en celular es una lupa y abre a todo lo ancho; al cerrar se borra el texto |
| `MigasPan` | `elementos` `[{ etiqueta, href? }]`, `Enlace` | el último es la página actual |
| `BotonModoOscuro` / `useModoOscuro()` / `cambiarModoOscuro(bool)` | — | se recuerda en `localStorage` (`triage.modoOscuro`) |
| `Campanita` | `notificaciones` (entidad Notificación), `alElegir(n)`, `alMarcarTodas` | contador, lista, `bounce` una vez |
| `TutorialBienvenida` | `abierto`, `pasos` `[{ titulo, texto, icono }]` (4 o 5), `alTerminar` | Saltar · Anterior · Siguiente · Empezar. Quien lo usa decide cuándo es "la primera vez" |

## 6. Utilidades

`unir(...clases)`, `animar(nombre, { rapida })`, `usePresencia(abierto, ms)`, `tiempoRelativo(fecha)`, `fechaLegible(fecha)`, `tamanoArchivo(bytes)`, `ICONO_ESTADO`, `ICONO_CANAL`, `ICONO_PRIORIDAD`.

## Cambios hechos por otros agentes, aprobados por el orquestador (fase 07)

QA encontró que estos cambios a componentes de diseño los hicieron otros agentes, en lugar de pedirlos (defectos 6, 7, 8
y 12 de `QA_REPORTE.md`). El orquestador revisó cada uno, los aprueba tal como están y desde ahora son de Diseño UI.

| Cambio | Lo hizo | Por qué se aprueba |
|---|---|---|
| `base/ErrorCarga.jsx` (nuevo); `TarjetaIndicador`, `MedidorMeta` y `ContenedorGrafica` aceptan `error`, `alReintentar` y `textoVacio` | Dashboard | El estado de error con "Volver a intentar" lo exige el estándar de calidad, y faltaba un bloque común |
| `Tabla`: `error` en texto + `alReintentar` | CRUD | El mismo estándar en las listas |
| `CampoBase`: la sacudida del error ya no vuelve a montar el campo | CRUD | Corrige un defecto: al guardar con errores, el foco no llegaba al primer campo |
| `CampoContrasena` acepta `opcional` | CRUD | Igual que los demás campos |
| `LineaTiempo` exporta `describirEvento` | CRUD | La Bitácora describe los cambios con el mismo texto |
| `index.css`: oculta el botón propio de Edge para ver la contraseña | CRUD | Aparecían dos ojos en el campo |
| `MenuLateral`: `grupos` y `elementosPie` | Navegación | Los grupos y el pie los pide 06-navegacion |
| `BuscadorGlobal`: versión de celular, `textoVacio`, `alVerTodos` y borrar el texto al cerrar | Navegación | Lo pide 06-navegacion |
| `utilidades/foco.js`: `useAtraparFoco` devuelve una ref de función | Navegación | Corrige un defecto: el foco no entraba a ventanas y paneles con animación |
| `public/favicon.svg` y su enlace en `index.html` | Diseño UI (archivos del Arquitecto) | Quitaba un error 404 de la consola; el Arquitecto lo adopta |

Además, `paginas/reportes/comunes/useReporteAbierto.js` y el parámetro `?texto=` de Reportes los agregó Navegación en el
espacio de CRUD. Se aprueban y quedan a cargo de CRUD.
