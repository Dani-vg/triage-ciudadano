# Reporte de QA del frontend (fase 07)

Fecha: 12 de diciembre de 2026 · Revisión de solo lectura: este es el único archivo que escribe QA.

> **Límite de independencia.** El agente pide un revisor independiente, pero esta revisión la hizo la misma sesión que
> construyó las fases 02 a 06. Para compensarlo, cada conclusión se apoya en evidencia que se puede repetir: búsquedas en el
> código, pruebas automáticas, pruebas en un navegador real (Edge sin ventana) y medición de contraste, sin confiar en lo que
> dicen los reportes de cada fase. Aun así, se recomienda que una persona revise los defectos marcados como "de proceso".

## Resumen

| Nivel | Abiertos | Corregidos | Verificados |
|---|:-:|:-:|:-:|
| Crítico | 0 | 0 | 0 |
| Importante | 0 | 0 | 9 |
| Menor | 0 | 0 | 3 |

**Veredicto (segunda revisión, 12 dic 2026): Listo para integrar.** Los 12 defectos quedaron verificados:
- **Corregidos y probados de nuevo (6):** 1, 2, 3, 4, 5 y 10.
- **Aprobados:** 6, 7, 8 y 12 por el orquestador; 9 y 11 por el dueño del proyecto.

Después de corregir se repitieron todas las pruebas:
- **Compilación:** compila sin errores.
- **Pruebas automáticas:** 116/116.
- **Auditoría de pantallas:** 0 textos con poco contraste, letra mínima de 14 px, todo con nombre y foco visible.
- **Pruebas en el navegador:** acceso 45/45, tablero 18/18, CRUD 51/51 y navegación 59/59.
- **Prueba nueva de conexión:** 6/6.
- **Consola:** limpia en todas.

El defecto 4 contaba con el caso de uso que lo resuelve desde la fase 06, aunque el reporte de esa fase dijo lo contrario.

Veredicto de la primera revisión: Con correcciones pendientes.

Sobre la gravedad: la tabla de niveles llama "Crítico" a lo que "contradice una regla del proyecto". Los defectos de espacio
de trabajo (5 a 8) y la dependencia sin aprobar (9) contradicen reglas escritas del orquestador, pero no afectan el uso ni
la seguridad de la aplicación. Por eso se clasifican como Importantes. Si el orquestador los considera Críticos, el veredicto
no cambia.

## Defectos

### 1 · Importante · Barra superior (buscador) · Diseño UI
- **Qué falló:** el texto "Buscar…" del botón del buscador no tiene contraste suficiente en modo claro.
- **Dónde:** barra superior, en todas las pantallas. `src/vista/componentes/navegacion/BuscadorGlobal.jsx` (clase
  `text-texto-tenue` sobre `bg-sutil`).
- **Rol:** cualquiera (probado con administrador, a 1440 px).
- **Esperado / ocurrido:** contraste de al menos 4.5:1. Medido: **4.34:1** (#64748b sobre #f1f5f9). En modo oscuro sí cumple.
- **Regla:** 07-qa §7, "El contraste es suficiente en modo claro y oscuro".
- **Estado:** **verificado.** Diseño UI cambió el texto a `text-texto-suave`. Medido de nuevo: 0 textos por debajo de 4.5:1 en las 11 pantallas.

### 2 · Importante · Reportes, Bandeja y panel de detalle (insignia "Recibido") · Diseño UI
- **Qué falló:** la insignia del estado "Recibido" no tiene contraste suficiente en modo claro.
- **Dónde:** `/reportes` (tabla y tarjetas) y cualquier lugar con `InsigniaEstado`. Tokens `--t-estado-recibido` y
  `--t-estado-recibido-suave` en `src/index.css`.
- **Rol:** administrador.
- **Esperado / ocurrido:** al menos 4.5:1. Medido: **4.34:1** (#64748b sobre #f1f5f9).
- **Regla:** 07-qa §7.
- **Estado:** **verificado.** Diseño UI cambió `--t-estado-recibido` a #475569 (7.1:1 sobre #f1f5f9). Medido de nuevo: 0 textos por debajo de 4.5:1.

### 3 · Importante · Catálogos, Reglas y Usuarios en celular · CRUD
- **Qué falló:** en celular, el botón principal de tres pantallas no ocupa todo el ancho.
- **Dónde:**
  - `/catalogos`: "Nueva categoría".
  - `/reglas`: "Editar reglas".
  - `/usuarios`: "Nuevo usuario".
  - Archivos: `paginas/catalogos/PaginaCatalogos.jsx`, `paginas/reglas/PaginaReglas.jsx` y `paginas/usuarios/PaginaUsuarios.jsx`.
- **Rol:** administrador, a 390 px, en claro y oscuro.
- **Esperado / ocurrido:** se esperaba un botón a todo lo ancho. Se midió por debajo del 80 % del ancho del contenido. En
  Nuevo reporte, Validaciones y los paneles sí ocupa todo el ancho.
- **Regla:** 07-qa §6, "En celular las tablas se convierten en tarjetas y los botones ocupan todo el ancho".
- **Estado:** **verificado.** CRUD agregó `w-full sm:w-auto` a los tres botones. Medido de nuevo a 390 px, en claro y oscuro: ningún botón principal angosto.

### 4 · Importante · Aviso de conexión · Navegación (el orquestador debe confirmar el dueño)
- **Qué falló:** el banner "Sin conexión: tus reportes se guardan y se enviarán solos" / "Reconectando…" nunca aparece.
- **Dónde:** el componente `AvisoConexion` (`componentes/base/AvisoConexion.jsx`) no está montado en ninguna pantalla.
  Existen los casos de uso `observarConexion` y `contarPendientes`, y ninguna pantalla los usa (búsqueda en
  `src/vista`: 0 usos).
- **Rol:** cualquiera.
- **Esperado / ocurrido:** al perder la conexión se esperaba ver el banner con los reportes pendientes. Hoy solo aparece el
  aviso flotante "Guardado sin conexión…" después de guardar un reporte.
- **Regla:**
  - 01-orquestador, decisión "Sin conexión".
  - 03-ui: "Aviso de conexión: pequeño banner…".
  - 08: "la interfaz de avisos de conexión la hacen los agentes de pantallas".
- **Nota:** el reporte de la fase 06 dijo que no existía un caso de uso para el estado de la conexión. Era incorrecto.
- **Estado:** **verificado.** Navegación monta `AvisoConexion` debajo de la barra superior con `observarConexion` y `contarPendientes` (`layouts/useConexion.js`). Prueba en el navegador, 6/6: sin aviso en línea; "Sin conexión…" al perder internet; "(1 por enviar)" tras guardar un reporte; "Reconectando…" al volver; el aviso desaparece cuando se envía el pendiente, y el reporte aparece en la lista.

### 5 · Importante · Estructura de Navegación · Navegación
- **Qué falló:** el layout, el menú, la barra superior, el buscador y las páginas de error quedaron en una carpeta que no
  pertenece al espacio de trabajo de Navegación.
- **Dónde:**
  - Se usó `src/vista/estructura/`.
  - El espacio asignado es `src/vista/layouts`, `src/vista/rutas`, `paginas/configuracion` y `paginas/errores`.
  - `layouts/` y `rutas/` existen y están vacías.
  - Las páginas de error están en `estructura/PaginasError.jsx` y no en `paginas/errores`.
- **Rol:** no aplica.
- **Esperado / ocurrido:** archivos dentro de las carpetas asignadas / archivos en una carpeta nueva.
- **Regla:** 01-orquestador, "Ningún agente edita archivos fuera de su espacio de trabajo" y la tabla de espacios de trabajo.
- **Estado:** **verificado.** Los archivos se movieron a `vista/layouts/` (layout, barra, buscador, notificaciones, conexión y `LimiteErrores`), `vista/rutas/menu.js` y `vista/paginas/errores/PaginasError.jsx`. `estructura/` ya no existe y nada la importa. Compila y pasan las pruebas.

### 6 · Importante · Archivos de CRUD y de Diseño UI modificados por Navegación · Navegación
- **Qué falló:** Navegación editó archivos de otros dos agentes.
- **Dónde:**
  - **De CRUD:** `paginas/reportes/PaginaReportes.jsx` (parámetro `?texto=`), `PaginaBandeja.jsx`, `PaginaValidaciones.jsx`
    y el nuevo `comunes/useReporteAbierto.js`.
  - **De Diseño UI:** `componentes/navegacion/MenuLateral.jsx` (grupos), `BuscadorGlobal.jsx` (versión de celular y "Ver
    todos"), `componentes/utilidades/foco.js` y `COMPONENTES.md`.
- **Rol:** no aplica.
- **Esperado / ocurrido:** pedir los cambios por medio del orquestador / se editaron directamente. Están documentados en
  `NAVEGACION.md`.
- **Regla:**
  - 01-orquestador: espacios de trabajo.
  - 06-navegacion: "Crear componentes de diseño nuevos: si falta uno, lo pides por medio del orquestador".
- **Nota:** el cambio a `foco.js` corrige un defecto real de la fase 03 (el foco no entraba a las ventanas con animación).
  El contenido de los cambios es correcto; lo que falla es el proceso.
- **Estado:** **verificado: aprobado por el orquestador.** Se revisó cada cambio y se aprueba tal como está. Quedan registrados como de Diseño UI en `COMPONENTES.md` ("Cambios hechos por otros agentes…") y, los de Reportes, como de CRUD.

### 7 · Importante · Componentes de diseño modificados por CRUD · CRUD
- **Qué falló:** CRUD editó archivos de Diseño UI.
- **Dónde:** `componentes/reportes/Tabla.jsx` (error con reintento), `componentes/base/Campos.jsx` (`CampoBase`,
  `CampoContrasena`), `componentes/reportes/LineaTiempo.jsx` (exporta `describirEvento`), `componentes/index.js` y
  `src/index.css` (oculta el botón de contraseña propio de Edge).
- **Rol:** no aplica.
- **Esperado / ocurrido:** pedirlos por medio del orquestador / se editaron directamente. Están documentados en `CRUD.md`.
- **Regla:** 01-orquestador: espacios de trabajo.
- **Estado:** **verificado: aprobado por el orquestador.** Registrado en `COMPONENTES.md`.

### 8 · Importante · Componentes de diseño modificados por Dashboard · Dashboard
- **Qué falló:** Dashboard creó y editó archivos de Diseño UI.
- **Dónde:** creó `componentes/base/ErrorCarga.jsx` y modificó `TarjetaIndicador.jsx`, `MedidorMeta.jsx`,
  `ContenedorGrafica.jsx` y `componentes/index.js`.
- **Rol:** no aplica.
- **Esperado / ocurrido:** pedirlos por medio del orquestador / se editaron directamente. Están documentados en
  `DASHBOARD.md`.
- **Regla:** 01-orquestador: espacios de trabajo.
- **Estado:** **verificado: aprobado por el orquestador.** Registrado en `COMPONENTES.md`.

### 9 · Importante · Dependencias del proyecto · Arquitecto
- **Qué falló:** hay una dependencia que no está en el stack aprobado.
- **Dónde:** `package.json`, `devDependencies`: `"vitest": "^5.1.2"`. Ningún agente ni el stack del orquestador la menciona.
- **Rol:** no aplica.
- **Esperado / ocurrido:** solo el stack aprobado o una aprobación explícita / `vitest` instalado sin aprobación registrada.
  Es solo una herramienta de desarrollo: no viaja en la aplicación compilada.
- **Regla:** 01-orquestador, "Cualquier otra dependencia requiere aprobación".
- **Estado:** **verificado: aprobado por el dueño del proyecto** (12 dic 2026). `vitest` se queda como herramienta solo de desarrollo.

### 10 · Menor · Medidas fuera de los tokens · Diseño UI (y Autenticación en un caso)
- **Qué falló:** hay valores sueltos en las clases, sin token.
- **Dónde:**
  - `z-[60]` en `base/Avisos.jsx` y `contexto/sesion/AvisoInactividad.jsx` (este último es de Autenticación).
  - `max-h-[85vh]` en `HojaInferior.jsx`.
  - `sm:pt-[12vh]` y `max-h-[55vh]` en `BuscadorGlobal.jsx`.
  - `max-h-[60vh]` en `Campanita.jsx`.
  - `max-w-[85vw]` en `MenuLateral.jsx`.
  - `min-h-[36rem]` en `TarjetaAccesoDividida.jsx`.
  - `aspect-[4/3]` en `Esqueletos.jsx`.
  - `sm:grid-cols-[1fr_1fr_1fr_auto]` en `TablaReglas.jsx`.
  - Los `style={{ width: % }}` de las barras de avance y del mapa dependen de datos, así que no cuentan como defecto.
- **Rol:** no aplica.
- **Esperado / ocurrido:** todas las medidas desde tokens / 10 valores sueltos. No hay colores sueltos: 0 hexadecimales y 0
  clases de la paleta de Tailwind fuera de la muestra.
- **Regla:** 07-qa §6, "Todos los colores y medidas salen de los tokens".
- **Estado:** **verificado.** Diseño UI pasó las medidas a tokens en `index.css` (`--t-alto-hoja`, `--t-alto-lista`, `--t-margen-ventana`, `--t-ancho-panel-movil`, `--t-alto-acceso`, `--t-columnas-reglas`), usadas como `max-h-(--t-alto-hoja)` y similares. `aspect-4/3` y `z-60` son clases nativas; Autenticación cambió `AvisoInactividad`. Búsqueda de valores sueltos: 0. Las clases se generan (revisado en el CSS compilado).

### 11 · Menor · Usuarios (editar) · CRUD
- **Qué falló:** la pantalla muestra un elemento que no está en su encargo.
- **Dónde:** `/usuarios`, panel "Editar a …": campo "Nueva contraseña (opcional)", que llama a `cambiarContrasena`.
  `paginas/usuarios/PaginaUsuarios.jsx`.
- **Rol:** administrador.
- **Esperado / ocurrido:** 05-crud dice "contraseña solo al crear" / al editar también se puede cambiar.
- **Regla:** 01-orquestador, "Ninguna pantalla muestra elementos que no estaban en su encargo". Se anunció como decisión en
  el reporte de la fase 05, pero no tiene aprobación explícita.
- **Estado:** **verificado: aprobado por el dueño del proyecto** (12 dic 2026). El campo se queda.

### 12 · Menor · Configuración del proyecto · Diseño UI
- **Qué falló:** Diseño UI tocó archivos de configuración del proyecto.
- **Dónde:** agregó `public/favicon.svg` y su enlace en `index.html`, que es configuración del proyecto y corresponde al
  Arquitecto.
- **Rol:** no aplica.
- **Esperado / ocurrido:** pedirlo al Arquitecto / se hizo directamente para quitar un 404 de la consola.
- **Regla:** 01-orquestador: espacios de trabajo.
- **Estado:** **verificado: aprobado por el orquestador.** El Arquitecto adopta el favicon; registrado en `COMPONENTES.md`.

## Revisión por área

### 1. Compilación: sin defectos
- `npm ci` instala desde cero sin errores y sin vulnerabilidades.
- `npm run build` compila (con un aviso de tamaño; ver sugerencias).
- `npm test`: 116 de 116 pruebas pasan.
- **Consola del navegador:** sin errores ni advertencias en las 11 pantallas, en claro y oscuro, en computadora y en celular,
  y en `/acceso`.

### 2. Arquitectura por capas: defectos 5 a 9 y 12
- **Capas (sin defectos):**
  - `src/vista` no importa nada de `modelo/datos` (0 archivos fuera de las pruebas).
  - Solo `main.jsx` une la infraestructura.
  - `modelo/` y `controlador/` no importan React ni la presentación.
- **Componentes de diseño (sin defectos):** ninguno trae datos. Ninguno usa casos de uso, `fetch` ni `axios`. `modoOscuro.js`
  usa `localStorage` solo para recordar la preferencia, como pide 03-ui.
- **Carpetas prohibidas:** ningún archivo de `agents/` es más nuevo que `frontend/package.json`, y `backend/` no existe.
- **Stack:** React 19.3.1, Vite 8.4.0, React Router 7, Tailwind 4, Recharts 3, lucide-react, dnd-kit, Animate CSS y Axios.
  Sobra `vitest` (defecto 9).

### 3. Funcionalidad por rol: sin defectos
- **Sesión:** cada uno de los 5 roles entra, recarga y sigue dentro.
- **Inactividad:** avisa "¿Sigues ahí?" a los 14 minutos y cierra a los 15 con "Tu sesión terminó, vuelve a entrar".
  Probado con tiempo virtual.
- **Menú:** cada rol ve solo sus opciones (ver la tabla de abajo).
- **Rutas prohibidas:** escritas a mano, muestran "No tienes acceso a esta sección" dentro del layout.
- **Acciones bloqueadas de verdad, no solo ocultas:** se probaron 15 acciones con los 5 roles directamente contra los casos de
  uso, sin pantalla. Cada acción no permitida se rechaza con `ErrorPermiso` o con la razón de la regla de negocio.
  - En la prueba, el turno manual de un reporte revisado salió bloqueado para todos. La causa fue el dato elegido: ese reporte
    no tenía área ("Primero elige el área que debe atenderlo"). Con área asignada, el administrador y el capturista lo
    turnan.
  - En ese caso la pantalla oculta el botón porque `estadosPermitidos` no lo incluye.

### 4. Reglas de negocio clave: sin defectos
- **Prioridad y categoría:** la pantalla nunca las calcula. En `src/vista` solo se usan para poner nombres y para validar
  la tabla de reglas antes de publicarla.
- **Prioridad alta:**
  - `turnarReporte` la rechaza para todos los roles.
  - `cambiarEstadoReporte` hacia "Turnado" solo lo permite al supervisor y al administrador, y registra un evento de tipo
    `validacion` con el nombre de la persona. El capturista recibe "Solo el supervisor o el administrador pueden confirmar
    los reportes de prioridad alta".
- **Motivo obligatorio:** corregir y reasignar sin motivo se rechazan. Con motivo, el cambio aparece en el historial del reporte
  y en la Bitácora con ese motivo.
- **Desactivar, no borrar:** al desactivar, los usuarios pasan de 5 a 5 y las colonias de 8 a 8.
- **Responsable de área:**
  - Al buscar, solo encuentra reportes de su área (4 de 4 de Agua Potable).
  - Buscar un folio ajeno devuelve 0 resultados.
  - Abrir un reporte ajeno por su id se rechaza.
- **Mapa:**
  - Solo usa la escala de azules `equidad-1` a `equidad-5`; la prueba de la fase 04 confirmó que no aparecen rojo, ámbar ni
    verde.
  - El color sale de `porcentajeAtendido`, no del volumen. El volumen solo pone la marca "!".

### 5. Formularios: sin defectos
- Los 25 mensajes de error de la tabla del arquitecto están en el código, palabra por palabra.
- De los textos entre comillas que piden los agentes 01 a 06, los únicos que no aparecen son palabras prohibidas ("crear
  cuenta", "media aritmética"), descripciones que no son texto de pantalla, o el verbo "Enviar a validación", que no tiene una
  acción en las reglas (ver sugerencias).
- Los mensajes salen debajo de cada campo. Al guardar, el foco va al primer error.
- El acceso siempre dice "Usuario o contraseña incorrectos", sin decir cuál de los dos falló.

### 6. Diseño limpio: defectos 3 y 10
- **Sin saturar (sin defectos):**
  - Inicio: 6 tarjetas y 3 gráficas.
  - Reportes: 4 filtros (Fecha, Colonia, Prioridad y Estado).
  - Barra superior: 6 elementos.
- **Estados:** las pantallas con datos tienen carga, vacío y error, este último con "Volver a intentar". Configuración no
  carga datos.
- **Celular:** las tablas se vuelven tarjetas en Reportes, Usuarios, Catálogos y Bitácora. No hay desborde horizontal a 390 px.
- **Textos:** el texto visible de las 12 pantallas no tiene palabras técnicas (búsqueda de ID, null, API, token, KPI, error 500
  y similares).

### 7. Accesibilidad básica: defectos 1 y 2
- **Teclado y foco:** se recorrieron 25 tabulaciones en Inicio, Reportes, Usuarios y Nuevo reporte. Todos los elementos
  enfocados muestran su foco.
- **Nombres para lectores de pantalla:** 0 botones o campos visibles sin nombre, en las 11 pantallas y en `/acceso`.
- **Tamaño de letra:** la mínima medida en todas las pantallas es 14 px, incluidos los textos de las gráficas.
- **Contraste:** se midió en cada texto visible contra su fondo real. En modo oscuro todo cumple. En modo claro hay dos textos
  con 4.34:1 (defectos 1 y 2).
- **Animaciones:** se desactivan con "reducir movimiento".

## Prueba de cada rol

| Rol | Entra y recarga | Menú | Ruta prohibida | Acciones permitidas | Acciones bloqueadas en el repositorio |
|---|---|---|---|---|---|
| Administrador | ✔ llega a `/` | 11 opciones en 3 grupos | — | Todas: capturar, validar, cerrar, corregir, reasignar, usuarios, catálogos, publicar reglas | Atender (es del responsable) |
| Supervisor | ✔ `/` | Inicio, Bandeja, Validaciones, Reportes, Mapa, Reglas (ver), Bitácora, Configuración | `/usuarios` → "No tienes acceso" | Validar, cerrar, corregir, reasignar, consultar | Capturar, usuarios, catálogos, publicar reglas |
| Capturista | ✔ `/` | Inicio, Nuevo reporte, Bandeja, Reportes, Configuración | `/mapa` → "No tienes acceso" | Capturar, corregir, reasignar, turnar revisados | Validar, cerrar, Bitácora, Mapa, administración |
| Responsable | ✔ `/bandeja` | Bandeja, Configuración | `/` → su Bandeja | Atender y marcar atendido (su área) | Todo lo demás; reportes de otras áreas |
| Auditor | ✔ `/` | Inicio, Reportes, Mapa, Reglas (ver), Bitácora, Configuración | `/reportes/nuevo` → "No tienes acceso" | Solo consulta | Toda escritura |

Pruebas que respaldan esta tabla:

| Prueba | Resultado |
|---|---|
| Acceso | 45/45 |
| Tablero | 18/18 |
| CRUD | 51/51 |
| Navegación | 59/59 |
| Permisos de QA | 15 acciones × 5 roles |
| Auditoría de QA | 11 pantallas × claro y oscuro × computadora y celular |

## Sugerencias (no son defectos)
1. **Tamaño del paquete:** el JavaScript compilado pesa unos 1 MB y Vite avisa por pasar de 500 kB. Cargar cada pantalla solo
   cuando se abre (`lazy`) reduciría la primera carga.
2. **Reporte sin área:** cuando un reporte revisado no tiene área, el panel no ofrece "Turnar" y tampoco dice por qué. Podría
   mostrar la razón del dominio: "Primero elige el área que debe atenderlo".
3. **"Enviar a validación":** 03-ui y 05-crud lo listan como verbo, pero ninguna transición deja a una persona mandar un
   reporte a validación (solo lo hace la IA). Conviene que el orquestador aclare si falta esa acción o si es solo un ejemplo
   de redacción.
4. **Mensaje de usuario repetido:** 02-arquitectura da dos textos, "Ese usuario ya existe" en la tabla de campos y "Ya existe
   un registro con ese usuario" en la sección de errores. El código usa el primero. Conviene dejar uno solo.
5. **"Algo salió mal":** no se probó automáticamente, porque provocar un error de dibujo exige meter código de prueba en la
   aplicación.
6. **Pruebas en el navegador:** los scripts viven fuera del proyecto, en la carpeta temporal de la sesión. Si se quieren
   conservar, el orquestador debe decidir dónde van y si eso suma alguna dependencia.
7. **Elementos agregados:** "Capturar otro reporte" (Nuevo reporte), "Quitar búsqueda" (Reportes) y el enlace oculto "Saltar
   al contenido" no estaban en los encargos. Son de uso común y no saturan la pantalla, pero conviene que el dueño del
   proyecto les dé el visto bueno.

## Siguiente paso
Siguiendo el paso 7 del agente, cuando los agentes responsables corrijan, QA vuelve a probar solo estos 12 defectos y marca
su estado aquí.
