// Catálogos (solo administrador): cuatro pestañas — Categorías, Áreas, Colonias y Vías.
// Cada una es una tabla simple con alta, edición y desactivación. Nada se borra: se desactiva.
import { useState } from 'react';
import { CirclePlus, CircleSlash, PenLine } from 'lucide-react';
import { NOMBRE_TIPO_VIA, TIPOS_VIA } from '../../../modelo/entidades/constantes.js';
import { ErrorValidacion, esErrorNegocio } from '../../../modelo/errores/index.js';
import { validarCampoCatalogo, validarElementoCatalogo } from '../../../modelo/reglas/catalogos.js';
import { Boton, CampoTexto, EstadoVacio, PanelLateral, Pestanas, Selector, Tabla, useAvisos, VentanaConfirmacion } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../inicio/useConsulta.js';
import { InsigniaActivo, useOrdenPaginado } from './comunes.jsx';

/** Qué muestra y qué pide cada catálogo. `nuevo` y `nombre` sirven para los textos. */
const CATALOGOS = {
  categorias: { etiqueta: 'Categorías', nuevo: 'Nueva categoría', uno: 'la categoría', femenino: true },
  areas: { etiqueta: 'Áreas', nuevo: 'Nueva área', uno: 'el área', femenino: true },
  colonias: { etiqueta: 'Colonias', nuevo: 'Nueva colonia', uno: 'la colonia', femenino: true },
  vias: { etiqueta: 'Vías', nuevo: 'Nueva vía', uno: 'la vía', femenino: true },
};
const CAMPOS_VACIOS = { nombre: '', areaId: '', coloniaId: '', tipo: '' };

function Formulario({ tipo, editando, listas, alCerrar, alGuardado }) {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const esNuevo = editando === 'nuevo';
  const [datos, setDatos] = useState(() => (esNuevo ? CAMPOS_VACIOS : { ...CAMPOS_VACIOS, ...editando, areaId: editando.areaId ?? '' }));
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const conId = (d) => ({ ...d, id: esNuevo ? undefined : editando.id });

  const props = (campo) => ({
    name: campo,
    value: datos[campo] ?? '',
    onChange: (e) => {
      setDatos((d) => ({ ...d, [campo]: e.target.value }));
      if (errores[campo]) setErrores((er) => ({ ...er, [campo]: undefined }));
    },
    onBlur: () => setErrores((e) => ({ ...e, [campo]: validarCampoCatalogo(tipo, campo, conId(datos)) ?? undefined })),
    error: errores[campo],
    disabled: enviando,
  });

  // Solo se envían los campos de este catálogo.
  const paraEnviar = () => {
    if (tipo === 'categorias') return { nombre: datos.nombre, areaId: datos.areaId || undefined };
    if (tipo === 'vias') return { nombre: datos.nombre, coloniaId: datos.coloniaId, tipo: datos.tipo };
    return { nombre: datos.nombre };
  };

  async function guardar(evento) {
    evento.preventDefault();
    const revision = validarElementoCatalogo(tipo, conId(paraEnviar()));
    if (!revision.valido) {
      setErrores(revision.errores);
      return;
    }
    setEnviando(true);
    try {
      const guardado = esNuevo ? await casos.crearElementoCatalogo(tipo, paraEnviar()) : await casos.editarElementoCatalogo(tipo, editando.id, paraEnviar());
      avisos.exito(esNuevo ? `Se agregó “${guardado.nombre}”` : 'Los cambios se guardaron');
      alGuardado();
    } catch (error) {
      if (error instanceof ErrorValidacion) setErrores(error.porCampo);
      else avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos guardar. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="flex flex-col gap-5">
      <CampoTexto etiqueta="Nombre" requerido autoComplete="off" {...props('nombre')} />
      {tipo === 'categorias' && (
        <Selector
          etiqueta="Área que la atiende"
          opcional
          placeholder="Sin área"
          opciones={listas.areas.filter((a) => a.activa !== false).map((a) => ({ valor: a.id, etiqueta: a.nombre }))}
          {...props('areaId')}
        />
      )}
      {tipo === 'vias' && (
        <>
          <Selector
            etiqueta="Colonia"
            requerido
            placeholder="Elige la colonia"
            opciones={listas.colonias.filter((c) => c.activa !== false).map((c) => ({ valor: c.id, etiqueta: c.nombre }))}
            {...props('coloniaId')}
          />
          <Selector
            etiqueta="Tipo de vía"
            requerido
            placeholder="Primaria o secundaria"
            ayuda="Las primarias son avenidas y calles principales"
            opciones={TIPOS_VIA.map((t) => ({ valor: t, etiqueta: NOMBRE_TIPO_VIA[t] }))}
            {...props('tipo')}
          />
        </>
      )}
      <div className="flex flex-col-reverse gap-3 border-t border-borde pt-5 sm:flex-row sm:justify-end">
        <Boton variante="secundario" onClick={alCerrar} disabled={enviando}>
          Cancelar
        </Boton>
        <Boton type="submit" cargando={enviando}>
          {esNuevo ? 'Agregar' : 'Guardar'}
        </Boton>
      </div>
    </form>
  );
}

export default function PaginaCatalogos() {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const [tipo, setTipo] = useState('categorias');
  const [version, setVersion] = useState(0);
  const [editando, setEditando] = useState(null);
  const [aDesactivar, setADesactivar] = useState(null);
  const [desactivando, setDesactivando] = useState(false);
  const config = CATALOGOS[tipo];

  // Se piden también áreas y colonias para mostrar nombres y llenar los selectores.
  const consulta = useConsulta(
    () =>
      Promise.all([casos.listarCatalogo(tipo), casos.listarCatalogo('areas'), casos.listarCatalogo('colonias')]).then(([elementos, areas, colonias]) => ({
        tipo,
        elementos,
        areas,
        colonias,
      })),
    [tipo, version],
  );
  const listas = { areas: consulta.datos?.areas ?? [], colonias: consulta.datos?.colonias ?? [] };
  const nombreDe = (lista, id) => lista.find((e) => e.id === id)?.nombre;
  const listo = consulta.datos?.tipo === tipo;
  const lista = useOrdenPaginado(listo ? consulta.datos.elementos : [], {
    campo: 'nombre',
    valorDe: (e, c) => (c === 'areaId' ? nombreDe(listas.areas, e.areaId) : c === 'coloniaId' ? nombreDe(listas.colonias, e.coloniaId) : c === 'activa' ? String(e.activa === false) : e[c]),
  });

  async function desactivar() {
    setDesactivando(true);
    try {
      await casos.desactivarElementoCatalogo(tipo, aDesactivar.id);
      avisos.exito(`“${aDesactivar.nombre}” ya no aparecerá en las listas. Los reportes que la usan se conservan.`, 'Desactivado');
      setADesactivar(null);
      setVersion((v) => v + 1);
    } catch (error) {
      avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos desactivarlo. Intenta de nuevo.');
    } finally {
      setDesactivando(false);
    }
  }

  const acciones = (e) => (
    <div className="flex flex-wrap gap-1" onClick={(ev) => ev.stopPropagation()}>
      <Boton variante="discreto" icono={PenLine} onClick={() => setEditando(e)}>
        Editar
      </Boton>
      {e.activa !== false && (
        <Boton variante="discreto" icono={CircleSlash} onClick={() => setADesactivar(e)}>
          Desactivar
        </Boton>
      )}
    </div>
  );

  const columnas = [
    { id: 'nombre', titulo: 'Nombre', ordenable: true, render: (e) => <span className="font-medium">{e.nombre}</span> },
    ...(tipo === 'categorias' ? [{ id: 'areaId', titulo: 'Área que la atiende', ordenable: true, render: (e) => nombreDe(listas.areas, e.areaId) ?? 'Sin área' }] : []),
    ...(tipo === 'vias'
      ? [
          { id: 'coloniaId', titulo: 'Colonia', ordenable: true, render: (e) => nombreDe(listas.colonias, e.coloniaId) ?? '—' },
          { id: 'tipo', titulo: 'Tipo', ordenable: true, render: (e) => NOMBRE_TIPO_VIA[e.tipo] ?? e.tipo },
        ]
      : []),
    { id: 'activa', titulo: 'Estado', ordenable: true, render: (e) => <InsigniaActivo activo={e.activa !== false} femenino={config.femenino} /> },
    { id: 'acciones', titulo: 'Acciones', render: acciones },
  ];

  return (
    <div className={`flex flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catálogos</h1>
        </div>
        <Boton icono={CirclePlus} onClick={() => setEditando('nuevo')} className="w-full sm:w-auto">
          {config.nuevo}
        </Boton>
      </header>

      <Pestanas
        etiqueta="Catálogos"
        pestanas={Object.entries(CATALOGOS).map(([id, c]) => ({ id, etiqueta: c.etiqueta }))}
        activa={tipo}
        alCambiar={(id) => {
          setTipo(id);
          setEditando(null);
        }}
      />

      <Tabla
        key={tipo}
        titulo={config.etiqueta}
        columnas={columnas}
        filas={lista.filas}
        cargando={!listo && !consulta.error}
        error={consulta.error}
        alReintentar={consulta.reintentar}
        orden={lista.orden}
        alOrdenar={lista.alOrdenar}
        paginacion={lista.paginacion}
        renderTarjeta={(e) => (
          <div className="flex flex-col gap-3 rounded-tarjeta border border-borde bg-superficie p-4 shadow-suave">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{e.nombre}</p>
                {tipo === 'categorias' && <p className="text-sm text-texto-suave">{nombreDe(listas.areas, e.areaId) ?? 'Sin área'}</p>}
                {tipo === 'vias' && (
                  <p className="text-sm text-texto-suave">
                    {nombreDe(listas.colonias, e.coloniaId)} · {NOMBRE_TIPO_VIA[e.tipo]}
                  </p>
                )}
              </div>
              <InsigniaActivo activo={e.activa !== false} femenino={config.femenino} />
            </div>
            {acciones(e)}
          </div>
        )}
        vacio={<EstadoVacio titulo={`Todavía no hay ${config.etiqueta.toLowerCase()}`} mensaje={`Agrega la primera con “${config.nuevo}”.`} />}
      />

      <PanelLateral abierto={Boolean(editando)} alCerrar={() => setEditando(null)} titulo={editando === 'nuevo' ? config.nuevo : `Editar ${config.uno}`}>
        {editando && (
          <Formulario
            key={`${tipo}-${editando === 'nuevo' ? 'nuevo' : editando.id}`}
            tipo={tipo}
            editando={editando}
            listas={listas}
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
        titulo={`¿Desactivar “${aDesactivar?.nombre ?? ''}”?`}
        mensaje="Ya no aparecerá para elegirla en reportes nuevos. Lo que ya está registrado se conserva."
        textoConfirmar="Desactivar"
        variante="peligro"
        cargando={desactivando}
        alCancelar={() => setADesactivar(null)}
        alConfirmar={desactivar}
      />
    </div>
  );
}
