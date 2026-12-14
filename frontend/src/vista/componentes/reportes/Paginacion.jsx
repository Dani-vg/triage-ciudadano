import { ChevronLeft, ChevronRight } from 'lucide-react';
import Boton from '../base/Boton.jsx';

/** "Mostrando 11–20 de 45" con botones Anterior y Siguiente. */
export default function Paginacion({ pagina, total, porPagina, alCambiar }) {
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  if (total <= porPagina) return null;
  const desde = (pagina - 1) * porPagina + 1;
  const hasta = Math.min(total, pagina * porPagina);
  return (
    <nav aria-label="Páginas" className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-texto-suave" aria-live="polite">
        Mostrando {desde}–{hasta} de {total}
      </p>
      <div className="flex gap-2">
        <Boton variante="secundario" icono={ChevronLeft} onClick={() => alCambiar(pagina - 1)} disabled={pagina <= 1}>
          Anterior
        </Boton>
        <Boton variante="secundario" iconoDerecha={ChevronRight} onClick={() => alCambiar(pagina + 1)} disabled={pagina >= paginas}>
          Siguiente
        </Boton>
      </div>
    </nav>
  );
}
