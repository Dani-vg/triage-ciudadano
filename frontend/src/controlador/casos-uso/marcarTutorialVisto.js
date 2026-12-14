/** El tutorial de bienvenida ya se vio: no se vuelve a mostrar. */
export const marcarTutorialVisto = ({ sesion }) => async () => sesion.marcarTutorialVisto();
