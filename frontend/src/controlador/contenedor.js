// Contenedor: el ÚNICO lugar donde se decide de dónde salen los datos.
// Se elige con la variable de entorno VITE_FUENTE_DATOS:
//   simulados  -> datos de ejemplo en memoria (hoy)
//   api        -> repositorios HTTP en src/modelo/datos/http (fase futura, los crea el integrador API)
// Cambiar de uno a otro no requiere tocar ninguna pantalla ni caso de uso.
import { verificarRepositorios } from '../modelo/repositorios/index.js';
import { crearRepositoriosSimulados } from '../modelo/datos/simulados/index.js';

// Si la carpeta http todavía no existe, esto queda vacío y la aplicación sigue compilando.
const modulosHttp = import.meta.glob('../modelo/datos/http/index.js', { eager: true });

export const FUENTES = ['simulados', 'api'];

/**
 * Crea los repositorios según la fuente elegida.
 * @param {{ fuente?: string, opcionesSimulados?: object }} [opciones]
 */
export function crearRepositorios({ fuente = import.meta.env.VITE_FUENTE_DATOS ?? 'simulados', opcionesSimulados } = {}) {
  if (!FUENTES.includes(fuente)) {
    throw new Error(`VITE_FUENTE_DATOS debe ser "simulados" o "api" (se recibió "${fuente}")`);
  }

  if (fuente === 'api') {
    const http = modulosHttp['../modelo/datos/http/index.js'];
    if (!http?.crearRepositoriosHttp) {
      throw new Error(
        'VITE_FUENTE_DATOS=api, pero todavía no existen los repositorios HTTP (src/modelo/datos/http/index.js). ' +
          'Usa VITE_FUENTE_DATOS=simulados hasta que el integrador API los cree.',
      );
    }
    return verificarRepositorios(http.crearRepositoriosHttp());
  }

  const { repositorios, pruebas } = crearRepositoriosSimulados(opcionesSimulados);
  // Solo en desarrollo: permite probar "sin conexión" desde la consola del navegador:
  //   triageSimulados.simularConexion(false)   // sin internet
  //   triageSimulados.simularConexion(null)    // volver a seguir al navegador
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    window.triageSimulados = { simularConexion: pruebas.simularConexion };
  }
  return verificarRepositorios(repositorios);
}
