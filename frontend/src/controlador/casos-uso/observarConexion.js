/** Saber si hay internet. Devuelve la función para dejar de escuchar. */
export const observarConexion = ({ eventos }) => (alCambiar) => eventos.estadoConexion(alCambiar);
