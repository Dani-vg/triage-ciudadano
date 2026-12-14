import { unir } from '../utilidades/clases.js';

/** Contenedor blanco con esquinas de 16 px y sombra suave. */
export default function Tarjeta({ as: Etiqueta = 'section', className, children, ...resto }) {
  return (
    <Etiqueta className={unir('rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave', className)} {...resto}>
      {children}
    </Etiqueta>
  );
}
