// Cola de reportes capturados sin conexión, guardada en el navegador (IndexedDB).
// Solo guarda reportes pendientes; se borran al sincronizarse.
// Si el navegador no tiene IndexedDB (por ejemplo, en las pruebas), se usa una cola en memoria.

const NOMBRE_BASE = 'triage-ciudadano';
const VERSION_BASE = 1;
const ALMACEN = 'reportesPendientes';

/** Identificador local único, para que un envío repetido no cree duplicados. */
export function crearIdLocal() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `local-${crypto.randomUUID()}`;
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function abrirBase() {
  return new Promise((resolver, rechazar) => {
    const solicitud = indexedDB.open(NOMBRE_BASE, VERSION_BASE);
    solicitud.onupgradeneeded = () => {
      const base = solicitud.result;
      if (!base.objectStoreNames.contains(ALMACEN)) {
        const almacen = base.createObjectStore(ALMACEN, { keyPath: 'idLocal' });
        almacen.createIndex('porFecha', 'fechaCaptura');
      }
    };
    solicitud.onsuccess = () => resolver(solicitud.result);
    solicitud.onerror = () => rechazar(solicitud.error);
  });
}

function crearColaIndexedDB() {
  let promesaBase = null;
  const base = () => (promesaBase ??= abrirBase());

  async function operar(modo, accion) {
    const db = await base();
    return new Promise((resolver, rechazar) => {
      const transaccion = db.transaction(ALMACEN, modo);
      const almacen = transaccion.objectStore(ALMACEN);
      const solicitud = accion(almacen);
      transaccion.oncomplete = () => resolver(solicitud?.result);
      transaccion.onerror = () => rechazar(transaccion.error);
    });
  }

  return {
    guardar: (elemento) => operar('readwrite', (a) => a.put(elemento)).then(() => elemento),
    listar: async () => {
      const elementos = (await operar('readonly', (a) => a.getAll())) ?? [];
      return elementos.sort((x, y) => x.fechaCaptura.localeCompare(y.fechaCaptura));
    },
    contar: () => operar('readonly', (a) => a.count()),
    quitar: (idLocal) => operar('readwrite', (a) => a.delete(idLocal)),
    vaciar: () => operar('readwrite', (a) => a.clear()),
  };
}

function crearColaMemoria() {
  const elementos = new Map();
  return {
    guardar: async (elemento) => {
      elementos.set(elemento.idLocal, structuredClone(elemento));
      return elemento;
    },
    listar: async () =>
      [...elementos.values()]
        .map((e) => structuredClone(e))
        .sort((x, y) => x.fechaCaptura.localeCompare(y.fechaCaptura)),
    contar: async () => elementos.size,
    quitar: async (idLocal) => {
      elementos.delete(idLocal);
    },
    vaciar: async () => elementos.clear(),
  };
}

/**
 * Crea la cola de pendientes.
 * Cada elemento: `{ idLocal, fechaCaptura, datos, error? }`.
 * @param {{ memoria?: boolean }} opciones  `memoria: true` obliga a usar la cola en memoria.
 */
export function crearColaPendientes({ memoria = false } = {}) {
  const hayIndexedDB = typeof indexedDB !== 'undefined';
  return !memoria && hayIndexedDB ? crearColaIndexedDB() : crearColaMemoria();
}
