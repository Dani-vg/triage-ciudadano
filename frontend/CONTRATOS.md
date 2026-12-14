# Contratos vigentes — Triage Ciudadano (fase 1, Arquitecto)

Resumen para el orquestador y los demás agentes. El detalle está en el código (`src/modelo`).

## Cómo se usan desde las pantallas

```js
import { casosUso } from '../controlador/index.js';          // ruta relativa según la carpeta
const { listarReportes, validarReporte } = casosUso();
```

- Las pantallas **nunca** importan nada de `src/modelo/datos`.
- Pueden importar de `src/modelo`: constantes y nombres en español (`NOMBRE_ESTADO`, `NOMBRE_CATEGORIA`…),
  reglas de campos (`validarCampoNuevoReporte`, `validarCampoUsuario`…), la tabla de transiciones
  (`estadosPermitidos`, `evaluarTransicion`) y los errores (`ErrorValidacion`…).
- Todos los casos de uso son `async` (salvo `suscribirseCambios` y `observarConexion`, que devuelven la función para cancelar).

## Árbol por capas

```
src/
├── modelo/             entidades/ reglas/ errores/ repositorios/   (no importa nada de afuera)
│   └── datos/          simulados/ almacenamiento/ (http/ lo crea el integrador API)
├── controlador/        casos-uso/ (uno por acción) + index.js + contenedor.js + contexto/ + hooks/
├── vista/              componentes/ layouts/ paginas/ rutas/
├── main.jsx            arranque: contenedor -> configurarAplicacion
├── App.jsx             PROVISIONAL, lo reemplaza Navegación
└── index.css           mínimo (solo Tailwind), lo completa Diseño UI
```

## Entidades (todos los `id` son texto)

| Entidad | Campos |
| --- | --- |
| reporte | id, folio (`REP-2026-0001`), canal, fechaReporte, descripcion, coloniaId, viaId, referencia, contacto `{nombre, telefono}`, foto `{nombre, tipo, tamano, url?}`, categoria, prioridad, estado, areaId, confianzaIA (0–100), palabrasClave, requiereRevisionHumana, explicacionPrioridad, versionReglas |
| evento | id, reporteId, tipo (`clasificacion`, `correccion`, `validacion`, `turno`, `cambioEstado`, `reasignacion`), autor `{tipo: 'ia'\|'persona', id, nombre}`, fecha, motivo, campo, valorAnterior, valorNuevo |
| usuario | id, nombre, usuario, rol, areaId, activo, tutorialVisto (nunca lleva contraseña) |
| colonia | id, nombre, activa, forma (trazo SVG en un lienzo de 400 × 300: `LIENZO_MAPA`) |
| via | id, nombre, coloniaId, tipo (`primaria`\|`secundaria`), activa |
| categoria | id (`bache`, `fugaAgua`, `alumbrado`, `basura`, `drenaje`, `otro`), nombre, areaId, activa |
| area | id, nombre, activa |
| termino (jerga) | id, termino, equivalente, activa |
| regla | versión `{version, descripcion, fecha, autor, vigente, filas: [{categoria, tipoVia, prioridad, requiereRevisionHumana}]}` |
| notificacion | id, areaDestino, folio, categoria, ubicacion, descripcion, prioridad, fecha, canal, leida |

Un reporte en estado `recibido` tiene `categoria` y `prioridad` en `null` (la IA aún no lo clasifica).

## Estados y transiciones (`modelo/reglas/transiciones.js`)

| De | A | Quién | Condición |
| --- | --- | --- | --- |
| recibido | clasificado | La IA | Siempre |
| clasificado | turnado | La IA | Prioridad no alta y sin "requiere revisión humana" |
| clasificado | pendienteValidacion | La IA | Prioridad alta |
| clasificado | turnado | Capturista, supervisor o administrador | Requiere revisión humana y no es alta (y tiene área) |
| pendienteValidacion | turnado | Supervisor o administrador | Siempre lo confirma una persona |
| turnado | enAtencion | Responsable del área | Solo de su área |
| enAtencion | atendido | Responsable del área | Solo de su área |
| atendido | cerrado | Supervisor o administrador | Siempre |

- `evaluarTransicion(reporte, destino, usuario)` → `{ permitido, razon }` (la razón ya viene en español sencillo).
- `estadosPermitidos(reporte, usuario)` → destinos posibles (para la Bandeja y el botón "Cambiar estado").
- Corregir y reasignar: capturista, supervisor o administrador, mientras no esté cerrado, con motivo (`evaluarCorreccion`).
- Si una persona corrige a prioridad **alta** un reporte `clasificado`, pasa a `pendienteValidacion`.

## Casos de uso (`casosUso()`)

| Grupo | Casos de uso |
| --- | --- |
| Sesión | iniciarSesion(usuario, contrasena), restaurarSesion(), cerrarSesion(), marcarTutorialVisto() |
| Reportes | listarReportes(filtros, pagina), buscarReportes(texto, limite), obtenerReporte(id), crearReporte(datos), corregirReporte(id, cambios, motivo), cambiarEstadoReporte(id, estado, nota), turnarReporte(id), validarReporte(id), reasignarReporte(id, areaId, motivo), solicitarReasignacion(id, motivo), verHistorialReporte(id) |
| Búsqueda | buscarGlobal(texto, limite) → `{ reportes, colonias }` (las páginas las agrega Navegación) |
| Usuarios | listarUsuarios(filtros), obtenerUsuario(id), crearUsuario(datos), editarUsuario(id, datos), cambiarContrasena(id, contrasena), desactivarUsuario(id) |
| Catálogos | listarCatalogo(tipo, busqueda), crearElementoCatalogo(tipo, datos), editarElementoCatalogo(tipo, id, datos), desactivarElementoCatalogo(tipo, id) |
| Reglas | verReglasVigentes(), listarVersionesReglas(), crearVersionReglas(filas, descripcion), probarRegla(categoria, tipoVia), activarVersionReglas(version) |
| Bitácora | listarBitacora(filtros, pagina) |
| Notificaciones | listarNotificaciones(), marcarNotificacionLeida(id), marcarTodasLeidas() |
| Tiempo real | suscribirseCambios(alRecibir) → cancelar; observarConexion(alCambiar) → cancelar |
| Sin conexión | contarPendientes(), listarPendientes(), sincronizarPendientes() |
| Indicadores | verResumen(periodo), verTiempoTurnado(periodo), verAutomatizacion(periodo), verReportesPorCategoria(periodo), verReportesPorPrioridad(periodo), verReportesPorDia(periodo), verEquidad(periodo, categoria) |

Periodos: `'hoy' | '7d' | '30d'`.

## Contratos de repositorio (`modelo/repositorios`)

| Repositorio | Métodos |
| --- | --- |
| sesion | iniciar, restaurar, cerrar, marcarTutorialVisto |
| reportes | listar, buscar, obtener, crear, corregir, cambiarEstado, turnar, validar, reasignar, solicitarReasignacion, historial |
| usuarios | listar, obtener, crear, editar, cambiarContrasena, desactivar |
| catalogos | listar, crear, editar, desactivar (tipo: colonias, vias, categorias, areas, jerga) |
| reglas | vigente, versiones, crearVersion, probar, activar |
| bitacora | listar |
| notificaciones | listar, marcarLeida, marcarTodas |
| eventos | suscribirse, estadoConexion (eventos: reporteNuevo, reporteCambio, validacionNueva, notificacionNueva) |
| pendientes | contar, listar, sincronizar |
| indicadores | resumen, tiempoTurnado, automatizacion, porCategoria, porPrioridad, tendencia, equidad |

- Listas paginadas: `{ elementos, total, pagina, porPagina }` (10 por página si no se indica `porPagina`).
- `reportes.crear` → `{ reporte }` o `{ pendiente: true, idLocal }` sin conexión.
- `reportes.listar` filtros: `fechaDesde, fechaHasta, coloniaId, prioridad, estado, areaId, texto, porPagina, orden, direccion`.
- El responsable de área solo recibe reportes, notificaciones y eventos de su área.

### Indicadores

| Indicador | Respuesta |
| --- | --- |
| resumen | `{ reportesHoy, porValidar, enAtencion, atendidosSemana }` |
| tiempoTurnado | `{ promedioHoras, metaHoras: 4, cumpleMeta, totalTurnados }` |
| automatizacion | `{ porcentaje, meta: 90, cumpleMeta, total }` (automático = la IA lo clasificó sin corrección ni revisión humana) |
| porCategoria | `[{ categoria, nombre, total }]` |
| porPrioridad | `[{ prioridad, nombre, total }]` |
| tendencia | `[{ fecha: 'AAAA-MM-DD', etiqueta: '12 dic', total }]` (un punto por día) |
| equidad | `[{ coloniaId, nombre, recibidos, atendidos, porcentajeAtendido, tiempoPromedioHoras, pocosReportes, categoriasFrecuentes }]` |

`equidad` no se pondera por volumen. `pocosReportes` = menos de la mitad del promedio de reportes por colonia (solo si el promedio es 2 o más).

## Errores (`modelo/errores`)

`ErrorNegocio` (general, con `message` listo para mostrar), `ErrorValidacion` (`detalles: [{campo, mensaje}]` y `porCampo`),
`ErrorNoEncontrado`, `ErrorPermiso`, `ErrorSesion` (`motivo`: `vencida` | `credenciales` | `inactivo`), `ErrorConexion`.

## Usuarios de prueba (contraseña de todos: `triage2026`)

| Usuario | Rol | Nombre |
| --- | --- | --- |
| admin | administrador | Laura Méndez |
| supervisor | supervisor | Jorge Ramírez |
| capturista | capturista | Ana Torres |
| responsable | responsableArea (Agua Potable) | Miguel Hernández |
| auditor | auditor | Patricia Ruiz |

## Datos simulados: comportamiento

- Tardan entre 150 y 450 ms en responder (se ven los estados de carga).
- Vuelven a su estado inicial al recargar la página; la sesión (solo id y rol) sí se conserva en la pestaña.
- Un reporte nuevo se clasifica 2.5 s después de crearse (llegan los eventos `reporteCambio` / `validacionNueva`).
- Con alguien escuchando `suscribirseCambios`, cada 90 s llega un reporte nuevo por WhatsApp, Messenger o llamada (máximo 6).
- Sin conexión (herramientas del navegador → "Sin conexión", o en la consola `triageSimulados.simularConexion(false)`):
  crear un reporte lo deja pendiente; lo demás responde `ErrorConexion`. Al volver la conexión los pendientes se envían solos.

## Cambiar de datos simulados a una API

1. El integrador API crea `src/modelo/datos/http/index.js` exportando `crearRepositoriosHttp()` con los mismos contratos.
2. En `.env` (o `.env.local`) cambiar `VITE_FUENTE_DATOS=simulados` por `VITE_FUENTE_DATOS=api`.
3. No se toca ninguna pantalla ni caso de uso. `verificarRepositorios` avisa si falta algún método.
