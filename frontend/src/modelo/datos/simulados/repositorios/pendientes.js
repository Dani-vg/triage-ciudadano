// Repositorio de reportes pendientes (capturados sin conexión).
import { ErrorConexion, ErrorValidacion } from '../../../errores/index.js';

export function crearRepositorioPendientes({ conexion }, { cola, crearDesdeCola }) {
  let enCurso = null;

  async function sincronizarUnaVez() {
    if (!conexion.enLinea()) throw new ErrorConexion();
    const elementos = await cola.listar();
    let enviados = 0;
    const conError = [];
    for (const elemento of elementos) {
      try {
        await crearDesdeCola(elemento);
        await cola.quitar(elemento.idLocal);
        enviados += 1;
      } catch (error) {
        if (error instanceof ErrorValidacion) {
          // Se queda en la cola con sus errores para que una persona lo corrija.
          await cola.guardar({ ...elemento, error: error.detalles });
          conError.push({ idLocal: elemento.idLocal, detalles: error.detalles });
        } else {
          throw error; // sin conexión o sin sesión: se reintenta después
        }
      }
    }
    return { enviados, conError, restantes: await cola.contar() };
  }

  return {
    contar: () => cola.contar(),
    listar: () => cola.listar(),
    /** Si ya hay un envío en curso, se espera ese mismo (así nunca se manda dos veces). */
    sincronizar() {
      enCurso ??= sincronizarUnaVez().finally(() => {
        enCurso = null;
      });
      return enCurso;
    },
  };
}
