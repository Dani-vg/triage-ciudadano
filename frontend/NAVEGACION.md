# Navegación (fase 06)

Esta fase une todas las pantallas:
- Los dos layouts y la tabla de rutas con sus guardias.
- El menú lateral por rol, la barra superior, el buscador global y las migas de pan.
- Configuración y las páginas de error.

Código:
- `src/App.jsx`: las rutas.
- `src/vista/layouts/`:
  - `LayoutPrincipal.jsx`: el layout principal.
  - `BarraSuperior.jsx`: la barra superior.
  - `BuscadorPrincipal.jsx`: el buscador global.
  - `useNotificaciones.js`: las notificaciones de la campanita.
  - `useConexion.js`: el estado de la conexión para el aviso "Sin conexión / Reconectando…".
  - `LimiteErrores.jsx`: atrapa errores inesperados y muestra "Algo salió mal".
- `src/vista/rutas/menu.js`: el menú, las migas de pan y dónde se abre un reporte.
- `src/vista/paginas/errores/PaginasError.jsx`: "No encontramos esta página" y "Algo salió mal".
- `src/vista/paginas/configuracion/`: la página de Configuración.

## Una sola tabla

El menú y las rutas salen de `PANTALLAS` (`contexto/sesion/permisos.js`), la tabla de permisos de Autenticación. Cada
archivo agrega solo lo suyo:
- `menu.js` dice en qué grupo va cada pantalla y con qué ícono.
- `App.jsx` dice qué página dibuja cada una.

Una prueba comprueba que cada pantalla de la tabla aparezca en el menú exactamente una vez y tenga ícono.

## Rutas

| Ruta | Pantalla | Guardias | Quién entra |
|---|---|---|---|
| `/acceso` | Inicio de sesión (layout público) | `SoloInvitados` | Público |
| `/` | Inicio | `RequiereSesion` → `RequiereRol(inicio)`; el responsable de área va a `/bandeja` | Administrador, supervisor, capturista, auditor |
| `/reportes/nuevo` | Nuevo reporte | `RequiereSesion` → `RequiereRol(nuevoReporte)` | Administrador, capturista |
| `/bandeja` | Bandeja | `RequiereSesion` → `RequiereRol(bandeja)` | Administrador, supervisor, capturista, responsable de área |
| `/validaciones` | Validaciones | `RequiereSesion` → `RequiereRol(validaciones)` | Administrador, supervisor |
| `/reportes` | Reportes | `RequiereSesion` → `RequiereRol(reportes)` | Administrador, supervisor, capturista, auditor |
| `/mapa` | Mapa | `RequiereSesion` → `RequiereRol(mapa)` | Administrador, supervisor, auditor |
| `/catalogos` | Catálogos | `RequiereSesion` → `RequiereRol(catalogos)` | Administrador |
| `/reglas` | Reglas | `RequiereSesion` → `RequiereRol(reglas)` | Administrador (edita), supervisor y auditor (ven) |
| `/bitacora` | Bitácora | `RequiereSesion` → `RequiereRol(bitacora)` | Administrador, supervisor, auditor |
| `/usuarios` | Usuarios | `RequiereSesion` → `RequiereRol(usuarios)` | Administrador |
| `/configuracion` | Configuración | `RequiereSesion` → `RequiereRol(configuracion)` | Todos |
| cualquier otra | "No encontramos esta página" | `RequiereSesion` | Quien haya entrado |

- **Sin sesión:** cualquier ruta lleva a `/acceso`, y después de entrar la persona vuelve a la página que pidió si su rol puede verla.
- **Ruta prohibida escrita a mano:** muestra "No tienes acceso a esta sección" dentro del layout, sin cambiar la dirección.
- **Reporte abierto:** Reportes, Bandeja y Validaciones guardan en la dirección qué reporte tienen abierto (`?reporte=<id>`). Así el
  buscador y la campanita pueden abrirlo, las migas de pan muestran su folio y "Atrás" cierra el panel.
- **Búsqueda desde el buscador:** Reportes acepta `?texto=…`, que es lo que manda "Ver todos los resultados".
- **`/muestra`:** la muestra de componentes de la fase 03 solo existe en desarrollo (`npm run dev`) y no aparece en el menú.

## Menú que ve cada rol

| Rol | Trabajo diario | Análisis | Administración | Al pie |
|---|---|---|---|---|
| Administrador | Inicio, Nuevo reporte, Bandeja, Validaciones, Reportes | Mapa | Catálogos, Reglas, Bitácora, Usuarios | Configuración |
| Supervisor | Inicio, Bandeja, Validaciones, Reportes | Mapa | Reglas, Bitácora | Configuración |
| Capturista | Inicio, Nuevo reporte, Bandeja, Reportes | — | — | Configuración |
| Responsable de área | Bandeja | — | — | Configuración |
| Auditor | Inicio, Reportes | Mapa | Reglas, Bitácora | Configuración |

Un grupo sin opciones no se muestra.

**Encoger el menú:** un botón al pie lo deja solo con íconos y la elección se recuerda (`localStorage`, clave
`triage.menuEncogido`). Encogido, cada ícono muestra su nombre al pasar el cursor o al enfocarlo con el teclado.

**Celular y tablet (menos de 1024 px):** el menú se esconde y se abre con la hamburguesa como panel encima de la pantalla.
Elegir una opción navega y lo cierra.

## Barra superior

Tiene seis elementos, de izquierda a derecha:
1. La hamburguesa (solo en celular y tablet) y las migas de pan.
2. El buscador.
3. La campanita.
4. El botón de modo oscuro.
5. El nombre y rol de la persona, con un menú pequeño que lleva a Configuración.
6. **Salir**, que primero pregunta "¿Seguro que quieres salir?".

En celular:
- El buscador se vuelve una lupa y se abre a todo lo ancho.
- La persona se reduce a su ícono.
- Salir queda solo con su ícono.
- Las migas se ocultan, porque cada página ya muestra su título.

La campanita carga las notificaciones al entrar. Las nuevas llegan solas y la campanita rebota una vez. Al elegir una
notificación se busca el reporte por su folio y se abre su panel.

## Buscador global
- **Cómo se abre:** con un clic o con `Ctrl + K` (`Cmd + K` en Mac).
- **Qué busca:**
  - Reportes por folio, colonia y texto de la descripción, con el caso de uso `buscarGlobal`.
  - Páginas del sistema, solo las que el rol puede abrir.
- **Resultados:** en dos grupos, Reportes y Páginas, con 5 como máximo por grupo. Cada reporte muestra folio, categoría,
  colonia y estado.
- **Al elegir un reporte:** se abre su panel en Reportes. El responsable de área solo encuentra reportes de su área (lo
  filtra el repositorio) y los abre en su Bandeja.
- **"Ver todos los resultados":** lleva a Reportes con la búsqueda aplicada. No aparece para el responsable de área, que no
  puede entrar a Reportes.
- **Sin resultados:** "No encontramos nada con eso. Prueba con el folio o la colonia".

## Configuración y páginas de error
- **Configuración** tiene dos bloques:
  - **Mi cuenta:** nombre, usuario y rol, solo para consulta.
  - **Apariencia:** claro u oscuro.
- **No encontramos esta página:** aparece en cualquier ruta inexistente, con "Volver al inicio", que lleva al destino del rol.
- **No tienes acceso a esta sección:** la entrega la guardia de Autenticación y se ve dentro del layout.
- **Algo salió mal:** `LimiteErrores` atrapa cualquier error al dibujar y ofrece "Volver a intentar". Hay uno alrededor del
  contenido, que se reinicia al cambiar de página, y otro alrededor de toda la aplicación. Nunca queda la pantalla en blanco.

## Aviso de conexión
Cuando no hay internet, debajo de la barra superior aparece el aviso de Diseño UI: "Sin conexión: tus reportes se guardan y
se enviarán solos", con cuántos faltan por enviar. Al volver la conexión dice "Reconectando…" hasta que se envía el último
pendiente, y luego desaparece. Usa los casos de uso `observarConexion` y `contarPendientes`.

## Qué se monta una sola vez
- **Menú y barra superior:** viven en `LayoutPrincipal`, y cada página se dibuja en su `<Outlet />`. Al cambiar de página
  solo cambia el contenido; la prueba lo comprueba.
- **Aviso de inactividad:** lo monta `ProveedorSesion`.
- **Tutorial de bienvenida:** lo monta `RequiereSesion`, alrededor del layout.
- **Avisos flotantes:** los monta `ProveedorAvisos`, alrededor de todo.

Al cambiar de página, la vista vuelve arriba y el foco pasa al contenido. También hay un enlace oculto "Saltar al
contenido" para quien navega con teclado.

## Ajustes a componentes de la fase 03
- `MenuLateral`:
  - Acepta `grupos` (con título) y `elementosPie`, que se ven también con el menú encogido.
  - Encogido, el menú ya no recorta el nombre de cada ícono.
- `BuscadorGlobal`:
  - Acepta `textoVacio` y `alVerTodos`.
  - En celular es una lupa y se abre a todo lo ancho.
  - Al cerrarlo se borra el texto.
- `useAtraparFoco`:
  - **Problema:** el foco no entraba a ventanas y paneles que aparecen con animación (buscador, panel lateral, confirmaciones,
    menú de celular). El contenedor todavía no existía cuando el hook intentaba enfocar.
  - **Arreglo:** ahora devuelve una ref de función y espera a que el contenedor exista.

## Cómo probar
`npm run dev`. Todos los usuarios usan la contraseña `triage2026`.
- Entra con cada usuario y revisa su menú.
  - Escribe a mano una ruta prohibida, por ejemplo `/usuarios` con el capturista.
  - Escribe una ruta que no existe, por ejemplo `/hola`.
- Encoge el menú, recarga y recorre los íconos con Tab.
- Busca con `Ctrl + K`:
  - `REP-2026-0001` y Enter.
  - `esperanza`.
  - `inundando`.
  - `usuar`.
  - `centro` → "Ver todos los resultados".
  - `zzqq`.
- Abre la campanita, elige un aviso y usa "Marcar todo como leído".
- Ve a Configuración desde tu nombre y cambia la apariencia.
- Toca "Salir", cancela y luego confirma.
- Pon el navegador en celular (390 px): abre la hamburguesa y luego la lupa.

Capturas en `docs/capturas-navegacion/`: computadora con el menú abierto y encogido, tablet y celular, en claro y oscuro.
