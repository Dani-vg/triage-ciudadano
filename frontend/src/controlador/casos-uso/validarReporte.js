/** "Confirmar y turnar": una persona confirma un reporte de prioridad alta. */
export const validarReporte = ({ reportes }) => async (id) => reportes.validar(id);
