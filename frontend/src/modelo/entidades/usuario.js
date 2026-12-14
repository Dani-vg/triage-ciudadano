// Entidad Usuario. Nunca lleva la contraseña.

/**
 * @typedef {Object} Usuario
 * @property {string} id
 * @property {string} nombre
 * @property {string} usuario
 * @property {'administrador'|'supervisor'|'capturista'|'responsableArea'|'auditor'} rol
 * @property {string|null} areaId     solo para el responsable de área
 * @property {boolean} activo
 * @property {boolean} tutorialVisto
 */

/** @returns {Usuario} */
export function normalizarUsuario(datos = {}) {
  return {
    id: String(datos.id ?? datos._id ?? ''),
    nombre: datos.nombre ?? '',
    usuario: datos.usuario ?? '',
    rol: datos.rol,
    areaId: datos.rol === 'responsableArea' && datos.areaId != null ? String(datos.areaId) : null,
    activo: datos.activo !== false,
    tutorialVisto: Boolean(datos.tutorialVisto),
  };
}
