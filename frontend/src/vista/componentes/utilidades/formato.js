// Formatos de fecha y tamaño en español de México.
const ZONA = 'America/Mexico_City';
const relativo = new Intl.RelativeTimeFormat('es-MX', { numeric: 'auto' });

const PASOS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "hace 2 horas", "hace 5 minutos", "ayer". */
export function tiempoRelativo(fecha, ahora = new Date()) {
  if (!fecha) return '';
  const segundos = Math.round((new Date(fecha).getTime() - ahora.getTime()) / 1000);
  if (Math.abs(segundos) < 60) return 'hace un momento';
  for (const [unidad, tamano] of PASOS) {
    if (Math.abs(segundos) >= tamano) return relativo.format(Math.round(segundos / tamano), unidad);
  }
  return 'hace un momento';
}

/** "12 dic 2026, 10:30". */
export function fechaLegible(fecha) {
  if (!fecha) return '';
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: ZONA,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(fecha));
}

/** "1.2 MB". */
export function tamanoArchivo(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
