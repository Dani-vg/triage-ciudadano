// Repositorio de sesión simulado.
import { ErrorConexion, ErrorSesion, ErrorValidacion } from '../../../errores/index.js';
import { normalizarInicioSesion, validarInicioSesion } from '../../../reglas/usuario.js';

const CLAVE_TUTORIAL = 'triage.simulados.tutorialVisto';

/** El tutorial visto se recuerda entre recargas (solo la lista de ids, nada más). */
function recordarTutorial() {
  const almacen = typeof localStorage !== 'undefined' ? localStorage : null;
  return {
    leer: () => {
      try {
        return new Set(JSON.parse(almacen?.getItem(CLAVE_TUTORIAL) ?? '[]'));
      } catch {
        return new Set();
      }
    },
    agregar(id) {
      if (!almacen) return;
      const ids = this.leer();
      ids.add(id);
      almacen.setItem(CLAVE_TUTORIAL, JSON.stringify([...ids]));
    },
  };
}

export function crearRepositorioSesion({ db, peticion, sesionActual, copiar, conexion }, { persistir = true } = {}) {
  const tutorial = persistir ? recordarTutorial() : { leer: () => new Set(), agregar() {} };
  for (const id of tutorial.leer()) {
    const usuario = db.usuarios.find((u) => u.id === id);
    if (usuario) usuario.tutorialVisto = true;
  }

  return {
    async iniciar(usuario, contrasena) {
      await peticion({ sinSesion: true });
      const resultado = validarInicioSesion({ usuario, contrasena });
      if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
      const datos = normalizarInicioSesion({ usuario, contrasena });
      const encontrado = db.usuarios.find((u) => u.usuario === datos.usuario);
      // Nunca se dice cuál de los dos datos falló.
      if (!encontrado || db.contrasenas.get(encontrado.id) !== datos.contrasena) {
        throw new ErrorSesion('credenciales');
      }
      if (!encontrado.activo) throw new ErrorSesion('inactivo');
      sesionActual.guardar(encontrado);
      return copiar(encontrado);
    },

    async restaurar() {
      if (!sesionActual.leer()) return null;
      if (!conexion.enLinea()) throw new ErrorConexion();
      const usuario = await peticion();
      return copiar(usuario);
    },

    async cerrar() {
      sesionActual.borrar();
    },

    async marcarTutorialVisto() {
      const usuario = await peticion();
      usuario.tutorialVisto = true;
      tutorial.agregar(usuario.id);
      return copiar(usuario);
    },
  };
}
