// Piezas que comparten Catálogos y Usuarios (pantallas de administración).
import { useMemo, useState } from 'react';
import { CircleCheck, CircleSlash } from 'lucide-react';
import { unir } from '../../componentes/utilidades/clases.js';

/** "Activo" / "Inactivo": ícono y texto, sin colores de prioridad. */
export function InsigniaActivo({ activo, femenino = false }) {
  const Icono = activo ? CircleCheck : CircleSlash;
  return (
    <span
      className={unir(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium',
        activo ? 'bg-primario-suave text-primario-texto' : 'bg-sutil text-texto-suave',
      )}
    >
      <Icono className="size-4" aria-hidden="true" />
      {activo ? (femenino ? 'Activa' : 'Activo') : femenino ? 'Inactiva' : 'Inactivo'}
    </span>
  );
}

/** Orden y paginación en memoria para listas cortas de administración. */
export function useOrdenPaginado(lista, { campo, porPagina = 10, valorDe = (e, c) => e[c] }) {
  const [orden, setOrden] = useState({ campo, direccion: 'asc' });
  const [pagina, setPagina] = useState(1);
  const ordenada = useMemo(() => {
    const signo = orden.direccion === 'asc' ? 1 : -1;
    return [...lista].sort((a, b) => signo * String(valorDe(a, orden.campo) ?? '').localeCompare(String(valorDe(b, orden.campo) ?? ''), 'es'));
  }, [lista, orden, valorDe]);
  const ultima = Math.max(1, Math.ceil(ordenada.length / porPagina));
  const actual = Math.min(pagina, ultima);
  return {
    filas: ordenada.slice((actual - 1) * porPagina, actual * porPagina),
    orden,
    alOrdenar: (c, direccion) => {
      setOrden({ campo: c, direccion });
      setPagina(1);
    },
    paginacion: { pagina: actual, total: ordenada.length, porPagina, alCambiar: setPagina },
  };
}
