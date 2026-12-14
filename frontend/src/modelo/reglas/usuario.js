// Reglas del formulario Usuario (solo administrador) y del inicio de sesión.
import { ROLES } from '../entidades/constantes.js';
import { limpiarTexto, normalizarNombreUsuario, quitarVacios } from './normalizacion.js';
import { exigirValido, validar, validarCampo } from './validador.js';

/**
 * Reglas del formulario Usuario.
 * La contraseña es obligatoria solo al crear (`datos.esNuevo === true`).
 * Que el usuario no esté repetido lo revisa el repositorio con `contexto.usuarios`.
 */
export const REGLAS_USUARIO = [
  {
    campo: 'nombre',
    requerido: true,
    tipo: 'texto',
    min: 3,
    max: 80,
    mensaje: 'Escribe el nombre completo',
  },
  {
    campo: 'usuario',
    requerido: true,
    tipo: 'texto',
    min: 3,
    max: 30,
    patron: /^[a-z0-9._]+$/,
    mensaje: {
      requerido: 'El usuario debe tener entre 3 y 30 caracteres',
      min: 'El usuario debe tener entre 3 y 30 caracteres',
      max: 'El usuario debe tener entre 3 y 30 caracteres',
      patron: 'El usuario solo puede llevar letras, números, punto o guion bajo',
      repetido: 'Ese usuario ya existe',
    },
    entreCampos: (usuario, datos, contexto) => {
      const otros = contexto?.usuarios;
      if (!otros) return null;
      const repetido = otros.some((u) => u.usuario === usuario && u.id !== datos.id);
      return repetido ? 'Ese usuario ya existe' : null;
    },
  },
  {
    campo: 'contrasena',
    requerido: (datos) => datos.esNuevo === true,
    tipo: 'texto',
    min: 6,
    max: 72,
    comprobar: [
      (texto) =>
        /\p{L}/u.test(texto) && /\d/.test(texto) ? null : 'La contraseña necesita letras y números',
    ],
    mensaje: {
      requerido: 'Escribe una contraseña',
      min: 'La contraseña debe tener al menos 6 caracteres',
      max: 'La contraseña puede tener máximo 72 caracteres',
    },
  },
  {
    campo: 'rol',
    requerido: true,
    tipo: 'opcion',
    opciones: ROLES,
    mensaje: 'Elige un rol',
  },
  {
    campo: 'areaId',
    requerido: (datos) => datos.rol === 'responsableArea',
    tipo: 'id',
    existeEn: 'areas',
    mensaje: 'El responsable necesita un área',
  },
];

/** Limpia los datos del formulario Usuario. La contraseña no se toca (ni se recorta). */
export function normalizarDatosUsuario(datos = {}) {
  return quitarVacios({
    id: datos.id,
    nombre: limpiarTexto(datos.nombre),
    usuario: normalizarNombreUsuario(datos.usuario),
    contrasena: datos.contrasena,
    rol: limpiarTexto(datos.rol),
    // Solo el responsable de área lleva área.
    areaId: datos.rol === 'responsableArea' ? limpiarTexto(datos.areaId) : undefined,
    esNuevo: datos.esNuevo,
  });
}

export function validarUsuario(datos, contexto) {
  return validar(normalizarDatosUsuario(datos), REGLAS_USUARIO, contexto);
}

export function validarCampoUsuario(campo, datos, contexto) {
  return validarCampo(campo, normalizarDatosUsuario(datos), REGLAS_USUARIO, contexto);
}

export function exigirUsuarioValido(datos, contexto) {
  return exigirValido(normalizarDatosUsuario(datos), REGLAS_USUARIO, contexto);
}

/** Cambio de contraseña: las mismas reglas que al crear. */
export function validarContrasena(contrasena) {
  const regla = { ...REGLAS_USUARIO.find((r) => r.campo === 'contrasena'), requerido: true };
  return validar({ contrasena }, [regla]);
}

// ---------- Inicio de sesión ----------

export const REGLAS_INICIO_SESION = [
  { campo: 'usuario', requerido: true, tipo: 'texto', mensaje: 'Escribe tu usuario' },
  { campo: 'contrasena', requerido: true, tipo: 'texto', mensaje: 'Escribe tu contraseña' },
];

export function normalizarInicioSesion(datos = {}) {
  return { usuario: normalizarNombreUsuario(datos.usuario ?? ''), contrasena: datos.contrasena ?? '' };
}

export function validarInicioSesion(datos) {
  return validar(normalizarInicioSesion(datos), REGLAS_INICIO_SESION);
}
