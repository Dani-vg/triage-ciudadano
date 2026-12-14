// Usuarios (solo administrador): tabla con nombre, usuario, rol y estado.
// Alta y edición en panel lateral. Nada se borra: se desactiva, con confirmación amable.
import { useState } from 'react';
import { PenLine, UserPlus, UserX } from 'lucide-react';
import { NOMBRE_ROL, ROLES } from '../../../modelo/entidades/constantes.js';
import { ErrorValidacion, esErrorNegocio } from '../../../modelo/errores/index.js';
import { validarCampoUsuario, validarContrasena, validarUsuario } from '../../../modelo/reglas/usuario.js';
import { Boton, CampoContrasena, CampoTexto, EstadoVacio, PanelLateral, Selector, Tabla, useAvisos, VentanaConfirmacion } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { InsigniaActivo, useOrdenPaginado } from '../catalogos/comunes.jsx';
import { useConsulta } from '../inicio/useConsulta.js';

const VACIO = { nombre: '', usuario: '', contrasena: '', rol: '', areaId: '' };

function FormularioUsuario({ editando, areas, alCerrar, alGuardado }) {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const esNuevo = editando === 'nuevo';
  const [datos, setDatos] = useState(() => (esNuevo ? VACIO : { ...VACIO, ...editando, areaId: editando.areaId ?? '', contrasena: '' }));
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  const conContexto = (d) => ({ ...d, esNuevo, id: esNuevo ? undefined : editando.id });
  const revisar = (campo) => {
    const mensaje =
      campo === 'contrasena' && !esNuevo
        ? datos.contrasena
          ? validarContrasena(datos.contrasena).errores?.contrasena
          : null
        : validarCampoUsuario(campo, conContexto(datos));
    setErrores((e) => ({ ...e, [campo]: mensaje ?? undefined }));
  };
  const props = (campo) => ({
    name: campo,
    value: datos[campo],
    onChange: (e) => {
      setDatos((d) => ({ ...d, [campo]: e.target.value }));
      if (errores[campo]) setErrores((er) => ({ ...er, [campo]: undefined }));
    },
    onBlur: () => revisar(campo),
    error: errores[campo],
    disabled: enviando,
  });

  async function guardar(evento) {
    evento.preventDefault();
    const revision = validarUsuario(conContexto(datos));
    const propios = { ...revision.errores };
    if (!esNuevo && datos.contrasena) Object.assign(propios, validarContrasena(datos.contrasena).errores);
    if (Object.keys(propios).length) {
      setErrores(propios);
      return;
    }
    setEnviando(true);
    try {
      const { contrasena, ...resto } = datos;
      const guardado = esNuevo ? await casos.crearUsuario({ ...datos, esNuevo: true }) : await casos.editarUsuario(editando.id, resto);
      if (!esNuevo && contrasena) await casos.cambiarContrasena(editando.id, contrasena);
      avisos.exito(esNuevo ? `${guardado.nombre} ya puede entrar con el usuario ${guardado.usuario}` : 'Los cambios se guardaron', esNuevo ? 'Usuario creado' : undefined);
      alGuardado();
    } catch (error) {
      if (error instanceof ErrorValidacion) setErrores(error.porCampo);
      else avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos guardar. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form id="formulario-usuario" onSubmit={guardar} noValidate className="flex flex-col gap-5">
      <CampoTexto etiqueta="Nombre completo" requerido autoComplete="off" {...props('nombre')} />
      <CampoTexto etiqueta="Usuario" requerido autoComplete="off" autoCapitalize="none" spellCheck={false} ayuda="Letras, números, punto o guion bajo" {...props('usuario')} />
      <CampoContrasena
        etiqueta={esNuevo ? 'Contraseña' : 'Nueva contraseña'}
        requerido={esNuevo}
        opcional={!esNuevo}
        autoComplete="new-password"
        ayuda={esNuevo ? 'Al menos 6 caracteres, con letras y números' : 'Déjala vacía para no cambiarla'}
        {...props('contrasena')}
      />
      <Selector
        etiqueta="Rol"
        requerido
        placeholder="Elige un rol"
        opciones={ROLES.map((r) => ({ valor: r, etiqueta: NOMBRE_ROL[r] }))}
        {...props('rol')}
      />
      {datos.rol === 'responsableArea' && (
        <Selector etiqueta="Área" requerido placeholder="Elige el área que atiende" opciones={areas.map((a) => ({ valor: a.id, etiqueta: a.nombre }))} {...props('areaId')} />
      )}
      <div className="flex flex-col-reverse gap-3 border-t border-borde pt-5 sm:flex-row sm:justify-end">
        <Boton variante="secundario" onClick={alCerrar} disabled={enviando}>
          Cancelar
        </Boton>
        <Boton type="submit" cargando={enviando}>
          {esNuevo ? 'Crear usuario' : 'Guardar'}
        </Boton>
      </div>
    </form>
  );
}

export default function PaginaUsuarios() {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const { usuario: yo } = useSesion();
  const [version, setVersion] = useState(0);
  const [editando, setEditando] = useState(null);
  const [aDesactivar, setADesactivar] = useState(null);
  const [desactivando, setDesactivando] = useState(false);

  const consulta = useConsulta(
    () => Promise.all([casos.listarUsuarios({}), casos.listarCatalogo('areas', { activos: true })]).then(([usuarios, areas]) => ({ usuarios, areas })),
    [version],
  );
  const lista = useOrdenPaginado(consulta.datos?.usuarios ?? [], {
    campo: 'nombre',
    valorDe: (u, c) => (c === 'rol' ? NOMBRE_ROL[u.rol] : c === 'activo' ? String(!u.activo) : u[c]),
  });

  async function desactivar() {
    setDesactivando(true);
    try {
      await casos.desactivarUsuario(aDesactivar.id);
      avisos.exito(`${aDesactivar.nombre} ya no puede entrar. Su historial se conserva.`, 'Usuario desactivado');
      setADesactivar(null);
      setVersion((v) => v + 1);
    } catch (error) {
      avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos desactivar al usuario. Intenta de nuevo.');
    } finally {
      setDesactivando(false);
    }
  }

  const columnas = [
    { id: 'nombre', titulo: 'Nombre', ordenable: true, render: (u) => <span className="font-medium">{u.nombre}</span> },
    { id: 'usuario', titulo: 'Usuario', ordenable: true, render: (u) => u.usuario },
    { id: 'rol', titulo: 'Rol', ordenable: true, render: (u) => NOMBRE_ROL[u.rol] },
    { id: 'activo', titulo: 'Estado', ordenable: true, render: (u) => <InsigniaActivo activo={u.activo} /> },
    {
      id: 'acciones',
      titulo: 'Acciones',
      render: (u) => acciones(u),
    },
  ];

  function acciones(u) {
    return (
      <div className="flex flex-wrap gap-1" onClick={(e) => e.stopPropagation()}>
        <Boton variante="discreto" icono={PenLine} onClick={() => setEditando(u)}>
          Editar
        </Boton>
        {u.activo && u.id !== yo?.id && (
          <Boton variante="discreto" icono={UserX} onClick={() => setADesactivar(u)}>
            Desactivar
          </Boton>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuarios</h1>
        </div>
        <Boton icono={UserPlus} onClick={() => setEditando('nuevo')} className="w-full sm:w-auto">
          Nuevo usuario
        </Boton>
      </header>

      <Tabla
        titulo="Usuarios"
        columnas={columnas}
        filas={lista.filas}
        cargando={consulta.cargando && !consulta.datos}
        error={consulta.error}
        alReintentar={consulta.reintentar}
        orden={lista.orden}
        alOrdenar={lista.alOrdenar}
        paginacion={lista.paginacion}
        renderTarjeta={(u) => (
          <div className="flex flex-col gap-3 rounded-tarjeta border border-borde bg-superficie p-4 shadow-suave">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{u.nombre}</p>
                <p className="text-sm text-texto-suave">
                  {u.usuario} · {NOMBRE_ROL[u.rol]}
                </p>
              </div>
              <InsigniaActivo activo={u.activo} />
            </div>
            {acciones(u)}
          </div>
        )}
        vacio={<EstadoVacio titulo="Todavía no hay usuarios" mensaje="Crea el primero con “Nuevo usuario”." />}
      />

      <PanelLateral abierto={Boolean(editando)} alCerrar={() => setEditando(null)} titulo={editando === 'nuevo' ? 'Nuevo usuario' : `Editar a ${editando?.nombre ?? ''}`}>
        {editando && (
          <FormularioUsuario
            key={editando === 'nuevo' ? 'nuevo' : editando.id}
            editando={editando}
            areas={consulta.datos?.areas ?? []}
            alCerrar={() => setEditando(null)}
            alGuardado={() => {
              setEditando(null);
              setVersion((v) => v + 1);
            }}
          />
        )}
      </PanelLateral>

      <VentanaConfirmacion
        abierto={Boolean(aDesactivar)}
        titulo={`¿Desactivar a ${aDesactivar?.nombre ?? ''}?`}
        mensaje="Ya no podrá entrar al sistema. Su nombre y todo lo que hizo se conservan en la bitácora."
        textoConfirmar="Desactivar"
        variante="peligro"
        cargando={desactivando}
        alCancelar={() => setADesactivar(null)}
        alConfirmar={desactivar}
      />
    </div>
  );
}
