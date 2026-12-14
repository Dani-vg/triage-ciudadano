import { ArrowRight, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { NOMBRE_CATEGORIA, PRIORIDADES, NOMBRE_PRIORIDAD } from '../../../modelo/entidades/constantes.js';
import Boton from '../base/Boton.jsx';
import { InsigniaPrioridad } from '../base/Insignias.jsx';
import { Selector } from '../base/Campos.jsx';
import { unir } from '../utilidades/clases.js';

const NOMBRE_TIPO_VIA = { cualquiera: 'Cualquier calle', primaria: 'Vía primaria', secundaria: 'Vía secundaria' };

/**
 * Tabla de decisión de las reglas, fácil de leer (nunca código).
 * Cada fila se lee: "Si es [categoría] en [tipo de calle] → [prioridad]".
 * Con `editable`, cada fila se puede cambiar, quitar o agregar (`alCambiar(filas)`).
 * `categorias`: [{ id, nombre }] para los selectores y los nombres. `errores`: { 'filas.N.campo': mensaje }.
 */
export default function TablaReglas({ filas = [], categorias = [], editable = false, alCambiar, errores = {}, className }) {
  const nombreCategoria = (id) => categorias.find((c) => c.id === id)?.nombre ?? NOMBRE_CATEGORIA[id] ?? id;
  const cambiarFila = (indice, cambios) => alCambiar(filas.map((f, i) => (i === indice ? { ...f, ...cambios } : f)));

  if (!editable) {
    return (
      <div className={unir('overflow-hidden rounded-tarjeta border border-borde bg-superficie', className)}>
        <table className="w-full text-left">
          <caption className="sr-only">Reglas de prioridad</caption>
          <thead className="hidden bg-sutil sm:table-header-group">
            <tr className="border-b border-borde text-sm text-texto-suave">
              <th scope="col" className="px-4 py-3 font-semibold">Si el reporte es de…</th>
              <th scope="col" className="px-4 py-3 font-semibold">En…</th>
              <th scope="col" className="px-4 py-3 font-semibold">La prioridad es…</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, i) => (
              <tr key={i} className="flex flex-col gap-2 border-b border-borde px-4 py-3 last:border-0 sm:table-row sm:px-0 sm:py-0">
                <td className="font-semibold sm:px-4 sm:py-3.5">{nombreCategoria(fila.categoria)}</td>
                <td className="text-texto-suave sm:px-4 sm:py-3.5">
                  <ArrowRight className="mr-1 inline size-4 sm:hidden" aria-hidden="true" />
                  {NOMBRE_TIPO_VIA[fila.tipoVia]}
                </td>
                <td className="sm:px-4 sm:py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <InsigniaPrioridad prioridad={fila.prioridad} />
                    {fila.requiereRevisionHumana && (
                      <span className="inline-flex items-center gap-1 text-sm text-primario-texto">
                        <ShieldAlert className="size-4" aria-hidden="true" />
                        Revisa una persona
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className={unir('flex flex-col gap-3', className)}>
      {filas.map((fila, i) => (
        <fieldset key={i} className="grid gap-3 rounded-tarjeta border border-borde bg-superficie p-4 sm:grid-cols-(--t-columnas-reglas) sm:items-end">
          <legend className="sr-only">Regla {i + 1}</legend>
          <Selector
            etiqueta="Si el reporte es de…"
            value={fila.categoria ?? ''}
            placeholder="Elige una categoría"
            opciones={categorias.map((c) => ({ valor: c.id, etiqueta: c.nombre }))}
            error={errores[`filas.${i}.categoria`]}
            onChange={(e) => cambiarFila(i, { categoria: e.target.value })}
          />
          <Selector
            etiqueta="En…"
            value={fila.tipoVia ?? 'cualquiera'}
            opciones={Object.entries(NOMBRE_TIPO_VIA).map(([valor, etiqueta]) => ({ valor, etiqueta }))}
            error={errores[`filas.${i}.tipoVia`]}
            onChange={(e) => cambiarFila(i, { tipoVia: e.target.value })}
          />
          <Selector
            etiqueta="La prioridad es…"
            value={fila.prioridad ?? ''}
            placeholder="Elige la prioridad"
            opciones={PRIORIDADES.map((p) => ({ valor: p, etiqueta: NOMBRE_PRIORIDAD[p] }))}
            error={errores[`filas.${i}.prioridad`]}
            onChange={(e) => cambiarFila(i, { prioridad: e.target.value })}
          />
          <Boton variante="discreto" soloIcono icono={Trash2} aria-label={`Quitar la regla ${i + 1}`} onClick={() => alCambiar(filas.filter((_, j) => j !== i))} />
          <label className="flex min-h-control cursor-pointer items-center gap-2 text-sm sm:col-span-4">
            <input
              type="checkbox"
              checked={Boolean(fila.requiereRevisionHumana)}
              onChange={(e) => cambiarFila(i, { requiereRevisionHumana: e.target.checked })}
              className="size-5 rounded accent-primario"
            />
            Una persona debe revisarlo antes de turnarlo
          </label>
        </fieldset>
      ))}
      {errores.filas && (
        <p role="alert" className="text-sm font-medium text-error">
          {errores.filas}
        </p>
      )}
      <Boton variante="secundario" icono={Plus} onClick={() => alCambiar([...filas, { categoria: '', tipoVia: 'cualquiera', prioridad: '', requiereRevisionHumana: false }])} className="self-start">
        Agregar regla
      </Boton>
    </div>
  );
}
