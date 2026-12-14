// Repositorios con datos simulados en memoria: los únicos que se usan hoy.
// Imitan a un servidor: validan, revisan permisos, tardan un poco en responder,
// fallan si no hay conexión y mandan eventos "en tiempo real".
import { crearColaPendientes } from '../almacenamiento/colaPendientes.js';
import { crearBaseDatos } from './baseDatos.js';
import { crearCanalEventos, crearConexion, crearContexto, crearEspera, crearSesionActual } from './entorno.js';
import { crearRepositorioBitacora } from './repositorios/bitacora.js';
import { crearRepositorioCatalogos } from './repositorios/catalogos.js';
import { crearRepositorioEventos } from './repositorios/eventos.js';
import { crearRepositorioIndicadores } from './repositorios/indicadores.js';
import { crearRepositorioNotificaciones } from './repositorios/notificaciones.js';
import { crearRepositorioPendientes } from './repositorios/pendientes.js';
import { crearRepositorioReglas } from './repositorios/reglas.js';
import { crearRepositorioReportes } from './repositorios/reportes.js';
import { crearRepositorioSesion } from './repositorios/sesion.js';
import { crearRepositorioUsuarios } from './repositorios/usuarios.js';

/**
 * @param {object} [opciones]
 * @param {() => Date} [opciones.ahora]               reloj (para las pruebas)
 * @param {number} [opciones.latencia]                espera máxima de cada respuesta en ms (0 = sin espera)
 * @param {boolean} [opciones.navegador]              usar el almacenamiento y la conexión del navegador
 * @param {number} [opciones.esperaClasificacion]     ms que tarda la IA simulada en clasificar un reporte nuevo
 * @param {number} [opciones.intervaloLlegadas]       cada cuántos ms llega un reporte nuevo por los canales (0 = nunca)
 */
export function crearRepositoriosSimulados({
  ahora = () => new Date(),
  latencia = 450,
  navegador = true,
  esperaClasificacion,
  intervaloLlegadas,
} = {}) {
  const db = crearBaseDatos({ ahora });
  const canal = crearCanalEventos();
  db.emitir = canal.emitir;

  const conexion = crearConexion({ escucharNavegador: navegador });
  const sesionActual = crearSesionActual({ persistir: navegador });
  const espera = crearEspera({ minimo: Math.min(150, latencia), maximo: latencia });
  const contexto = crearContexto({ db, conexion, espera, sesionActual });
  const cola = crearColaPendientes({ memoria: !navegador });

  // Las dos funciones internas (sincronizar la cola y recibir de los canales) no se exponen a la aplicación.
  const { __crearDesdeCola, __recibirDeCanal, ...reportes } = crearRepositorioReportes(contexto, {
    cola,
    esperaClasificacion,
  });
  const pendientes = crearRepositorioPendientes(contexto, { cola, crearDesdeCola: __crearDesdeCola });
  const repositorios = {
    sesion: crearRepositorioSesion(contexto, { persistir: navegador }),
    reportes,
    usuarios: crearRepositorioUsuarios(contexto),
    catalogos: crearRepositorioCatalogos(contexto),
    reglas: crearRepositorioReglas(contexto),
    bitacora: crearRepositorioBitacora(contexto),
    notificaciones: crearRepositorioNotificaciones(contexto),
    eventos: crearRepositorioEventos(contexto, {
      canal,
      recibirDeCanal: __recibirDeCanal,
      intervaloLlegadas,
    }),
    pendientes,
    indicadores: crearRepositorioIndicadores(contexto),
  };

  // Al volver la conexión, los reportes guardados sin conexión se envían solos.
  conexion.escuchar((enLinea) => {
    if (enLinea && sesionActual.leer()) pendientes.sincronizar().catch(() => {});
  });

  return {
    repositorios,
    /** Herramientas solo para probar a mano o en pruebas automáticas (no son parte del contrato). */
    pruebas: {
      simularConexion: (enLinea) => conexion.simular(enLinea),
      db,
    },
  };
}
