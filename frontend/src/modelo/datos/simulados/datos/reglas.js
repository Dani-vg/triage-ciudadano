// Regla de prioridad de ejemplo (versión 1). Es una propuesta inicial que debe validarse
// con el personal operativo. Solo la usan los datos simulados y la pantalla de Reglas.
export const VERSION_INICIAL_REGLAS = {
  version: 1,
  descripcion: 'Propuesta inicial: fugas y drenaje siempre urgentes; alumbrado urgente en vías primarias',
  autor: 'Laura Méndez',
  vigente: true,
  filas: [
    { categoria: 'fugaAgua', tipoVia: 'cualquiera', prioridad: 'alta', requiereRevisionHumana: false },
    { categoria: 'drenaje', tipoVia: 'cualquiera', prioridad: 'alta', requiereRevisionHumana: false },
    { categoria: 'alumbrado', tipoVia: 'primaria', prioridad: 'alta', requiereRevisionHumana: false },
    { categoria: 'alumbrado', tipoVia: 'secundaria', prioridad: 'media', requiereRevisionHumana: false },
    { categoria: 'bache', tipoVia: 'cualquiera', prioridad: 'media', requiereRevisionHumana: false },
    { categoria: 'basura', tipoVia: 'cualquiera', prioridad: 'baja', requiereRevisionHumana: false },
    { categoria: 'otro', tipoVia: 'cualquiera', prioridad: 'baja', requiereRevisionHumana: true },
  ],
};
