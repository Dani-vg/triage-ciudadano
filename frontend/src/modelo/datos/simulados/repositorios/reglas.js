// Repositorio de reglas de prioridad simulado (tabla de decisión versionada).
import { normalizarVersionReglas } from '../../../entidades/regla.js';
import { ErrorNoEncontrado, ErrorValidacion } from '../../../errores/index.js';
import { limpiarTexto } from '../../../reglas/normalizacion.js';
import { validarVersionReglas } from '../../../reglas/reglaPrioridad.js';
import { aplicarReglas } from '../clasificador.js';
import { versionVigente } from '../flujo.js';

const CONSULTA = ['administrador', 'supervisor', 'auditor'];
const ADMIN = ['administrador'];

export function crearRepositorioReglas({ db, peticion, copiar, ahoraIso }) {
  return {
    async vigente() {
      await peticion();
      return copiar(versionVigente(db));
    },

    async versiones() {
      await peticion({ roles: CONSULTA });
      return copiar([...db.versionesReglas].sort((a, b) => b.version - a.version));
    },

    async crearVersion(filas, descripcion) {
      const usuario = await peticion({ roles: ADMIN });
      const resultado = validarVersionReglas(filas, descripcion, { catalogos: { categorias: db.categorias } });
      if (!resultado.valido) throw new ErrorValidacion(resultado.detalles);
      const version = normalizarVersionReglas({
        version: Math.max(...db.versionesReglas.map((v) => v.version)) + 1,
        descripcion: limpiarTexto(descripcion),
        fecha: ahoraIso(),
        autor: usuario.nombre,
        vigente: false,
        filas: resultado.filas,
      });
      db.versionesReglas.push(version);
      return copiar(version);
    },

    async probar(categoria, tipoVia) {
      await peticion({ roles: CONSULTA });
      const version = versionVigente(db);
      const via = tipoVia && tipoVia !== 'cualquiera' ? { tipo: tipoVia, nombre: null } : null;
      const { prioridad, requiereRevisionHumana, explicacion } = aplicarReglas({ categoria, via, version });
      return { prioridad, requiereRevisionHumana, explicacion, version: version.version };
    },

    async activar(numero) {
      await peticion({ roles: ADMIN });
      const version = db.versionesReglas.find((v) => v.version === Number(numero));
      if (!version) throw new ErrorNoEncontrado('No encontramos esa versión de las reglas');
      for (const v of db.versionesReglas) v.vigente = v === version;
      return copiar(version);
    },
  };
}
