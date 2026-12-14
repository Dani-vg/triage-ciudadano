// Categorías de servicio y el área que normalmente las atiende.
// "Otro" no tiene área: una persona decide a quién turnarlo.
export const CATEGORIAS_CATALOGO = [
  { id: 'bache', nombre: 'Bache', areaId: 'area-bacheo', activa: true },
  { id: 'fugaAgua', nombre: 'Fuga de agua', areaId: 'area-agua', activa: true },
  { id: 'alumbrado', nombre: 'Alumbrado', areaId: 'area-alumbrado', activa: true },
  { id: 'basura', nombre: 'Basura', areaId: 'area-limpia', activa: true },
  { id: 'drenaje', nombre: 'Drenaje', areaId: 'area-drenaje', activa: true },
  { id: 'otro', nombre: 'Otro', areaId: null, activa: true },
];
