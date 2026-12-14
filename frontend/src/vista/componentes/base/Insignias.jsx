import {
  NOMBRE_CANAL,
  NOMBRE_ESTADO,
  NOMBRE_PRIORIDAD,
} from '../../../modelo/entidades/constantes.js';
import { unir } from '../utilidades/clases.js';
import { CLASES_ESTADO, CLASES_PRIORIDAD, ICONO_CANAL, ICONO_ESTADO, ICONO_PRIORIDAD } from '../utilidades/significados.js';

const BASE = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium whitespace-nowrap';

/** Prioridad: alta (rojo), media (ámbar) o baja (verde), siempre con ícono y nombre. */
export function InsigniaPrioridad({ prioridad, className }) {
  if (!prioridad) {
    return <span className={unir(BASE, 'bg-sutil text-texto-suave', className)}>Sin prioridad</span>;
  }
  const Icono = ICONO_PRIORIDAD[prioridad];
  return (
    <span className={unir(BASE, CLASES_PRIORIDAD[prioridad].insignia, className)}>
      <Icono className="size-4" aria-hidden="true" />
      <span>
        <span className="sr-only">Prioridad </span>
        {NOMBRE_PRIORIDAD[prioridad]}
      </span>
    </span>
  );
}

/** Estado del reporte, con su color, ícono y nombre. */
export function InsigniaEstado({ estado, className }) {
  const Icono = ICONO_ESTADO[estado];
  return (
    <span className={unir(BASE, CLASES_ESTADO[estado]?.insignia, className)}>
      {Icono && <Icono className="size-4" aria-hidden="true" />}
      <span>
        <span className="sr-only">Estado: </span>
        {NOMBRE_ESTADO[estado] ?? estado}
      </span>
    </span>
  );
}

/** Canal por donde llegó el reporte. Neutra: no compite con la prioridad ni el estado. */
export function InsigniaCanal({ canal, className }) {
  const Icono = ICONO_CANAL[canal];
  return (
    <span className={unir(BASE, 'border border-borde bg-superficie text-texto-suave', className)}>
      {Icono && <Icono className="size-4" aria-hidden="true" />}
      <span>
        <span className="sr-only">Llegó por </span>
        {NOMBRE_CANAL[canal] ?? canal}
      </span>
    </span>
  );
}
