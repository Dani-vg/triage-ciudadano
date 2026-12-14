/**
 * Contrato del repositorio de usuarios (solo administrador, salvo obtener el propio).
 *
 * listar(filtros)                    -> Promise<Usuario[]>   filtros: { texto?, rol?, activo? }
 * obtener(id)                        -> Promise<Usuario>     Errores: ErrorNoEncontrado
 * crear(datos)                       -> Promise<Usuario>     Errores: ErrorValidacion (incluye "Ese usuario ya existe")
 * editar(id, datos)                  -> Promise<Usuario>     no cambia la contraseña
 * cambiarContrasena(id, contrasena)  -> Promise<void>
 * desactivar(id)                     -> Promise<Usuario>     nada se borra: se desactiva
 */
export const CONTRATO_USUARIOS = ['listar', 'obtener', 'crear', 'editar', 'cambiarContrasena', 'desactivar'];
