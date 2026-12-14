# Autenticación — entrega de la fase 03b

Entregado por el agente **Autenticación** para el orquestador y los agentes de Dashboard, CRUD y Navegación.

- Código: `src/controlador/contexto/sesion/` (sesión, permisos y guardias) y `src/vista/paginas/acceso/` (inicio de sesión y su ilustración en `recursos/`).
- Todo se importa desde `src/controlador/contexto/sesion/index.js`.
- Capturas y resultado de la prueba en el navegador: `docs/capturas-acceso/`.

## 1. Cómo se monta (para Navegación)

```jsx
<BrowserRouter>
  <ProveedorAvisos>
    <ProveedorSesion>               {/* revisa la sesión al abrir y vigila la inactividad */}
      <Routes>
        <Route path="/acceso" element={<SoloInvitados><PaginaAcceso /></SoloInvitados>} />
        <Route element={<RequiereSesion />}>            {/* todas menos /acceso */}
          <Route element={<Layout />}>
            <Route path="/" element={<Inicio />} />      {/* el responsable de área → <Navigate to="/bandeja" /> */}
            <Route element={<RequiereRol pantalla="usuarios" />}>
              <Route path="/usuarios" element={<PaginaUsuarios />} />
            </Route>
            …
```

`App.jsx` ya tiene la tabla de rutas definitiva con estas guardias (ver `NAVEGACION.md`).

## 2. Guardias

| Guardia | Qué hace | Uso |
| --- | --- | --- |
| `RequiereSesion` | Mientras revisa la sesión muestra "Revisando tu sesión…" (nunca un parpadeo del login). Sin sesión lleva a `/acceso` y recuerda la página pedida. Si no hay internet al revisar, muestra "Sin conexión" con "Intentar de nuevo". También muestra el tutorial la primera vez. | Envuelve todas las rutas menos `/acceso`. Acepta `children` o funciona como ruta padre (`<Outlet />`). |
| `RequiereRol` | Si el rol no puede abrir la pantalla, muestra "No tienes acceso a esta sección" con "Volver al inicio" (a `/` o a `/bandeja` según el rol). La dirección no cambia. | `pantalla="usuarios"` (clave de la tabla) o `roles={['administrador']}`. |
| `SoloInvitados` | En `/acceso`: si ya hay sesión, manda a la página pedida (si la puede ver) o a su destino. | Solo para `/acceso`. |

## 3. Sesión: `useSesion()`

| Valor | Descripción |
| --- | --- |
| `usuario` | `{ id, nombre, usuario, rol, areaId, activo, tutorialVisto }` o `null`. Nunca lleva contraseña. |
| `cargando`, `sinConexion` | Estado de la revisión al abrir la página. |
| `iniciarSesion(usuario, contrasena)` | Entra. Lanza `ErrorValidacion` (`porCampo`) o `ErrorSesion` (`credenciales` / `inactivo`). |
| `cerrarSesion()` | Sale (botón "Salir"). `cerrarSesion({ motivo: 'vencida' })` deja el mensaje "Tu sesión terminó, vuelve a entrar". |
| `tieneRol(...roles)`, `puedeVer(pantalla)`, `puedeEditar(pantalla)` | Para que el menú y los botones decidan qué mostrar. |
| `manejarError(error)` | Si el error es `ErrorSesion` vencida o inactivo, saca a la persona al acceso con su mensaje. Devuelve `true` si lo manejó. |
| `marcarTutorialVisto()` | Lo usa el tutorial al terminar. |

**Para Dashboard y CRUD:** usen `useCasosUso()` en lugar de `casosUso()`. Son los mismos casos de uso; la diferencia es que, si alguno lanza que la sesión terminó, la persona vuelve al acceso con "Tu sesión terminó, vuelve a entrar". El error se vuelve a lanzar para que la pantalla quite su "cargando".

## 4. Tabla de permisos final (`permisos.js`, constante `PANTALLAS`)

| Pantalla | Ruta | Administrador | Supervisor | Capturista | Resp. área | Auditor |
| --- | --- | --- | --- | --- | --- | --- |
| Inicio | `/` | ✓ | ✓ | ✓ | → `/bandeja` | ✓ |
| Nuevo reporte | `/reportes/nuevo` | ✓ | | ✓ | | |
| Bandeja | `/bandeja` | ✓ | ✓ | ✓ | ✓ (solo su área) | |
| Validaciones | `/validaciones` | ✓ | ✓ | | | |
| Reportes | `/reportes` | ✓ | ✓ | ✓ | | ✓ |
| Mapa | `/mapa` | ✓ | ✓ | | | ✓ |
| Catálogos | `/catalogos` | ✓ | | | | |
| Reglas | `/reglas` | ✓ (edita) | ver | | | ver |
| Bitácora | `/bitacora` | ✓ | ✓ | | | ✓ |
| Usuarios | `/usuarios` | ✓ | | | | |
| Configuración | `/configuracion` | ✓ | ✓ | ✓ | ✓ | ✓ |

- Funciones: `puedeVer`, `puedeEditar` (en Reglas solo el administrador), `pantallasPermitidas(usuario)` para el menú, `pantallaDeRuta(ruta)`, `destinoInicial(usuario)` y `destinoTrasEntrar(usuario, rutaPedida)`.
- "Solo su área" en la Bandeja lo aplica el repositorio. La pantalla no filtra por su cuenta.

## 5. Inicio de sesión

| Caso | Mensaje |
| --- | --- |
| Usuario vacío | "Escribe tu usuario" (el usuario se pasa a minúsculas y sin espacios al salir del campo y al enviar) |
| Contraseña vacía | "Escribe tu contraseña" |
| Datos incorrectos | "Usuario o contraseña incorrectos" (nunca dice cuál falló; la contraseña se borra) |
| Usuario desactivado | "Tu usuario no está activo, habla con el administrador" |
| Sin internet | "No hay conexión. Revisa tu internet e intenta de nuevo." |
| Sesión vencida o inactividad | "Tu sesión terminó, vuelve a entrar" (aviso azul arriba del formulario) |

## 6. Inactividad y tutorial

- **Inactividad:** a los 14 minutos sin actividad aparece "¿Sigues ahí?" con una cuenta regresiva. "Seguir conectado" da otros 15 minutos; "Salir" cierra la sesión. A los 15 minutos se cierra la sesión y aparece el mensaje en el acceso.
  - Cuentan como actividad el ratón, el teclado, los toques y la rueda del ratón.
  - Durante el aviso, Esc o un clic en el fondo equivalen a "Seguir conectado": salir siempre es un clic a propósito.
  - Si la pestaña estuvo dormida más de 15 minutos, al volver se cierra la sesión.
- **Tutorial:** tiene 4 pasos y el segundo cambia según el rol. Sale solo si `usuario.tutorialVisto` es falso. Al terminar o al saltarlo se llama a `marcarTutorialVisto`.

## 7. Resultado de las pruebas

- **Automáticas** (`npx vitest run`): 100 en total, de ellas 26 nuevas de sesión.
  - La tabla de permisos completa contra la del agente.
  - La inactividad con reloj falso.
  - Los 5 usuarios entrando, restaurando y saliendo.
  - Los mensajes de error.
  - El tutorial solo para quien lo vio.
  - Que una sesión vencida en cualquier pantalla saque a la persona.
- **Navegador** (Edge sin ventana, `docs/capturas-acceso/resultado-prueba-navegador.txt`): 46 de 46 comprobaciones bien y sin errores en la consola.

| Usuario | Llega a | Recarga | Tutorial | Prohibida escrita a mano | Sale |
| --- | --- | --- | --- | --- | --- |
| admin | `/` | sigue dentro | 1.ª vez sí, después no | (puede ver todo) | ✓ |
| supervisor | `/` | sigue dentro | ✓ | `/usuarios` → No tienes acceso | ✓ |
| capturista | `/` | sigue dentro | ✓ | `/mapa` → No tienes acceso | ✓ |
| responsable | `/bandeja` (y `/` lo manda ahí) | sigue dentro | ✓ | `/reportes` → No tienes acceso | ✓ |
| auditor | `/` | sigue dentro | ✓ | `/reportes/nuevo` → No tienes acceso | ✓ |
