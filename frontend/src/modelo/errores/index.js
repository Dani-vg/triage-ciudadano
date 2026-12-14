// Errores de negocio. Los repositorios solo lanzan estos errores,
// nunca un error de Axios ni de JavaScript.

/** Error general: cualquier regla de negocio rota (por ejemplo, una transición no permitida). */
export class ErrorNegocio extends Error {
  constructor(mensaje = 'No se pudo completar la acción', extra = {}) {
    super(mensaje);
    this.name = 'ErrorNegocio';
    this.tipo = 'negocio';
    Object.assign(this, extra);
  }
}

/**
 * Datos inválidos.
 * `detalles` es la lista `[{ campo, mensaje }]`; `porCampo` es el mismo dato como objeto.
 */
export class ErrorValidacion extends ErrorNegocio {
  constructor(detalles = [], mensaje = 'Revisa los datos marcados') {
    super(mensaje);
    this.name = 'ErrorValidacion';
    this.tipo = 'validacion';
    this.detalles = detalles;
    this.porCampo = Object.fromEntries(detalles.map((d) => [d.campo, d.mensaje]));
  }
}

export class ErrorNoEncontrado extends ErrorNegocio {
  constructor(mensaje = 'No encontramos lo que buscas') {
    super(mensaje);
    this.name = 'ErrorNoEncontrado';
    this.tipo = 'noEncontrado';
  }
}

export class ErrorPermiso extends ErrorNegocio {
  constructor(mensaje = 'No tienes permiso para hacer esto') {
    super(mensaje);
    this.name = 'ErrorPermiso';
    this.tipo = 'permiso';
  }
}

export const MOTIVOS_SESION = ['vencida', 'credenciales', 'inactivo'];
const MENSAJES_SESION = {
  vencida: 'Tu sesión terminó, vuelve a entrar',
  credenciales: 'Usuario o contraseña incorrectos',
  inactivo: 'Tu usuario no está activo, habla con el administrador',
};

/** Problema con la sesión. `motivo`: `vencida`, `credenciales` o `inactivo`. */
export class ErrorSesion extends ErrorNegocio {
  constructor(motivo = 'vencida') {
    super(MENSAJES_SESION[motivo] ?? MENSAJES_SESION.vencida);
    this.name = 'ErrorSesion';
    this.tipo = 'sesion';
    this.motivo = motivo;
  }
}

export class ErrorConexion extends ErrorNegocio {
  constructor(mensaje = 'No hay conexión a internet. Intenta de nuevo en un momento') {
    super(mensaje);
    this.name = 'ErrorConexion';
    this.tipo = 'conexion';
  }
}

/** Ayuda a las pantallas a saber si un error es de negocio (y tiene mensaje para mostrar). */
export const esErrorNegocio = (error) => error instanceof ErrorNegocio;
