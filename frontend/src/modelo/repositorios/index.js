// Contratos de repositorio: qué funciones existen, no cómo se hacen.
// Todos los métodos son asíncronos (salvo los de `eventos`, que devuelven la función para cancelar)
// y solo lanzan errores de negocio (ver dominio/errores).
import { CONTRATO_SESION } from './sesion.js';
import { CONTRATO_REPORTES } from './reportes.js';
import { CONTRATO_USUARIOS } from './usuarios.js';
import { CONTRATO_CATALOGOS } from './catalogos.js';
import { CONTRATO_REGLAS } from './reglas.js';
import { CONTRATO_BITACORA } from './bitacora.js';
import { CONTRATO_NOTIFICACIONES } from './notificaciones.js';
import { CONTRATO_EVENTOS } from './eventos.js';
import { CONTRATO_PENDIENTES } from './pendientes.js';
import { CONTRATO_INDICADORES } from './indicadores.js';

export { TIPOS_EVENTO_TIEMPO_REAL } from './eventos.js';

export const CONTRATOS = {
  sesion: CONTRATO_SESION,
  reportes: CONTRATO_REPORTES,
  usuarios: CONTRATO_USUARIOS,
  catalogos: CONTRATO_CATALOGOS,
  reglas: CONTRATO_REGLAS,
  bitacora: CONTRATO_BITACORA,
  notificaciones: CONTRATO_NOTIFICACIONES,
  eventos: CONTRATO_EVENTOS,
  pendientes: CONTRATO_PENDIENTES,
  indicadores: CONTRATO_INDICADORES,
};

/** Revisa que un conjunto de repositorios cumpla todos los contratos. Lanza un error si falta algo. */
export function verificarRepositorios(repositorios) {
  const faltantes = [];
  for (const [nombre, metodos] of Object.entries(CONTRATOS)) {
    const repositorio = repositorios?.[nombre];
    for (const metodo of metodos) {
      if (typeof repositorio?.[metodo] !== 'function') faltantes.push(`${nombre}.${metodo}`);
    }
  }
  if (faltantes.length > 0) {
    throw new Error(`Los repositorios no cumplen el contrato. Faltan: ${faltantes.join(', ')}`);
  }
  return repositorios;
}
