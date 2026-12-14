// Significado visual de estados, prioridades y canales.
// El color nunca va solo: siempre se acompaña de ícono y nombre.
import {
  ArrowDown,
  ArrowUp,
  CircleCheck,
  Inbox,
  Lock,
  MessageCircle,
  MessagesSquare,
  Minus,
  PenLine,
  Phone,
  Send,
  ShieldAlert,
  Tags,
  Wrench,
} from 'lucide-react';

export const ICONO_ESTADO = {
  recibido: Inbox,
  clasificado: Tags,
  pendienteValidacion: ShieldAlert,
  turnado: Send,
  enAtencion: Wrench,
  atendido: CircleCheck,
  cerrado: Lock,
};

/** Clases completas (Tailwind necesita verlas escritas tal cual). */
export const CLASES_ESTADO = {
  recibido: { insignia: 'bg-estado-recibido-suave text-estado-recibido', acento: 'text-estado-recibido', borde: 'border-t-estado-recibido' },
  clasificado: { insignia: 'bg-estado-clasificado-suave text-estado-clasificado', acento: 'text-estado-clasificado', borde: 'border-t-estado-clasificado' },
  pendienteValidacion: { insignia: 'bg-estado-validacion-suave text-estado-validacion', acento: 'text-estado-validacion', borde: 'border-t-estado-validacion' },
  turnado: { insignia: 'bg-estado-turnado-suave text-estado-turnado', acento: 'text-estado-turnado', borde: 'border-t-estado-turnado' },
  enAtencion: { insignia: 'bg-estado-atencion-suave text-estado-atencion', acento: 'text-estado-atencion', borde: 'border-t-estado-atencion' },
  atendido: { insignia: 'bg-estado-atendido-suave text-estado-atendido', acento: 'text-estado-atendido', borde: 'border-t-estado-atendido' },
  cerrado: { insignia: 'bg-estado-cerrado-suave text-estado-cerrado', acento: 'text-estado-cerrado', borde: 'border-t-estado-cerrado' },
};

export const ICONO_PRIORIDAD = { alta: ArrowUp, media: Minus, baja: ArrowDown };

export const CLASES_PRIORIDAD = {
  alta: { insignia: 'bg-prioridad-alta-suave text-prioridad-alta-texto', punto: 'bg-prioridad-alta' },
  media: { insignia: 'bg-prioridad-media-suave text-prioridad-media-texto', punto: 'bg-prioridad-media' },
  baja: { insignia: 'bg-prioridad-baja-suave text-prioridad-baja-texto', punto: 'bg-prioridad-baja' },
};

export const ICONO_CANAL = {
  whatsapp: MessageCircle,
  messenger: MessagesSquare,
  llamada: Phone,
  manual: PenLine,
};
