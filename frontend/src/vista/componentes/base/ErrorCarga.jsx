import { CircleAlert, RefreshCw } from 'lucide-react';
import Boton from './Boton.jsx';
import { unir } from '../utilidades/clases.js';

/** Bloque de error al cargar datos: explica qué pasó y ofrece "Volver a intentar". */
export default function ErrorCarga({ mensaje = 'No pudimos cargar los datos.', alReintentar, compacto = false, className }) {
  return (
    <div role="alert" className={unir('flex flex-col items-center gap-3 text-center', compacto ? 'py-2' : 'py-10', className)}>
      <CircleAlert className={compacto ? 'size-6 text-error' : 'size-8 text-error'} aria-hidden="true" />
      <p className="text-texto-suave">{mensaje}</p>
      {alReintentar && (
        <Boton variante="secundario" icono={RefreshCw} onClick={alReintentar}>
          Volver a intentar
        </Boton>
      )}
    </div>
  );
}
