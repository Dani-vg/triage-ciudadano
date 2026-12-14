// Catálogos que las pantallas de reportes necesitan para mostrar nombres y llenar selectores.
// Se piden todos (también los desactivados) para poder nombrar reportes viejos; los selectores usan solo los activos.
import { NOMBRE_CATEGORIA } from '../../../../modelo/entidades/constantes.js';
import { useCasosUso } from '../../../../controlador/contexto/sesion/useCasosUso.js';
import { useConsulta } from '../../inicio/useConsulta.js';

export function useCatalogos() {
  const casos = useCasosUso();
  const { datos, cargando, error, reintentar } = useConsulta(
    () =>
      Promise.all(['colonias', 'categorias', 'areas'].map((tipo) => casos.listarCatalogo(tipo))).then(([colonias, categorias, areas]) => ({
        colonias,
        categorias,
        areas,
      })),
    [],
  );
  const colonias = datos?.colonias ?? [];
  const categorias = datos?.categorias ?? [];
  const areas = datos?.areas ?? [];
  const nombre = (lista) => (id) => lista.find((e) => e.id === id)?.nombre;
  return {
    cargando,
    error,
    reintentar,
    colonias,
    categorias,
    areas,
    activas: {
      colonias: colonias.filter((c) => c.activa !== false),
      categorias: categorias.filter((c) => c.activa !== false),
      areas: areas.filter((a) => a.activa !== false),
    },
    nombreColonia: (id) => nombre(colonias)(id) ?? 'Colonia desconocida',
    nombreCategoria: (id) => (id ? (nombre(categorias)(id) ?? NOMBRE_CATEGORIA[id] ?? id) : 'Sin clasificar'),
    nombreArea: (id) => (id ? (nombre(areas)(id) ?? 'Área desconocida') : 'Sin área'),
    nombresAreas: Object.fromEntries(areas.map((a) => [a.id, a.nombre])),
  };
}
