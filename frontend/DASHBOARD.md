# Dashboard — entrega de la fase 04

Entregado por el agente **Dashboard**.

- **Código:**
  - `src/vista/paginas/inicio/PaginaInicio.jsx`
  - `src/vista/paginas/inicio/useConsulta.js` (el gancho que carga datos con sus estados de cargando, error y reintento)
  - `src/vista/paginas/mapa/PaginaMapa.jsx`
- **Capturas** y resultado de la prueba en el navegador: `docs/capturas-dashboard/`.
- **Rutas:** `/` (Inicio) y `/mapa` (Mapa). Se dibujan dentro del layout de Navegación (ver `NAVEGACION.md`). Las pantallas no traen barra ni menú propios.
- **Casos de uso:** todo se pide con `useCasosUso()`. Así, si la sesión vence mientras se carga un dato, la persona regresa al acceso.

## Inicio: seis tarjetas

| Tarjeta | Componente | Caso de uso | Dato |
| --- | --- | --- | --- |
| Reportes de hoy | `TarjetaIndicador` | `verResumen('hoy')` | `reportesHoy` |
| Por validar | `TarjetaIndicador` | `verResumen('hoy')` | `porValidar` |
| En atención | `TarjetaIndicador` | `verResumen('hoy')` | `enAtencion` |
| Atendidos esta semana | `TarjetaIndicador` | `verResumen('hoy')` | `atendidosSemana` |
| Tiempo promedio de turnado | `MedidorMeta` (sentido "menor") | `verTiempoTurnado('7d')` | `promedioHoras` contra `metaHoras` (4 h) |
| Atendidos sin ayuda | `MedidorMeta` (sentido "mayor") | `verAutomatizacion('7d')` | `porcentaje` contra `meta` (90 %) |

Las cuatro primeras salen de una sola consulta. La cuadrícula pone 6 tarjetas por fila en computadora, 3 en tablet y 1 en celular.

## Inicio: tres gráficas

Cada gráfica tiene su propio filtro de periodo (Hoy · 7 días · 30 días). Empiezan en 7 días.

| Gráfica | Tipo | Caso de uso | Colores |
| --- | --- | --- | --- |
| Reportes por categoría | Barras horizontales, de mayor a menor | `verReportesPorCategoria(periodo)` | Azul |
| Reportes por día | Línea, un punto por día | `verReportesPorDia(periodo)` | Azul |
| Reportes por prioridad | Dona, más una lista con ícono, nombre y número | `verReportesPorPrioridad(periodo)` | Rojo, ámbar y verde (la única gráfica que los usa) |

Cada gráfica trae una descripción en texto para lectores de pantalla, con todos sus valores.

## Mapa

- **Datos:**
  - Las formas de las colonias salen de `listarCatalogo('colonias')`.
  - Los nombres de las categorías salen de `listarCatalogo('categorias')`.
  - Los datos por colonia salen de `verEquidad(periodo, categoria)`.
- **Color de cada colonia:**
  - Es el `porcentajeAtendido` que entrega `verEquidad`: el porcentaje de los reportes de esa colonia que ya están atendidos o cerrados.
  - Se pinta con 5 azules: 0–19 %, 20–39 %, 40–59 %, 60–79 % y 80–100 %.
  - Una colonia sin reportes en el periodo se pinta en gris ("Sin datos").
  - Como es un porcentaje, **no depende de cuántos reportes manda la colonia**: una que manda 2 y tiene 2 atendidos se pinta igual que una que manda 20 y tiene 20 atendidos.
  - El `tiempoPromedioHoras` no cambia el color, pero se muestra al enfocar o tocar la colonia y en su panel.
- **Posible subreporte:** si `verEquidad` marca `pocosReportes`, la colonia lleva la marca "!" con el texto "Pocos reportes: revisa si tiene poca conectividad".
- **Al elegir una colonia** (clic, toque, o Enter con el tabulador) se abre su panel con los reportes recibidos, los atendidos, el porcentaje atendido, el tiempo promedio de atención y las 3 categorías más frecuentes. En computadora es un panel lateral; en celular y tablet vertical, una hoja desde abajo.
- **Filtros:** chips de periodo (empieza en 30 días) y de categoría, con "Limpiar filtros".

## Estados

| Elemento | Cargando | Vacío | Error |
| --- | --- | --- | --- |
| Tarjetas | Esqueleto | 0 con un texto positivo ("Nada pendiente. ¡Buen trabajo!") | "No pudimos cargar este número." + Volver a intentar |
| Medidores | Esqueleto | "—" y "Sin turnados en 7 días" / "Sin reportes en 7 días" | ídem |
| Gráficas | Esqueleto | "Todavía no hay reportes en este periodo" | El mensaje del error + Volver a intentar |
| Mapa | Esqueleto del mapa | "Todavía no hay reportes en este periodo" | El mensaje del error + Volver a intentar |

## Cambios a la librería de diseño (resueltos por el orquestador)

- **Nuevo `ErrorCarga`** (en `base/`): bloque de error con "Volver a intentar". Ahora lo usan `ContenedorGrafica`, `TarjetaIndicador` y `MedidorMeta`.
- **`TarjetaIndicador` y `MedidorMeta`:** se les agregaron `error` y `alReintentar`, porque el agente pide estado de error en cada tarjeta. `MedidorMeta` también recibe ahora `textoVacio`.
- **El botón de reintentar** pasó de "Intentar de nuevo" a "Volver a intentar", el texto que pide este agente.

## Resultado de la prueba en el navegador

18 de 18 comprobaciones bien y sin errores en la consola:
- capturista: entra al Inicio, no entra al Mapa;
- auditor y supervisor: entran a los dos;
- el Inicio tiene exactamente 6 tarjetas y 3 gráficas, con las metas de 4 h y 90 %;
- con 30 días la gráfica por día tiene 30 puntos;
- sin conexión aparece "Volver a intentar", y al volver la conexión recarga;
- el mapa no usa rojo, ámbar ni verde;
- el panel de la colonia se abre;
- el filtro de categoría funciona;
- en celular los datos se abren en una hoja desde abajo.
