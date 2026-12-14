// Menú y migas de pan. Salen de la misma tabla de permisos que las rutas (contexto/sesion/permisos.js):
// aquí solo se dice en qué grupo va cada pantalla y con qué ícono; quién la ve lo decide la tabla.
import {
  BookOpen,
  FilePlus2,
  FileText,
  History,
  House,
  Inbox,
  Map as IconoMapa,
  Scale,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PANTALLAS, pantallaDeRuta, puedeVer } from '../../controlador/contexto/sesion/permisos.js';

export const GRUPOS_MENU = [
  { id: 'trabajo', titulo: 'Trabajo diario', pantallas: ['inicio', 'nuevoReporte', 'bandeja', 'validaciones', 'reportes'] },
  { id: 'analisis', titulo: 'Análisis', pantallas: ['mapa'] },
  { id: 'administracion', titulo: 'Administración', pantallas: ['catalogos', 'reglas', 'bitacora', 'usuarios'] },
];
export const PANTALLAS_PIE = ['configuracion'];

export const ICONOS = {
  inicio: House,
  nuevoReporte: FilePlus2,
  bandeja: Inbox,
  validaciones: ShieldCheck,
  reportes: FileText,
  mapa: IconoMapa,
  catalogos: BookOpen,
  reglas: Scale,
  bitacora: History,
  usuarios: Users,
  configuracion: Settings,
};

/** Opciones del menú para este usuario. Un grupo sin opciones no aparece. */
export function menuPara(usuario, ruta) {
  const activa = pantallaDeRuta(ruta);
  const elemento = (id) => ({ id, etiqueta: PANTALLAS[id].nombre, icono: ICONOS[id], href: PANTALLAS[id].ruta, activo: activa === id });
  const visibles = (ids) => ids.filter((id) => puedeVer(usuario, id)).map(elemento);
  return {
    grupos: GRUPOS_MENU.map((g) => ({ id: g.id, titulo: g.titulo, elementos: visibles(g.pantallas) })).filter((g) => g.elementos.length > 0),
    pie: visibles(PANTALLAS_PIE),
  };
}

/** Migas de pan: "Reportes › Nuevo reporte", "Reportes › REP-2026-0001". */
export function migasPara(usuario, ruta, folio) {
  const id = pantallaDeRuta(ruta);
  if (!id) return [{ etiqueta: 'Página no encontrada' }];
  const migas = [];
  if (id === 'nuevoReporte' && puedeVer(usuario, 'reportes')) migas.push({ etiqueta: PANTALLAS.reportes.nombre, href: PANTALLAS.reportes.ruta });
  migas.push({ etiqueta: PANTALLAS[id].nombre, href: PANTALLAS[id].ruta });
  if (folio) migas.push({ etiqueta: folio });
  return migas;
}

/** Dónde se abre un reporte: en Reportes si el rol la ve; si no (responsable de área), en su Bandeja. */
export function rutaDeReporte(usuario, id) {
  const pantalla = puedeVer(usuario, 'reportes') ? 'reportes' : 'bandeja';
  return `${PANTALLAS[pantalla].ruta}?reporte=${encodeURIComponent(id)}`;
}
