// Tabla de permisos por pantalla (agente Autenticación).
// Es la única fuente: el menú (Navegación) y las guardias de rutas la consultan aquí.
// Ocultar un botón no es seguridad: cada ruta también pasa por la guardia de rol.

/**
 * `ver`: roles que pueden abrir la pantalla.
 * `editar`: roles que además pueden cambiar cosas (solo cuando la pantalla distingue entre ver y editar).
 * `alcance`: aclaración para quien arma la pantalla.
 */
export const PANTALLAS = Object.freeze({
  inicio: { ruta: '/', nombre: 'Inicio', ver: ['administrador', 'supervisor', 'capturista', 'auditor'] },
  nuevoReporte: { ruta: '/reportes/nuevo', nombre: 'Nuevo reporte', ver: ['administrador', 'capturista'] },
  bandeja: {
    ruta: '/bandeja',
    nombre: 'Bandeja',
    ver: ['administrador', 'supervisor', 'capturista', 'responsableArea'],
    alcance: { responsableArea: 'Solo los reportes de su área' },
  },
  validaciones: { ruta: '/validaciones', nombre: 'Validaciones', ver: ['administrador', 'supervisor'] },
  reportes: { ruta: '/reportes', nombre: 'Reportes', ver: ['administrador', 'supervisor', 'capturista', 'auditor'] },
  mapa: { ruta: '/mapa', nombre: 'Mapa', ver: ['administrador', 'supervisor', 'auditor'] },
  catalogos: { ruta: '/catalogos', nombre: 'Catálogos', ver: ['administrador'] },
  reglas: { ruta: '/reglas', nombre: 'Reglas', ver: ['administrador', 'supervisor', 'auditor'], editar: ['administrador'] },
  bitacora: { ruta: '/bitacora', nombre: 'Bitácora', ver: ['administrador', 'supervisor', 'auditor'] },
  usuarios: { ruta: '/usuarios', nombre: 'Usuarios', ver: ['administrador'] },
  configuracion: {
    ruta: '/configuracion',
    nombre: 'Configuración',
    ver: ['administrador', 'supervisor', 'capturista', 'responsableArea', 'auditor'],
  },
});

/** Ruta pública: no pasa por ninguna guardia. */
export const RUTA_ACCESO = '/acceso';

const rolDe = (usuarioORol) => (typeof usuarioORol === 'string' ? usuarioORol : usuarioORol?.rol);

/** ¿Este usuario (o rol) tiene alguno de estos roles? */
export function tieneRol(usuarioORol, ...roles) {
  const rol = rolDe(usuarioORol);
  return Boolean(rol) && roles.flat().includes(rol);
}

/** ¿Puede abrir la pantalla? Una pantalla desconocida se niega. */
export function puedeVer(usuarioORol, pantalla) {
  const definicion = PANTALLAS[pantalla];
  return Boolean(definicion) && tieneRol(usuarioORol, definicion.ver);
}

/** ¿Puede cambiar cosas en la pantalla? Si la pantalla no distingue, ver = editar. */
export function puedeEditar(usuarioORol, pantalla) {
  const definicion = PANTALLAS[pantalla];
  if (!definicion) return false;
  return tieneRol(usuarioORol, definicion.editar ?? definicion.ver);
}

/** Pantallas que el usuario puede abrir, en el orden de la tabla (para el menú). */
export function pantallasPermitidas(usuarioORol) {
  return Object.entries(PANTALLAS)
    .filter(([id]) => puedeVer(usuarioORol, id))
    .map(([id, definicion]) => ({ id, ...definicion }));
}

/** Busca la pantalla de una ruta (la más específica: /reportes/nuevo antes que /reportes). */
export function pantallaDeRuta(ruta = '/') {
  const limpia = ruta.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  const candidatas = Object.entries(PANTALLAS)
    .filter(([, d]) => (d.ruta === '/' ? limpia === '/' : limpia === d.ruta || limpia.startsWith(`${d.ruta}/`)))
    .sort(([, a], [, b]) => b.ruta.length - a.ruta.length);
  return candidatas[0]?.[0] ?? null;
}

/** A dónde llega cada quien al entrar: el responsable de área a su bandeja; los demás al Inicio. */
export function destinoInicial(usuarioORol) {
  return rolDe(usuarioORol) === 'responsableArea' ? PANTALLAS.bandeja.ruta : PANTALLAS.inicio.ruta;
}

/**
 * Después de entrar: regresa a la página que se pidió si la puede ver; si no, a su destino.
 * Nunca regresa a /acceso ni a direcciones de otro sitio.
 */
export function destinoTrasEntrar(usuarioORol, solicitada) {
  if (typeof solicitada === 'string' && solicitada.startsWith('/') && !solicitada.startsWith('//')) {
    const pantalla = pantallaDeRuta(solicitada);
    if (pantalla && puedeVer(usuarioORol, pantalla)) {
      if (pantalla === 'inicio') return destinoInicial(usuarioORol);
      return solicitada;
    }
  }
  return destinoInicial(usuarioORol);
}
