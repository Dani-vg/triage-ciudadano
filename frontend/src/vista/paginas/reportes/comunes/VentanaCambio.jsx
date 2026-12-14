// "Corregir categoría", "Corregir prioridad" y "Cambiar de área". Toda corrección pide un motivo corto
// y queda en la línea de tiempo con quién, cuándo y por qué (lo registra el repositorio).
import { useEffect, useState } from 'react';
import { NOMBRE_PRIORIDAD, PRIORIDADES } from '../../../../modelo/entidades/constantes.js';
import { ErrorValidacion, esErrorNegocio } from '../../../../modelo/errores/index.js';
import { validarCorreccion, validarReasignacion } from '../../../../modelo/reglas/reporte.js';
import { AreaTexto, Selector, useAvisos, VentanaConfirmacion } from '../../../componentes/index.js';
import { useCasosUso } from '../../../../controlador/contexto/sesion/useCasosUso.js';

const MODOS = {
  categoria: { titulo: 'Corregir categoría', etiqueta: 'Categoría correcta', boton: 'Guardar corrección' },
  prioridad: { titulo: 'Corregir prioridad', etiqueta: 'Prioridad correcta', boton: 'Guardar corrección' },
  area: { titulo: 'Cambiar de área', etiqueta: 'Área que debe atenderlo', boton: 'Cambiar de área' },
};

/**
 * @param {{ modo: 'categoria'|'prioridad'|'area'|null, reporte, catalogos, alCerrar, alListo: (reporte) => void }} props
 */
export default function VentanaCambio({ modo, reporte, catalogos, alCerrar, alListo }) {
  const casos = useCasosUso();
  const avisos = useAvisos();
  const [valor, setValor] = useState('');
  const [motivo, setMotivo] = useState('');
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [ultimoModo, setUltimoModo] = useState(modo);
  if (modo && modo !== ultimoModo) setUltimoModo(modo);
  const vista = MODOS[modo ?? ultimoModo] ?? MODOS.categoria;
  const campo = (modo ?? ultimoModo) === 'area' ? 'areaId' : (modo ?? ultimoModo);

  useEffect(() => {
    if (!modo) return;
    setValor('');
    setMotivo('');
    setErrores({});
  }, [modo]);

  const opciones =
    modo === 'prioridad'
      ? PRIORIDADES.map((p) => ({ valor: p, etiqueta: NOMBRE_PRIORIDAD[p] }))
      : (modo === 'area' ? catalogos.activas.areas : catalogos.activas.categorias).map((e) => ({ valor: e.id, etiqueta: e.nombre }));
  const actual = reporte && (modo === 'area' ? reporte.areaId : reporte[modo]);

  async function guardar() {
    const revision = modo === 'area' ? validarReasignacion(valor, motivo) : validarCorreccion({ [modo]: valor }, motivo);
    const propios = { ...revision.errores };
    if (!propios[campo] && valor && valor === actual) {
      propios[campo] = modo === 'area' ? 'El reporte ya está en esa área' : 'Elige un valor distinto al actual';
    }
    if (Object.keys(propios).length) {
      setErrores(propios);
      return;
    }
    setEnviando(true);
    try {
      const nuevo =
        modo === 'area'
          ? await casos.reasignarReporte(reporte.id, valor, motivo)
          : await casos.corregirReporte(reporte.id, { [modo]: valor }, motivo);
      const aValidacion = nuevo.estado === 'pendienteValidacion' && reporte.estado !== 'pendienteValidacion';
      avisos.exito(
        aValidacion ? 'Ahora es prioridad alta: espera la confirmación en Validaciones.' : 'El cambio quedó registrado en la línea de tiempo.',
        modo === 'area' ? `Se cambió a ${catalogos.nombreArea(valor)}` : 'Corrección guardada',
      );
      alListo(nuevo);
    } catch (error) {
      if (error instanceof ErrorValidacion) setErrores(error.porCampo);
      else avisos.error(esErrorNegocio(error) ? error.message : 'No pudimos guardar el cambio. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <VentanaConfirmacion
      abierto={Boolean(modo)}
      titulo={vista.titulo}
      mensaje={reporte ? `${reporte.folio}. El cambio queda registrado con tu nombre y el motivo.` : undefined}
      textoConfirmar={vista.boton}
      cargando={enviando}
      alCancelar={alCerrar}
      alConfirmar={guardar}
    >
      <div className="flex flex-col gap-4">
        <Selector
          etiqueta={vista.etiqueta}
          requerido
          placeholder="Elige una opción"
          opciones={opciones}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          error={errores[campo] ?? errores.categoria}
          disabled={enviando}
        />
        <AreaTexto
          etiqueta="Motivo"
          requerido
          maximo={300}
          filas={3}
          placeholder="Por ejemplo: es una tubería de agua potable, no de drenaje"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          error={errores.motivo}
          disabled={enviando}
        />
      </div>
    </VentanaConfirmacion>
  );
}
