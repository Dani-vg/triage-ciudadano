import { Bot, User } from 'lucide-react';
import {
  NOMBRE_CATEGORIA,
  NOMBRE_ESTADO,
  NOMBRE_PRIORIDAD,
  NOMBRE_TIPO_EVENTO,
} from '../../../modelo/entidades/constantes.js';
import { unir } from '../utilidades/clases.js';
import { fechaLegible, tiempoRelativo } from '../utilidades/formato.js';

/** Convierte un valor guardado en texto para personas. */
function legible(campo, valor, nombresAreas) {
  if (valor === null || valor === undefined || valor === '') return 'sin asignar';
  if (typeof valor === 'object') {
    const partes = [];
    if (valor.categoria) partes.push(NOMBRE_CATEGORIA[valor.categoria] ?? valor.categoria);
    if (valor.prioridad) partes.push(`prioridad ${NOMBRE_PRIORIDAD[valor.prioridad]?.toLowerCase()}`);
    return partes.join(', ');
  }
  if (campo === 'estado') return NOMBRE_ESTADO[valor] ?? valor;
  if (campo === 'categoria') return NOMBRE_CATEGORIA[valor] ?? valor;
  if (campo === 'prioridad') return NOMBRE_PRIORIDAD[valor] ?? valor;
  if (campo === 'areaId') return nombresAreas?.[valor] ?? valor;
  return String(valor);
}

const NOMBRE_CAMPO = { categoria: 'Categoría', prioridad: 'Prioridad', areaId: 'Área', estado: 'Estado' };

/** Texto de un cambio para personas ("Bache → Fuga de agua"). También lo usa la Bitácora. */
export function describirEvento(evento, nombresAreas) {
  const nuevo = legible(evento.campo, evento.valorNuevo, nombresAreas);
  switch (evento.tipo) {
    case 'clasificacion':
      return `Clasificado como ${nuevo}`;
    case 'correccion':
      return `${NOMBRE_CAMPO[evento.campo] ?? 'Dato'}: ${legible(evento.campo, evento.valorAnterior, nombresAreas)} → ${nuevo}`;
    case 'reasignacion':
      return evento.valorNuevo ? `Cambio de área: ${legible('areaId', evento.valorAnterior, nombresAreas)} → ${nuevo}` : 'Pidió cambiar de área';
    case 'turno':
    case 'validacion':
    case 'cambioEstado':
      return `${legible('estado', evento.valorAnterior)} → ${nuevo}`;
    default:
      return nuevo;
  }
}

/**
 * Línea de tiempo: cada cambio con quién (la IA o una persona), cuándo y por qué.
 * `eventos` en orden (más antiguo primero). `nombresAreas`: { [areaId]: nombre }.
 */
export default function LineaTiempo({ eventos = [], nombresAreas, className }) {
  return (
    <ol className={unir('relative flex flex-col gap-5', className)}>
      {eventos.map((evento, i) => {
        const esIA = evento.autor?.tipo === 'ia';
        const Icono = esIA ? Bot : User;
        return (
          <li key={evento.id ?? i} className="relative flex gap-3">
            {i < eventos.length - 1 && <span className="absolute top-10 -bottom-5 left-5 w-0.5 -translate-x-1/2 bg-borde" aria-hidden="true" />}
            <span
              className={unir(
                'relative flex size-10 shrink-0 items-center justify-center rounded-full',
                esIA ? 'bg-primario-suave text-primario-texto' : 'bg-sutil text-texto-suave',
              )}
            >
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="font-medium">
                {NOMBRE_TIPO_EVENTO[evento.tipo] ?? evento.tipo}
                <span className="font-normal text-texto-suave"> · {describirEvento(evento, nombresAreas)}</span>
              </p>
              <p className="text-sm text-texto-suave">
                <span className="font-medium text-texto">{esIA ? 'Sistema (IA)' : evento.autor?.nombre}</span>
                {' · '}
                <time dateTime={evento.fecha} title={fechaLegible(evento.fecha)}>
                  {tiempoRelativo(evento.fecha)}
                </time>
              </p>
              {evento.motivo && <p className="mt-1.5 rounded-campo bg-sutil px-3 py-2 text-sm text-texto-suave">{evento.motivo}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
