// Reglas de prioridad: la tabla de decisión vigente, legible para cualquiera, y el historial de versiones.
// El administrador edita y publica una nueva versión; el supervisor y el auditor solo consultan.
// Nunca se muestra código ni fórmulas.
import { useState } from 'react';
import { ChevronDown, ChevronUp, History, PenLine, Upload } from 'lucide-react';
import { ErrorValidacion, esErrorNegocio } from '../../../modelo/errores/index.js';
import { validarVersionReglas } from '../../../modelo/reglas/reglaPrioridad.js';
import { AreaTexto, Boton, ErrorCarga, EsqueletoTabla, TablaReglas, useAvisos, VentanaConfirmacion } from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { fechaLegible } from '../../componentes/utilidades/formato.js';
import { unir } from '../../componentes/utilidades/clases.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../inicio/useConsulta.js';

function Tarjeta({ titulo, subtitulo, accion, children }) {
  return (
    <section className="flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{titulo}</h2>
          {subtitulo && <p className="mt-1 text-texto-suave">{subtitulo}</p>}
        </div>
        {accion}
      </header>
      {children}
    </section>
  );
}

function Historial({ versiones, categorias }) {
  const [abierta, setAbierta] = useState(null);
  return (
    <ol className="flex flex-col divide-y divide-borde">
      {versiones.map((v) => (
        <li key={v.version} className="py-4 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                Versión {v.version}
                <span
                  className={unir(
                    'rounded-full px-2.5 py-0.5 text-sm font-medium',
                    v.vigente ? 'bg-primario-suave text-primario-texto' : 'bg-sutil text-texto-suave',
                  )}
                >
                  {v.vigente ? 'Vigente' : 'Anterior'}
                </span>
              </p>
              <p className="mt-1 text-texto-suave">{v.descripcion}</p>
              <p className="mt-1 text-sm text-texto-tenue">
                {v.autor}
                {v.fecha ? ` · ${fechaLegible(v.fecha)}` : ''}
              </p>
            </div>
            <Boton
              variante="discreto"
              iconoDerecha={abierta === v.version ? ChevronUp : ChevronDown}
              aria-expanded={abierta === v.version}
              onClick={() => setAbierta((a) => (a === v.version ? null : v.version))}
            >
              {abierta === v.version ? 'Ocultar' : 'Ver tabla'}
            </Boton>
          </div>
          {abierta === v.version && (
            <div className={`mt-4 ${animar('fadeIn', { rapida: true })}`}>
              <TablaReglas filas={v.filas} categorias={categorias} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function PaginaReglas() {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const { puedeEditar } = useSesion();
  const editable = puedeEditar('reglas');
  const [version, setVersion] = useState(0);
  const [borrador, setBorrador] = useState(null);
  const [descripcion, setDescripcion] = useState('');
  const [errores, setErrores] = useState({});
  const [confirmar, setConfirmar] = useState(false);
  const [publicando, setPublicando] = useState(false);

  const consulta = useConsulta(
    () =>
      Promise.all([casos.verReglasVigentes(), casos.listarVersionesReglas(), casos.listarCatalogo('categorias')]).then(([vigente, versiones, categorias]) => ({
        vigente,
        versiones,
        categorias,
      })),
    [version],
  );
  const categorias = (consulta.datos?.categorias ?? []).map((c) => ({ id: c.id, nombre: c.nombre }));
  const vigente = consulta.datos?.vigente;

  function revisar() {
    const resultado = validarVersionReglas(borrador, descripcion);
    setErrores(resultado.errores);
    if (resultado.valido) setConfirmar(true);
  }

  async function publicar() {
    setPublicando(true);
    try {
      const nueva = await casos.crearVersionReglas(borrador, descripcion);
      await casos.activarVersionReglas(nueva.version);
      avisos.exito(`Los reportes nuevos se evaluarán con la versión ${nueva.version}.`, 'Reglas publicadas');
      setConfirmar(false);
      setBorrador(null);
      setDescripcion('');
      setErrores({});
      setVersion((v) => v + 1);
    } catch (error) {
      setConfirmar(false);
      if (error instanceof ErrorValidacion) setErrores(error.porCampo);
      else avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos publicar las reglas. Intenta de nuevo.');
    } finally {
      setPublicando(false);
    }
  }

  const erroresTabla = Object.fromEntries(Object.entries(errores).filter(([k]) => k.startsWith('filas.')));

  return (
    <div className={`mx-auto flex w-full max-w-4xl flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Reglas de prioridad</h1>
        {!editable && <p className="mt-1 text-texto-suave">Solo consulta</p>}
      </header>

      {consulta.error ? (
        <div className="rounded-tarjeta border border-borde bg-superficie shadow-suave">
          <ErrorCarga mensaje={consulta.error} alReintentar={consulta.reintentar} />
        </div>
      ) : !consulta.datos ? (
        <EsqueletoTabla filas={6} columnas={4} />
      ) : borrador ? (
        <Tarjeta titulo="Editar reglas" subtitulo={`Partes de la versión ${vigente.version}. Al publicar, los reportes nuevos usarán la nueva versión.`}>
          {errores.filas && (
            <p role="alert" className="rounded-campo border border-error/30 bg-error-suave px-4 py-3 font-medium text-error">
              {errores.filas}
            </p>
          )}
          <TablaReglas filas={borrador} categorias={categorias} editable alCambiar={setBorrador} errores={erroresTabla} />
          <AreaTexto
            etiqueta="¿Qué cambió en esta versión?"
            requerido
            maximo={200}
            filas={2}
            placeholder="Por ejemplo: los baches en vías primarias ahora son prioridad alta"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            error={errores.descripcion}
          />
          <div className="flex flex-col-reverse gap-3 border-t border-borde pt-5 sm:flex-row sm:justify-end">
            <Boton
              variante="secundario"
              onClick={() => {
                setBorrador(null);
                setErrores({});
              }}
            >
              Cancelar
            </Boton>
            <Boton icono={Upload} onClick={revisar}>
              Publicar nueva versión
            </Boton>
          </div>
        </Tarjeta>
      ) : (
        <>
          <Tarjeta
            titulo={`Versión ${vigente.version} (vigente)`}
            subtitulo={vigente.descripcion}
            accion={
              editable && (
                <Boton variante="secundario" icono={PenLine} onClick={() => setBorrador(vigente.filas.map((f) => ({ ...f })))} className="w-full sm:w-auto">
                  Editar reglas
                </Boton>
              )
            }
          >
            <TablaReglas filas={vigente.filas} categorias={categorias} />
          </Tarjeta>
          <Tarjeta
            titulo={
              <span className="flex items-center gap-2">
                <History className="size-5 text-texto-suave" aria-hidden="true" />
                Historial de versiones
              </span>
            }
          >
            <Historial versiones={consulta.datos.versiones} categorias={categorias} />
          </Tarjeta>
        </>
      )}

      <VentanaConfirmacion
        abierto={confirmar}
        titulo="¿Publicar la nueva versión?"
        mensaje="Los reportes nuevos se evaluarán con estas reglas. Los que ya están clasificados no cambian."
        textoConfirmar="Publicar"
        cargando={publicando}
        alCancelar={() => setConfirmar(false)}
        alConfirmar={publicar}
      />
    </div>
  );
}
