// Colores para Recharts, tomados de los tokens (cambian solos con el modo oscuro).
// Las gráficas usan azules y gris; SOLO la de prioridad usa rojo, ámbar y verde.
export const COLORES_SERIES = [
  'var(--color-grafica-1)',
  'var(--color-grafica-2)',
  'var(--color-grafica-3)',
  'var(--color-grafica-4)',
];
export const COLOR_PRINCIPAL_GRAFICA = 'var(--color-grafica-1)';
export const COLORES_PRIORIDAD = {
  alta: 'var(--color-prioridad-alta)',
  media: 'var(--color-prioridad-media)',
  baja: 'var(--color-prioridad-baja)',
};
export const COLOR_REJILLA = 'var(--color-grafica-rejilla)';
export const COLOR_TEXTO_EJES = 'var(--color-texto-suave)';
/** Estilo del cuadro que aparece al pasar sobre la gráfica. */
export const ESTILO_TOOLTIP = {
  background: 'var(--color-superficie)',
  border: '1px solid var(--color-borde)',
  borderRadius: 'var(--radius-campo)',
  boxShadow: 'var(--shadow-media)',
  color: 'var(--color-texto)',
  fontSize: '0.875rem',
};
