/** Une clases de Tailwind ignorando las vacías: unir('a', cond && 'b'). */
export const unir = (...clases) => clases.filter(Boolean).join(' ');
