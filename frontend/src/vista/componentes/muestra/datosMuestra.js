// Datos SOLO para la página de muestra de componentes (no se usan en la aplicación).
const hace = (horas) => new Date(Date.now() - horas * 3600 * 1000).toISOString();

export const COLONIAS_MUESTRA = [
  { id: 'c1', nombre: 'Lomas del Río', forma: 'M10 10 L105 10 L98 82 L115 158 L60 142 L10 150 Z' },
  { id: 'c2', nombre: 'El Mirador', forma: 'M105 10 L205 10 L212 75 L200 140 L160 152 L115 158 L98 82 Z' },
  { id: 'c3', nombre: 'San Antonio', forma: 'M205 10 L300 10 L290 88 L292 162 L248 146 L200 140 L212 75 Z' },
  { id: 'c4', nombre: 'Los Olivos', forma: 'M300 10 L390 10 L390 148 L340 158 L292 162 L290 88 Z' },
  { id: 'c5', nombre: 'La Esperanza', forma: 'M10 150 L60 142 L115 158 L108 222 L100 290 L10 290 Z' },
  { id: 'c6', nombre: 'Centro', forma: 'M115 158 L160 152 L200 140 L202 215 L210 290 L100 290 L108 222 Z' },
  { id: 'c7', nombre: 'Insurgentes', forma: 'M200 140 L248 146 L292 162 L300 228 L295 290 L210 290 L202 215 Z' },
  { id: 'c8', nombre: 'Valle Verde', forma: 'M292 162 L340 158 L390 148 L390 290 L295 290 L300 228 Z' },
];

export const VALORES_MAPA = { c1: 0, c2: 50, c3: 67, c4: 50, c5: 33, c6: 25, c7: 33, c8: null };

const base = { canal: 'whatsapp', confianzaIA: 90, palabrasClave: [], requiereRevisionHumana: false };
export const REPORTES_MUESTRA = [
  { ...base, id: 'r1', folio: 'REP-2026-0018', categoria: 'fugaAgua', prioridad: 'alta', estado: 'pendienteValidacion', coloniaId: 'c5', areaId: 'a1', fechaReporte: hace(3) },
  { ...base, id: 'r2', folio: 'REP-2026-0017', categoria: 'alumbrado', prioridad: 'media', estado: 'clasificado', coloniaId: 'c2', areaId: 'a3', fechaReporte: hace(4), requiereRevisionHumana: true },
  { ...base, id: 'r3', folio: 'REP-2026-0013', categoria: 'bache', prioridad: 'media', estado: 'turnado', coloniaId: 'c6', areaId: 'a4', fechaReporte: hace(36), canal: 'messenger' },
  { ...base, id: 'r4', folio: 'REP-2026-0014', categoria: 'fugaAgua', prioridad: 'alta', estado: 'turnado', coloniaId: 'c7', areaId: 'a1', fechaReporte: hace(26), canal: 'manual' },
  { ...base, id: 'r5', folio: 'REP-2026-0010', categoria: 'bache', prioridad: 'media', estado: 'enAtencion', coloniaId: 'c7', areaId: 'a4', fechaReporte: hace(96), canal: 'llamada' },
  { ...base, id: 'r6', folio: 'REP-2026-0007', categoria: 'basura', prioridad: 'baja', estado: 'atendido', coloniaId: 'c2', areaId: 'a5', fechaReporte: hace(216) },
  { ...base, id: 'r7', folio: 'REP-2026-0001', categoria: 'fugaAgua', prioridad: 'alta', estado: 'cerrado', coloniaId: 'c6', areaId: 'a1', fechaReporte: hace(648) },
  { ...base, id: 'r8', folio: 'REP-2026-0020', categoria: null, prioridad: null, estado: 'recibido', coloniaId: 'c6', areaId: null, fechaReporte: hace(0.3) },
];

export const NOMBRE_COLONIA = Object.fromEntries(COLONIAS_MUESTRA.map((c) => [c.id, c.nombre]));
export const NOMBRE_AREA = { a1: 'Agua Potable', a2: 'Drenaje', a3: 'Alumbrado Público', a4: 'Bacheo', a5: 'Limpia' };

export const EVENTOS_MUESTRA = [
  { id: 'e1', tipo: 'clasificacion', autor: { tipo: 'ia', nombre: 'Sistema (IA)' }, fecha: hace(26), campo: 'estado', valorAnterior: 'recibido', valorNuevo: { categoria: 'fugaAgua', prioridad: 'alta' }, motivo: 'Prioridad alta: "Fuga de agua" en cualquier calle es prioridad alta según las reglas versión 1.' },
  { id: 'e2', tipo: 'cambioEstado', autor: { tipo: 'ia', nombre: 'Sistema (IA)' }, fecha: hace(26), campo: 'estado', valorAnterior: 'clasificado', valorNuevo: 'pendienteValidacion', motivo: 'Prioridad alta: espera la confirmación de una persona' },
  { id: 'e3', tipo: 'validacion', autor: { tipo: 'persona', nombre: 'Jorge Ramírez' }, fecha: hace(24), campo: 'estado', valorAnterior: 'pendienteValidacion', valorNuevo: 'turnado', motivo: 'Una persona confirmó la prioridad alta' },
  { id: 'e4', tipo: 'correccion', autor: { tipo: 'persona', nombre: 'Ana Torres' }, fecha: hace(2), campo: 'areaId', valorAnterior: 'a2', valorNuevo: 'a1', motivo: 'Es una tubería de agua potable, no de drenaje' },
];

export const REGLAS_MUESTRA = [
  { categoria: 'fugaAgua', tipoVia: 'cualquiera', prioridad: 'alta', requiereRevisionHumana: false },
  { categoria: 'drenaje', tipoVia: 'cualquiera', prioridad: 'alta', requiereRevisionHumana: false },
  { categoria: 'alumbrado', tipoVia: 'primaria', prioridad: 'alta', requiereRevisionHumana: false },
  { categoria: 'alumbrado', tipoVia: 'secundaria', prioridad: 'media', requiereRevisionHumana: false },
  { categoria: 'bache', tipoVia: 'cualquiera', prioridad: 'media', requiereRevisionHumana: false },
  { categoria: 'basura', tipoVia: 'cualquiera', prioridad: 'baja', requiereRevisionHumana: false },
  { categoria: 'otro', tipoVia: 'cualquiera', prioridad: 'baja', requiereRevisionHumana: true },
];

export const CATEGORIAS_MUESTRA = [
  { id: 'bache', nombre: 'Bache' },
  { id: 'fugaAgua', nombre: 'Fuga de agua' },
  { id: 'alumbrado', nombre: 'Alumbrado' },
  { id: 'basura', nombre: 'Basura' },
  { id: 'drenaje', nombre: 'Drenaje' },
  { id: 'otro', nombre: 'Otro' },
];

export const NOTIFICACIONES_MUESTRA = [
  { id: 'n1', folio: 'REP-2026-0014', categoria: 'fugaAgua', ubicacion: 'Calle Allende, col. Insurgentes', prioridad: 'alta', fecha: hace(1), leida: false },
  { id: 'n2', folio: 'REP-2026-0013', categoria: 'bache', ubicacion: 'Calle Morelos, col. Centro', prioridad: 'media', fecha: hace(30), leida: true },
];

export const POR_CATEGORIA = [
  { nombre: 'Fuga de agua', total: 5 },
  { nombre: 'Bache', total: 5 },
  { nombre: 'Basura', total: 4 },
  { nombre: 'Drenaje', total: 3 },
  { nombre: 'Alumbrado', total: 3 },
  { nombre: 'Otro', total: 1 },
];
export const POR_DIA = ['6 dic', '7 dic', '8 dic', '9 dic', '10 dic', '11 dic', '12 dic'].map((etiqueta, i) => ({ etiqueta, total: [1, 0, 2, 1, 1, 2, 5][i] }));
export const POR_PRIORIDAD = [
  { prioridad: 'alta', nombre: 'Alta', total: 8 },
  { prioridad: 'media', nombre: 'Media', total: 6 },
  { prioridad: 'baja', nombre: 'Baja', total: 5 },
];

/** Ilustración de relleno para la tarjeta de acceso (la real la pone el agente de Autenticación). */
export const IMAGEN_RELLENO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><circle cx="200" cy="250" r="90" fill="#dbeafe" opacity=".35"/><text x="200" y="420" font-family="sans-serif" font-size="22" fill="#dbeafe" text-anchor="middle">Ilustración de ejemplo</text></svg>',
  );
