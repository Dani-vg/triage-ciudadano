import { ChevronRight } from 'lucide-react';

/**
 * Migas de pan. `elementos`: [{ etiqueta, href? }]; el último es la página actual.
 * `Enlace`: componente para navegar (por ejemplo, un Link del router). Recibe `href`.
 */
export default function MigasPan({ elementos = [], Enlace = 'a' }) {
  return (
    <nav aria-label="Estás en">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-texto-suave">
        {elementos.map((e, i) => {
          const ultimo = i === elementos.length - 1;
          return (
            <li key={`${e.etiqueta}-${i}`} className="flex items-center gap-1.5">
              {ultimo || !e.href ? (
                <span aria-current={ultimo ? 'page' : undefined} className={ultimo ? 'font-medium text-texto' : undefined}>
                  {e.etiqueta}
                </span>
              ) : (
                <Enlace href={e.href} className="rounded-campo hover:text-texto hover:underline">
                  {e.etiqueta}
                </Enlace>
              )}
              {!ultimo && <ChevronRight className="size-4" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
