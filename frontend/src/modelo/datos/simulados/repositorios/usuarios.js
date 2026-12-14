// Repositorio de usuarios simulado (solo administrador, salvo consultar el propio).
import { normalizarUsuario } from '../../../entidades/usuario.js';
import { ErrorNoEncontrado, ErrorPermiso, ErrorValidacion } from '../../../errores/index.js';
import { textoComparable } from '../../../reglas/normalizacion.js';
import { exigirUsuarioValido, validarContrasena } from '../../../reglas/usuario.js';

const ADMIN = ['administrador'];

export function crearRepositorioUsuarios({ db, peticion, copiar }) {
  const buscar = (id) => {
    const usuario = db.usuarios.find((u) => u.id === id);
    if (!usuario) throw new ErrorNoEncontrado('No encontramos ese usuario');
    return usuario;
  };
  const contexto = () => ({ catalogos: { areas: db.areas }, usuarios: db.usuarios });

  return {
    async listar(filtros = {}) {
      await peticion({ roles: ADMIN });
      const texto = textoComparable(filtros.texto ?? '');
      return copiar(
        db.usuarios
          .filter((u) => !filtros.rol || u.rol === filtros.rol)
          .filter((u) => filtros.activo === undefined || u.activo === filtros.activo)
          .filter((u) => !texto || textoComparable(`${u.nombre} ${u.usuario}`).includes(texto))
          .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
      );
    },

    async obtener(id) {
      const actual = await peticion();
      if (actual.rol !== 'administrador' && actual.id !== id) throw new ErrorPermiso();
      return copiar(buscar(id));
    },

    async crear(datos) {
      await peticion({ roles: ADMIN });
      const { contrasena, esNuevo, ...limpios } = exigirUsuarioValido({ ...datos, esNuevo: true }, contexto());
      const usuario = normalizarUsuario({ ...limpios, id: db.crearId(), activo: true, tutorialVisto: false });
      db.usuarios.push(usuario);
      db.contrasenas.set(usuario.id, contrasena);
      return copiar(usuario);
    },

    async editar(id, datos) {
      const actual = await peticion({ roles: ADMIN });
      const usuario = buscar(id);
      const { contrasena, esNuevo, ...limpios } = exigirUsuarioValido(
        { ...usuario, ...datos, contrasena: undefined, id },
        contexto(),
      );
      if (usuario.id === actual.id && limpios.rol !== 'administrador') {
        throw new ErrorValidacion([{ campo: 'rol', mensaje: 'No puedes quitarte el rol de administrador' }]);
      }
      Object.assign(usuario, normalizarUsuario({ ...usuario, ...limpios }));
      return copiar(usuario);
    },

    async cambiarContrasena(id, contrasena) {
      await peticion({ roles: ADMIN });
      buscar(id);
      const resultado = validarContrasena(contrasena);
      if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
      db.contrasenas.set(id, contrasena);
    },

    async desactivar(id) {
      const actual = await peticion({ roles: ADMIN });
      if (actual.id === id) {
        throw new ErrorValidacion([{ campo: 'activo', mensaje: 'No puedes desactivar tu propio usuario' }]);
      }
      const usuario = buscar(id);
      usuario.activo = false;
      return copiar(usuario);
    },
  };
}
