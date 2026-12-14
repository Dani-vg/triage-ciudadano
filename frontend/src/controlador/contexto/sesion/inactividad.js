// Temporizador de inactividad, sin React, para poder probarlo con relojes falsos.
// Con 15 minutos sin actividad se cierra la sesión; un minuto antes se avisa.

export const MINUTOS_INACTIVIDAD = 15;
export const MINUTOS_AVISO_ANTES = 1;
const MINUTO = 60 * 1000;

/**
 * @param {{ limiteMs?: number, avisoAntesMs?: number, alAvisar: (msRestantes:number)=>void, alVencer: ()=>void, ahora?: ()=>number }} opciones
 * @returns {{ iniciar(): void, actividad(): void, detener(): void, avisando(): boolean, revisar(): void }}
 */
export function crearTemporizadorInactividad({
  limiteMs = MINUTOS_INACTIVIDAD * MINUTO,
  avisoAntesMs = MINUTOS_AVISO_ANTES * MINUTO,
  alAvisar,
  alVencer,
  ahora = () => Date.now(),
}) {
  let ultimaActividad = 0;
  let relojAviso = null;
  let relojVence = null;
  let enAviso = false;
  let activo = false;

  const limpiar = () => {
    clearTimeout(relojAviso);
    clearTimeout(relojVence);
    relojAviso = relojVence = null;
  };

  function vencer() {
    limpiar();
    activo = false;
    enAviso = false;
    alVencer();
  }

  function avisar() {
    enAviso = true;
    alAvisar(Math.max(0, ultimaActividad + limiteMs - ahora()));
  }

  /** Programa los relojes según el tiempo que queda (sirve también al volver de una pestaña dormida). */
  function programar() {
    limpiar();
    const transcurrido = ahora() - ultimaActividad;
    if (transcurrido >= limiteMs) return vencer();
    const faltaAviso = limiteMs - avisoAntesMs - transcurrido;
    if (faltaAviso <= 0) {
      if (!enAviso) avisar();
    } else {
      relojAviso = setTimeout(avisar, faltaAviso);
    }
    relojVence = setTimeout(vencer, limiteMs - transcurrido);
  }

  return {
    iniciar() {
      activo = true;
      enAviso = false;
      ultimaActividad = ahora();
      programar();
    },
    /** Movimiento, tecla o clic. Durante el aviso no cuenta: hay que pulsar "Seguir conectado". */
    actividad() {
      if (!activo || enAviso) return;
      ultimaActividad = ahora();
      programar();
    },
    /** "Seguir conectado": reinicia la cuenta y cierra el aviso. */
    seguir() {
      if (!activo) return;
      enAviso = false;
      ultimaActividad = ahora();
      programar();
    },
    /** Al volver a la pestaña: los relojes pudieron atrasarse mientras dormía. */
    revisar() {
      if (activo) programar();
    },
    detener() {
      activo = false;
      enAviso = false;
      limpiar();
    },
    avisando: () => enAviso,
  };
}
