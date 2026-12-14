# Pantallas de trabajo (fase 05 · CRUD)

Las ocho pantallas donde el personal captura, revisa, turna, atiende y administra. Todas usan solo los casos de uso
(`useCasosUso()`) y las reglas del dominio. Ninguna importa de `modelo/datos/`.

Código:
- `src/vista/paginas/reportes/`: Reportes, Nuevo reporte, Validaciones, Bandeja y sus piezas comunes.
- `src/vista/paginas/usuarios/`, `catalogos/`, `reglas/` y `bitacora/`.

Se montan desde `App.jsx`, en el mapa `PAGINAS`, dentro del layout de Navegación (ver `NAVEGACION.md`).

## Quién ve qué

| Pantalla | Ruta | Administrador | Supervisor | Capturista | Responsable de área | Auditor |
|---|---|:-:|:-:|:-:|:-:|:-:|
| Nuevo reporte | `/reportes/nuevo` | ✔ | | ✔ | | |
| Bandeja | `/bandeja` | ✔ | ✔ | ✔ | ✔ (solo su área) | |
| Validaciones | `/validaciones` | ✔ | ✔ | | | |
| Reportes | `/reportes` | ✔ | ✔ | ✔ | | 👁 |
| Catálogos | `/catalogos` | ✔ | | | | |
| Reglas | `/reglas` | ✔ (edita) | 👁 | | | 👁 |
| Bitácora | `/bitacora` | 👁 | 👁 | | | 👁 |
| Usuarios | `/usuarios` | ✔ | | | | |

✔ = puede trabajar ahí · 👁 = solo consulta.

La única fuente de esta matriz es `contexto/sesion/permisos.js`. Cada ruta pasa por `RequiereRol`, y si alguien escribe la
URL de una pantalla que no le toca ve "No tienes acceso a esta sección". Además, el repositorio vuelve a revisar el rol en
cada operación. Dentro de cada pantalla, los botones salen de las reglas del dominio:
- `estadosPermitidos` y `evaluarTransicion` deciden qué movimientos se ofrecen.
- `evaluarCorreccion` decide si aparecen "Corregir categoría", "Corregir prioridad" y "Cambiar de área".

Por eso el auditor abre el detalle de un reporte y no ve ningún botón de acción.

## Cambios de estado

| De | A | Quién | Condición | Caso de uso |
|---|---|---|---|---|
| Recibido | Clasificado | La IA | Siempre | (automático) |
| Clasificado | Turnado | La IA | Prioridad no alta y sin "revisa una persona" | (automático) |
| Clasificado | Pendiente de validación | La IA | Prioridad alta | (automático) |
| Clasificado | Turnado | Capturista, supervisor o administrador | Requiere revisión humana y no es prioridad alta | `turnarReporte` |
| Pendiente de validación | Turnado | Supervisor o administrador | Siempre lo confirma una persona | `validarReporte` |
| Turnado | En atención | Responsable del área | Solo de su área | `cambiarEstadoReporte` |
| En atención | Atendido | Responsable del área | Solo de su área | `cambiarEstadoReporte` |
| Atendido | Cerrado | Supervisor o administrador | Siempre | `cambiarEstadoReporte` |

La regla de oro es que **ningún reporte de prioridad alta se turna sin "Confirmar y turnar"**. Así se cumple en cada nivel:
- Validaciones siempre pide confirmar.
- El Nuevo reporte no ofrece "Turnar al área" si el reporte es de prioridad alta.
- La Bandeja y el panel de detalle piden confirmar antes de cualquier turno: "¿Seguro que quieres turnar este reporte a {área}?".
- Aunque alguien se saltara la pantalla, el dominio y el repositorio lo impiden.

`comunes/movimientos.js` elige el caso de uso y redacta el texto de cada botón: "Confirmar y turnar", "Turnar al área",
"Empezar a atender", "Ya se atendió" y "Cerrar reporte".

## Pantallas

### Reportes
- **Tabla**: columnas folio, categoría, colonia, prioridad, estado y "hace cuánto". Todas se pueden ordenar, y el orden lo
  aplica el repositorio. Muestra 10 por página.
- **Celular**: la tabla se vuelve tarjetas.
- **Filtros**: cuatro chips (fecha, colonia, prioridad y estado). "Limpiar" aparece cuando hay alguno activo. La fecha se
  calcula en hora de México.
- **Detalle**: se abre en un panel lateral (`comunes/PanelReporte.jsx`) con las secciones en este orden:
  1. Lo que reportó la persona.
  2. Categoría y prioridad, con la confianza de la IA y las palabras que detectó.
  3. "¿Por qué esta prioridad?".
  4. Área asignada.
  5. Línea de tiempo.

  Debajo están las acciones que el rol puede hacer. El panel se actualiza solo si el reporte cambia en otro lado.
- **Estados de la lista**: esqueleto mientras carga; vacío con dos textos, según haya filtros o no; error con "Volver a intentar".
- Casos de uso: `listarReportes`, `obtenerReporte`, `verHistorialReporte`, `corregirReporte`, `reasignarReporte`,
  `turnarReporte`, `validarReporte`, `cambiarEstadoReporte`, `suscribirseCambios` y `listarCatalogo`.

### Nuevo reporte
- **Formulario**: una columna, en este orden:
  1. Canal.
  2. Fecha y hora, solo si el canal no es captura manual. Viene prellenada con la hora de México.
  3. Descripción, con contador.
  4. Colonia (buscador).
  5. Calle, con las vías de la colonia elegida y la ayuda "Si la sabes, ayuda a priorizar".
  6. Referencia.
  7. Nombre y teléfono de contacto.
  8. Foto.
- **Validación**:
  - Cada campo se revisa al salir de él con `validarCampoNuevoReporte`.
  - Al guardar se revisa todo y el foco va al primer campo con error.
  - Los mensajes son los del dominio.
- **Al guardar**:
  - Aparece el folio y, unos segundos después y sin recargar, lo que sugirió la IA: categoría, prioridad, área, confianza y
    explicación.
  - Desde ahí se puede corregir la categoría, corregir la prioridad, cambiar de área o turnar, si la regla lo permite.
- **Sin internet**: el reporte se guarda y aparece el aviso "Guardado sin conexión; se enviará solo al volver internet".
- Casos de uso: `crearReporte`, `listarCatalogo`, `suscribirseCambios`, `corregirReporte`, `reasignarReporte`,
  `turnarReporte` y `validarReporte`.

### Validaciones
- Lista corta de reportes en "Pendiente de validación", del más antiguo al más nuevo. Cada uno trae folio, categoría,
  prioridad, la descripción, la colonia, el área a la que se turnará, hace cuánto llegó y la explicación de la prioridad.
- Cada reporte tiene dos botones grandes:
  - **Confirmar y turnar**: pide confirmación y usa `validarReporte`.
  - **Corregir**: abre el panel de detalle con las correcciones.
- Los nuevos pendientes aparecen solos (`suscribirseCambios`).
- Si no hay pendientes, dice "No hay reportes pendientes. ¡Buen trabajo!".

### Bandeja
- Tablero con una columna por estado. Carga todos los reportes que el rol puede ver, en páginas de 100.
- `puedeMover` es `evaluarTransicion`. Si el movimiento no está permitido, la tarjeta regresa y un aviso dice por qué.
- **Celular**: las columnas se vuelven pestañas, con el botón "Cambiar estado".
- **Responsable de área**: entra directo aquí y solo recibe los reportes de su área. Ese filtro lo hace el repositorio.
- Los reportes nuevos aparecen sin recargar y con una animación suave.

### Usuarios (administrador)
- Tabla con nombre, usuario, rol y estado. Se puede ordenar y muestra 10 por página.
- "Nuevo usuario" y "Editar" se abren en un panel lateral. Al crear, la contraseña es obligatoria. Al editar es "Nueva
  contraseña (opcional)" y se guarda con `cambiarContrasena`.
- El área solo se pide si el rol es responsable de área.
- "Desactivar" pide confirmación: "¿Desactivar a {nombre}? Ya no podrá entrar al sistema. Su nombre y todo lo que hizo se
  conservan en la bitácora." Nadie puede desactivarse a sí mismo.

### Catálogos (administrador)
- Cuatro pestañas: **Categorías** (con el área que la atiende), **Áreas**, **Colonias** y **Vías** (con su colonia y si es
  primaria o secundaria).
- Cada pestaña permite agregar, editar y desactivar. Nada se borra.
- Las validaciones son las del dominio: nombre obligatorio y sin repetir.

### Reglas
- La tabla vigente se muestra en lenguaje normal: categoría, tipo de calle, prioridad y "Revisa una persona".
- Debajo está el historial de versiones, con quién publicó cada una, cuándo y qué cambió. "Ver tabla" muestra la tabla de
  cualquier versión.
- **Administrador**: "Editar reglas" abre la tabla editable, que se valida con `validarVersionReglas`. Pide "¿Qué cambió en
  esta versión?" y luego confirma la publicación. Publicar usa `crearVersionReglas` y después `activarVersionReglas`.
- **Supervisor y auditor**: solo consultan, y la pantalla lo dice.

### Bitácora (consulta)
- Tabla con quién (la IA o una persona), el reporte, qué cambió ("Bache → Fuga de agua", con el mismo texto que la línea de
  tiempo), cuándo y por qué.
- Filtros por fecha y por tipo de cambio. Muestra 10 por página.

## Ajustes a componentes de la fase 03
- `Tabla`: si `error` es un texto, muestra el bloque de error con "Volver a intentar" (`alReintentar`).
- `CampoBase`:
  - Problema: la sacudida del error volvía a montar el campo, y eso le quitaba el foco al enviar el formulario.
  - Arreglo: la animación ahora se repite sobre el mismo elemento.
- `CampoContrasena`: acepta `opcional`.
- `LineaTiempo`: exporta `describirEvento`, que también usa la Bitácora.
- `index.css`: oculta el botón propio de Edge para ver la contraseña, porque se duplicaba con el nuestro.

## Cómo probar
`npm run dev`. Todos los usuarios usan la contraseña `triage2026`.
- **capturista** → Nuevo reporte. Guarda vacío y mira los errores. Elige WhatsApp y aparece la fecha. Guarda un reporte de
  fuga y espera unos 3 segundos a que llegue la sugerencia de la IA.
- **supervisor** → Validaciones: "Confirmar y turnar". En Reportes, filtra y abre el detalle. En Bandeja, arrastra una
  tarjeta a una columna no permitida y lee la razón.
- **responsable** → solo su Bandeja (Agua Potable). Abre un turnado y toca "Empezar a atender".
- **auditor** → Reportes y Reglas sin ningún botón de cambio.
- **admin** → Usuarios, Catálogos, Reglas (publicar la versión 2) y Bitácora.

Capturas en `docs/capturas-crud/`, en claro y oscuro, de escritorio y de celular.
