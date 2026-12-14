// Nuevo reporte: formulario corto de una columna. Los mensajes de error salen de las reglas del arquitecto.
// Al guardar se muestra el folio y, cuando llega, lo que sugirió la IA, para corregirlo ahí mismo antes de turnar.
// Decisiones del usuario: la fecha y hora se pide solo si el canal no es captura manual; se incluye el nombre de contacto.
import { useEffect, useRef, useState } from 'react';
import { CircleCheck, FilePlus2, Send } from 'lucide-react';
import { CANALES, NOMBRE_CANAL } from '../../../modelo/entidades/constantes.js';
import { ErrorValidacion, esErrorNegocio } from '../../../modelo/errores/index.js';
import { validarCampoNuevoReporte, validarNuevoReporte } from '../../../modelo/reglas/reporte.js';
import { estadosPermitidos, evaluarCorreccion } from '../../../modelo/reglas/transiciones.js';
import {
  AreaTexto,
  BarraConfianza,
  Boton,
  BuscadorColonias,
  CajaExplicacion,
  CampoFechaHora,
  CampoTexto,
  ErrorCarga,
  Esqueleto,
  InsigniaEstado,
  InsigniaPrioridad,
  Selector,
  SubirFoto,
  useAvisos,
  VentanaConfirmacion,
} from '../../componentes/index.js';
import { animar } from '../../componentes/utilidades/animacion.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { useCasosUso } from '../../../controlador/contexto/sesion/useCasosUso.js';
import { ahoraParaCampo } from './comunes/fechas.js';
import { mover, textoHecho } from './comunes/movimientos.js';
import { useCatalogos } from './comunes/useCatalogos.js';
import VentanaCambio from './comunes/VentanaCambio.jsx';

const VACIO = {
  canal: '',
  fechaReporte: '',
  descripcion: '',
  coloniaId: '',
  viaId: '',
  referencia: '',
  contactoNombre: '',
  contactoTelefono: '',
  foto: null,
};
const ORDEN_CAMPOS = ['canal', 'fechaReporte', 'descripcion', 'coloniaId', 'viaId', 'referencia', 'contactoNombre', 'contactoTelefono', 'foto'];
const pideFecha = (canal) => Boolean(canal) && canal !== 'manual';

/** Lo que se envía: sin la fecha cuando es captura manual (vacía = ahora, lo resuelve el dominio). */
const paraEnviar = (datos) => ({ ...datos, fechaReporte: pideFecha(datos.canal) ? datos.fechaReporte : '' });

function Resultado({ guardado, catalogos, alOtro }) {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const { usuario } = useSesion();
  const [reporte, setReporte] = useState(guardado);
  const [modo, setModo] = useState(null);
  const [confirmar, setConfirmar] = useState(false);
  const [turnando, setTurnando] = useState(false);

  // La IA lo clasifica unos segundos después: se escucha el cambio de este reporte.
  useEffect(() => {
    const cancelar = casos.suscribirseCambios(({ tipo, datos }) => {
      if (['reporteCambio', 'validacionNueva'].includes(tipo) && datos?.id === guardado.id) setReporte(datos);
    });
    return () => cancelar?.();
  }, [casos, guardado.id]);

  const actor = { tipo: 'persona', ...usuario };
  const puedeCorregir = evaluarCorreccion(reporte, actor).permitido;
  const puedeTurnar = estadosPermitidos(reporte, actor).includes('turnado');
  const clasificando = reporte.estado === 'recibido';

  async function turnar() {
    setTurnando(true);
    try {
      const nuevo = await mover(casos, reporte, 'turnado');
      setReporte(nuevo);
      setConfirmar(false);
      avisos.exito(textoHecho(reporte, 'turnado', catalogos.nombreArea(nuevo.areaId)));
    } catch (error) {
      avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos turnar el reporte. Intenta de nuevo.');
    } finally {
      setTurnando(false);
    }
  }

  return (
    <section aria-live="polite" className={`flex flex-col gap-6 rounded-tarjeta border border-borde bg-superficie p-6 shadow-suave ${animar('fadeIn', { rapida: true })}`}>
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-exito-suave text-exito">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Reporte guardado con el folio {reporte.folio}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-texto-suave">
            {catalogos.nombreColonia(reporte.coloniaId)} <InsigniaEstado estado={reporte.estado} />
          </p>
        </div>
      </div>

      {clasificando ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <p className="text-texto-suave">El sistema está sugiriendo la categoría y la prioridad…</p>
          <Esqueleto className="h-10 w-2/3" />
          <Esqueleto className="h-16 w-full" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-texto-suave">Lo que sugirió el sistema</h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-semibold">{catalogos.nombreCategoria(reporte.categoria)}</span>
            <InsigniaPrioridad prioridad={reporte.prioridad} />
            <span className="text-texto-suave">· {catalogos.nombreArea(reporte.areaId)}</span>
          </div>
          <BarraConfianza porcentaje={reporte.confianzaIA} palabrasClave={reporte.palabrasClave} requiereRevisionHumana={reporte.requiereRevisionHumana} />
          {reporte.explicacionPrioridad && (
            <CajaExplicacion prioridad={reporte.prioridad} explicacion={reporte.explicacionPrioridad} versionReglas={reporte.versionReglas} />
          )}
          {reporte.estado === 'pendienteValidacion' && (
            <p className="rounded-campo bg-sutil px-4 py-3 text-texto-suave">Es prioridad alta: espera la confirmación del supervisor en Validaciones.</p>
          )}
          {reporte.estado === 'turnado' && (
            <p className="rounded-campo bg-sutil px-4 py-3 text-texto-suave">Ya se turnó a {catalogos.nombreArea(reporte.areaId)}.</p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-borde pt-5">
        {puedeTurnar && (
          <Boton icono={Send} onClick={() => setConfirmar(true)} className="sm:self-start">
            Turnar al área
          </Boton>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {puedeCorregir && !clasificando && (
            <>
              <Boton variante="secundario" onClick={() => setModo('categoria')}>
                Corregir categoría
              </Boton>
              <Boton variante="secundario" onClick={() => setModo('prioridad')}>
                Corregir prioridad
              </Boton>
              <Boton variante="secundario" onClick={() => setModo('area')}>
                Cambiar de área
              </Boton>
            </>
          )}
          <Boton variante="discreto" icono={FilePlus2} onClick={alOtro}>
            Capturar otro reporte
          </Boton>
        </div>
      </div>

      <VentanaCambio
        modo={modo}
        reporte={reporte}
        catalogos={catalogos}
        alCerrar={() => setModo(null)}
        alListo={(nuevo) => {
          setModo(null);
          setReporte(nuevo);
        }}
      />
      <VentanaConfirmacion
        abierto={confirmar}
        titulo="¿Turnar este reporte?"
        mensaje={`¿Seguro que quieres turnar este reporte a ${catalogos.nombreArea(reporte.areaId)}?`}
        textoConfirmar="Turnar al área"
        cargando={turnando}
        alCancelar={() => setConfirmar(false)}
        alConfirmar={turnar}
      />
    </section>
  );
}

export default function PaginaNuevoReporte() {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const catalogos = useCatalogos();
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [guardado, setGuardado] = useState(null);
  const [vias, setVias] = useState({ lista: [], cargando: false });
  const [claveFoto, setClaveFoto] = useState(0);
  const formulario = useRef(null);

  // Calles de la colonia elegida.
  useEffect(() => {
    if (!datos.coloniaId) {
      setVias({ lista: [], cargando: false });
      return undefined;
    }
    let vigente = true;
    setVias({ lista: [], cargando: true });
    casos.listarCatalogo('vias', { coloniaId: datos.coloniaId, activos: true }).then(
      (lista) => vigente && setVias({ lista, cargando: false }),
      () => vigente && setVias({ lista: [], cargando: false }),
    );
    return () => {
      vigente = false;
    };
  }, [datos.coloniaId, casos]);

  const cambiar = (campo, valor) => {
    setDatos((d) => {
      const nuevo = { ...d, [campo]: valor };
      if (campo === 'coloniaId') nuevo.viaId = '';
      if (campo === 'canal' && pideFecha(valor) && !d.fechaReporte) nuevo.fechaReporte = ahoraParaCampo();
      return nuevo;
    });
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };
  const revisar = (campo, valores = datos) => setErrores((e) => ({ ...e, [campo]: validarCampoNuevoReporte(campo, paraEnviar(valores)) ?? undefined }));
  const props = (campo) => ({
    name: campo,
    value: datos[campo],
    onChange: (e) => cambiar(campo, e.target.value),
    onBlur: () => revisar(campo),
    error: errores[campo],
    disabled: enviando,
  });

  function enfocarPrimerError(porCampo) {
    const primero = ORDEN_CAMPOS.find((c) => porCampo[c]);
    formulario.current?.querySelector(`[name="${primero}"]`)?.focus();
  }

  async function guardar(evento) {
    evento.preventDefault();
    const revision = validarNuevoReporte(paraEnviar(datos));
    if (!revision.valido) {
      setErrores(revision.errores);
      enfocarPrimerError(revision.errores);
      return;
    }
    setEnviando(true);
    try {
      const resultado = await casos.crearReporte(paraEnviar(datos));
      if (resultado.pendiente) {
        avisos.advertencia('Guardado sin conexión; se enviará solo al volver internet', 'Sin conexión');
        reiniciar();
      } else {
        setGuardado(resultado.reporte);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      if (error instanceof ErrorValidacion) {
        setErrores(error.porCampo);
        enfocarPrimerError(error.porCampo);
      } else {
        avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos guardar el reporte. Intenta de nuevo.');
      }
    } finally {
      setEnviando(false);
    }
  }

  function reiniciar() {
    setDatos(VACIO);
    setErrores({});
    setGuardado(null);
    setClaveFoto((n) => n + 1);
  }

  return (
    <div className={`mx-auto flex w-full max-w-2xl flex-col gap-6 ${animar('fadeIn', { rapida: true })}`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Nuevo reporte</h1>
        <p className="mt-1 text-texto-suave">Captura un reporte que llegó por teléfono, en persona o por mensaje.</p>
      </header>

      {guardado ? (
        <Resultado key={guardado.id} guardado={guardado} catalogos={catalogos} alOtro={reiniciar} />
      ) : catalogos.error ? (
        <div className="rounded-tarjeta border border-borde bg-superficie shadow-suave">
          <ErrorCarga mensaje={catalogos.error} alReintentar={catalogos.reintentar} />
        </div>
      ) : (
        <form ref={formulario} onSubmit={guardar} noValidate className="flex flex-col gap-5 rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave sm:p-6">
          <Selector
            etiqueta="Canal"
            requerido
            placeholder="Elige por dónde llegó"
            opciones={CANALES.map((c) => ({ valor: c, etiqueta: NOMBRE_CANAL[c] }))}
            {...props('canal')}
            onBlur={() => revisar('canal')}
          />
          {pideFecha(datos.canal) && (
            <CampoFechaHora etiqueta="Fecha y hora del reporte" requerido ayuda="Cuándo llegó el mensaje o la llamada" {...props('fechaReporte')} />
          )}
          <AreaTexto etiqueta="Descripción" requerido maximo={1000} placeholder="¿Qué está pasando?" {...props('descripcion')} />
          {catalogos.cargando ? (
            <Esqueleto className="h-20 w-full" />
          ) : (
            <BuscadorColonias
              colonias={catalogos.activas.colonias}
              valor={datos.coloniaId || null}
              alCambiar={(id) => {
                cambiar('coloniaId', id ?? '');
                if (id) setErrores((e) => ({ ...e, coloniaId: undefined }));
              }}
              alSalir={() => revisar('coloniaId')}
              error={errores.coloniaId}
              requerido
              disabled={enviando}
            />
          )}
          <Selector
            etiqueta="Calle"
            opcional
            ayuda="Si la sabes, ayuda a priorizar"
            placeholder={!datos.coloniaId ? 'Primero elige la colonia' : vias.cargando ? 'Cargando calles…' : 'Elige la calle'}
            opciones={vias.lista.map((v) => ({ valor: v.id, etiqueta: v.nombre }))}
            {...props('viaId')}
            disabled={enviando || !datos.coloniaId || vias.cargando}
          />
          <CampoTexto etiqueta="Referencia" opcional placeholder="Por ejemplo: frente a la escuela" {...props('referencia')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <CampoTexto etiqueta="Nombre de contacto" opcional autoComplete="off" {...props('contactoNombre')} />
            <CampoTexto etiqueta="Teléfono de contacto" opcional inputMode="numeric" autoComplete="off" placeholder="10 números" {...props('contactoTelefono')} />
          </div>
          <SubirFoto
            key={claveFoto}
            valor={datos.foto}
            alCambiar={(foto) => {
              const nuevos = { ...datos, foto };
              setDatos(nuevos);
              revisar('foto', nuevos);
            }}
            error={errores.foto}
            disabled={enviando}
          />
          <div className="flex border-t border-borde pt-5 sm:justify-end">
            <Boton type="submit" cargando={enviando} className="w-full sm:w-auto">
              Guardar reporte
            </Boton>
          </div>
        </form>
      )}
    </div>
  );
}
