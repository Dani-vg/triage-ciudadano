/**
 * Contrato del repositorio de sesión.
 * La sesión simulada guarda solo el id y el rol de la persona. Con un servidor, la sesión vivirá
 * en una cookie segura que la aplicación no puede leer: nunca se guarda ni se lee un token.
 *
 * iniciar(usuario, contrasena)   -> Promise<Usuario>        Errores: ErrorValidacion, ErrorSesion('credenciales' | 'inactivo'), ErrorConexion
 * restaurar()                    -> Promise<Usuario | null> null si no hay sesión. Errores: ErrorSesion('vencida' | 'inactivo'), ErrorConexion
 * cerrar()                       -> Promise<void>
 * marcarTutorialVisto()          -> Promise<Usuario>        Errores: ErrorSesion('vencida')
 */
export const CONTRATO_SESION = ['iniciar', 'restaurar', 'cerrar', 'marcarTutorialVisto'];
