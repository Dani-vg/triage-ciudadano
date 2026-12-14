// Valores permitidos del negocio y sus nombres en español sencillo.
// Esta capa no importa nada de afuera (ni React ni Axios).

export const CANALES = ['whatsapp', 'messenger', 'llamada', 'manual'];
export const NOMBRE_CANAL = {
  whatsapp: 'WhatsApp',
  messenger: 'Messenger',
  llamada: 'Llamada',
  manual: 'Captura manual',
};

export const PRIORIDADES = ['alta', 'media', 'baja'];
export const NOMBRE_PRIORIDAD = { alta: 'Alta', media: 'Media', baja: 'Baja' };

export const CATEGORIAS = ['bache', 'fugaAgua', 'alumbrado', 'basura', 'drenaje', 'otro'];
export const NOMBRE_CATEGORIA = {
  bache: 'Bache',
  fugaAgua: 'Fuga de agua',
  alumbrado: 'Alumbrado',
  basura: 'Basura',
  drenaje: 'Drenaje',
  otro: 'Otro',
};

export const ESTADOS = [
  'recibido',
  'clasificado',
  'pendienteValidacion',
  'turnado',
  'enAtencion',
  'atendido',
  'cerrado',
];
export const NOMBRE_ESTADO = {
  recibido: 'Recibido',
  clasificado: 'Clasificado',
  pendienteValidacion: 'Pendiente de validación',
  turnado: 'Turnado',
  enAtencion: 'En atención',
  atendido: 'Atendido',
  cerrado: 'Cerrado',
};

export const ROLES = ['administrador', 'supervisor', 'capturista', 'responsableArea', 'auditor'];
export const NOMBRE_ROL = {
  administrador: 'Administrador',
  supervisor: 'Supervisor',
  capturista: 'Capturista',
  responsableArea: 'Responsable de área',
  auditor: 'Auditor',
};

export const TIPOS_VIA = ['primaria', 'secundaria'];
export const NOMBRE_TIPO_VIA = { primaria: 'Primaria', secundaria: 'Secundaria' };
/** En las reglas de prioridad, una fila puede aplicar a cualquier tipo de vía. */
export const TIPOS_VIA_REGLA = ['cualquiera', 'primaria', 'secundaria'];

export const TIPOS_EVENTO = [
  'clasificacion',
  'correccion',
  'validacion',
  'turno',
  'cambioEstado',
  'reasignacion',
];
export const NOMBRE_TIPO_EVENTO = {
  clasificacion: 'Clasificación',
  correccion: 'Corrección',
  validacion: 'Validación',
  turno: 'Turno',
  cambioEstado: 'Cambio de estado',
  reasignacion: 'Reasignación',
};

export const TIPOS_AUTOR = ['ia', 'persona'];

export const TIPOS_CATALOGO = ['colonias', 'vias', 'categorias', 'areas', 'jerga'];

/** Periodos que aceptan los indicadores. */
export const PERIODOS = ['hoy', '7d', '30d'];
export const NOMBRE_PERIODO = { hoy: 'Hoy', '7d': '7 días', '30d': '30 días' };
export const DIAS_PERIODO = { hoy: 1, '7d': 7, '30d': 30 };

/** Metas del proyecto (documento de la Unidad 1). */
export const META_HORAS_TURNADO = 4;
export const META_PORCENTAJE_AUTOMATIZACION = 90;

/** México dejó el horario de verano en 2022: la hora del centro es UTC-6 todo el año. */
export const ZONA_HORARIA = 'America/Mexico_City';
export const DESFASE_MEXICO = '-06:00';

export const POR_PAGINA = 10;
