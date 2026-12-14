/**
 * Contrato del repositorio de reglas de prioridad (tabla de decisión versionada).
 *
 * vigente()                           -> Promise<VersionReglas>
 * versiones()                         -> Promise<VersionReglas[]>   de la más nueva a la más antigua
 * crearVersion(filas, descripcion)    -> Promise<VersionReglas>     queda como borrador (no vigente). Solo administrador
 * probar(categoria, tipoVia)          -> Promise<{ prioridad, requiereRevisionHumana, explicacion, version }>
 * activar(version)                    -> Promise<VersionReglas>     solo administrador
 */
export const CONTRATO_REGLAS = ['vigente', 'versiones', 'crearVersion', 'probar', 'activar'];
