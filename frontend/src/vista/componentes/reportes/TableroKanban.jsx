// Tablero Kanban: una columna por estado.
// Computadora: se arrastran las tarjetas (mouse, dedo o teclado con la manija).
// Celular: pestañas por columna y botón "Cambiar estado" en cada tarjeta.
import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { ArrowRightLeft, GripVertical } from 'lucide-react';
import { ESTADOS, NOMBRE_ESTADO } from '../../../modelo/entidades/constantes.js';
import Boton from '../base/Boton.jsx';
import HojaInferior from '../base/HojaInferior.jsx';
import Pestanas from '../base/Pestanas.jsx';
import { EsqueletoTarjeta } from '../base/Esqueletos.jsx';
import { unir } from '../utilidades/clases.js';
import { CLASES_ESTADO, ICONO_ESTADO } from '../utilidades/significados.js';

const COLUMNAS_ESTADO = ESTADOS.map((id) => ({ id, titulo: NOMBRE_ESTADO[id], icono: ICONO_ESTADO[id] }));

function TarjetaArrastrable({ elemento, etiqueta, children }) {
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging } = useDraggable({ id: elemento.id });
  return (
    <div
      ref={setNodeRef}
      onPointerDown={listeners?.onPointerDown}
      className={unir('group relative cursor-grab touch-none active:cursor-grabbing', isDragging && 'opacity-40')}
    >
      {children}
      <button
        ref={setActivatorNodeRef}
        type="button"
        onKeyDown={listeners?.onKeyDown}
        {...attributes}
        aria-label={`Mover ${etiqueta}. Presiona espacio para tomarla y las flechas para cambiar de columna`}
        className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-campo text-texto-tenue opacity-0 group-hover:opacity-100 hover:bg-sutil focus-visible:opacity-100"
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function Columna({ columna, cantidad, estadoDestino, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: columna.id });
  const Icono = columna.icono;
  const clases = CLASES_ESTADO[columna.id];
  return (
    <section
      ref={setNodeRef}
      aria-label={`${columna.titulo}: ${cantidad}`}
      className={unir(
        'flex w-72 shrink-0 flex-col rounded-tarjeta border-t-4 bg-sutil p-3 transition-all',
        clases?.borde ?? 'border-t-borde-fuerte',
        estadoDestino === 'permitido' && 'ring-2 ring-primario-hover/40',
        estadoDestino === 'permitido' && isOver && 'bg-primario-suave ring-primario-hover',
        estadoDestino === 'bloqueado' && 'opacity-50',
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2 px-1">
        <h3 className="flex items-center gap-2 font-semibold">
          {Icono && <Icono className={unir('size-4', clases?.acento)} aria-hidden="true" />}
          {columna.titulo}
        </h3>
        <span className="rounded-full bg-superficie px-2.5 text-sm font-medium text-texto-suave">{cantidad}</span>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-3">{children}</div>
    </section>
  );
}

/**
 * @param {{
 *   elementos: object[],                          reportes (o cualquier elemento con id)
 *   columnas?: { id, titulo, icono? }[],          por defecto, los 7 estados del reporte
 *   columnaDe?: (elemento) => string,             por defecto, elemento.estado
 *   renderTarjeta: (elemento, { conBotonCambiar }) => any,
 *   etiquetaDe?: (elemento) => string,            nombre para lectores de pantalla (por defecto, el folio)
 *   puedeMover: (elemento, destino) => { permitido: boolean, razon?: string },
 *   alMover: (elemento, destino) => void | Promise,
 *   alRechazar?: (razon, elemento) => void,       para mostrar por qué no se pudo
 *   cargando?: boolean,
 *   textoColumnaVacia?: string,
 * }} props
 */
export default function TableroKanban({
  elementos = [],
  columnas = COLUMNAS_ESTADO,
  columnaDe = (e) => e.estado,
  renderTarjeta,
  etiquetaDe = (e) => e.folio ?? e.id,
  puedeMover,
  alMover,
  alRechazar,
  cargando = false,
  textoColumnaVacia = 'Sin reportes',
}) {
  const [activo, setActivo] = useState(null);
  const [pestana, setPestana] = useState(columnas[0]?.id);
  const [cambiando, setCambiando] = useState(null);

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const porColumna = useMemo(() => {
    const grupos = Object.fromEntries(columnas.map((c) => [c.id, []]));
    for (const elemento of elementos) grupos[columnaDe(elemento)]?.push(elemento);
    return grupos;
  }, [elementos, columnas, columnaDe]);

  const nombreColumna = (id) => columnas.find((c) => c.id === id)?.titulo ?? id;

  function intentarMover(elemento, destino) {
    if (!destino || destino === columnaDe(elemento)) return;
    const resultado = puedeMover(elemento, destino);
    if (resultado.permitido) alMover(elemento, destino);
    else alRechazar?.(resultado.razon ?? 'Este cambio no está permitido', elemento);
  }

  const anuncios = {
    onDragStart: ({ active }) => `Tomaste ${etiquetaDe(elementos.find((e) => e.id === active.id) ?? {})}.`,
    onDragOver: ({ over }) => (over ? `Sobre la columna ${nombreColumna(over.id)}.` : 'Fuera de las columnas.'),
    onDragEnd: ({ over }) => (over ? `Soltaste en ${nombreColumna(over.id)}.` : 'Se soltó fuera de las columnas.'),
    onDragCancel: () => 'Se canceló el movimiento.',
  };

  if (cargando) {
    return (
      <div className="flex gap-4 overflow-hidden">
        {columnas.slice(0, 4).map((c) => (
          <div key={c.id} className="flex w-72 shrink-0 flex-col gap-3 rounded-tarjeta bg-sutil p-3">
            <EsqueletoTarjeta />
            <EsqueletoTarjeta />
          </div>
        ))}
      </div>
    );
  }

  const elementoActivo = elementos.find((e) => e.id === activo);
  const destinos = cambiando ? columnas.filter((c) => c.id !== columnaDe(cambiando)) : [];
  const destinosPermitidos = destinos.filter((c) => puedeMover(cambiando, c.id).permitido);
  // Si no hay cambios posibles, se explica con la razón del siguiente estado.
  const siguiente = cambiando && columnas[columnas.findIndex((c) => c.id === columnaDe(cambiando)) + 1];
  const razonSinCambios = siguiente ? puedeMover(cambiando, siguiente.id).razon : 'El reporte ya está en su último estado.';

  return (
    <>
      {/* Computadora y tablet */}
      <DndContext
        sensors={sensores}
        accessibility={{
          announcements: anuncios,
          screenReaderInstructions: {
            draggable: 'Presiona espacio para tomar la tarjeta, usa las flechas para cambiar de columna y espacio para soltarla. Escape cancela.',
          },
        }}
        onDragStart={({ active }) => setActivo(active.id)}
        onDragCancel={() => setActivo(null)}
        onDragEnd={({ active, over }) => {
          setActivo(null);
          const elemento = elementos.find((e) => e.id === active.id);
          if (elemento) intentarMover(elemento, over?.id);
        }}
      >
        <div className="hidden gap-4 overflow-x-auto pb-4 md:flex">
          {columnas.map((columna) => {
            const lista = porColumna[columna.id] ?? [];
            let estadoDestino = null;
            if (elementoActivo && columna.id !== columnaDe(elementoActivo)) {
              estadoDestino = puedeMover(elementoActivo, columna.id).permitido ? 'permitido' : 'bloqueado';
            }
            return (
              <Columna key={columna.id} columna={columna} cantidad={lista.length} estadoDestino={estadoDestino}>
                {lista.length === 0 ? (
                  <p className="rounded-campo border border-dashed border-borde-fuerte px-3 py-6 text-center text-sm text-texto-tenue">{textoColumnaVacia}</p>
                ) : (
                  lista.map((elemento) => (
                    <TarjetaArrastrable key={elemento.id} elemento={elemento} etiqueta={etiquetaDe(elemento)}>
                      {renderTarjeta(elemento, { conBotonCambiar: false })}
                    </TarjetaArrastrable>
                  ))
                )}
              </Columna>
            );
          })}
        </div>
        <DragOverlay dropAnimation={null}>
          {elementoActivo ? <div className="rotate-2 cursor-grabbing shadow-media">{renderTarjeta(elementoActivo, { conBotonCambiar: false })}</div> : null}
        </DragOverlay>
      </DndContext>

      {/* Celular */}
      <div className="flex flex-col gap-4 md:hidden">
        <Pestanas
          etiqueta="Columnas del tablero"
          pestanas={columnas.map((c) => ({ id: c.id, etiqueta: c.titulo, icono: c.icono, contador: porColumna[c.id]?.length ?? 0 }))}
          activa={pestana}
          alCambiar={setPestana}
        />
        <div role="tabpanel" aria-labelledby={`pestana-${pestana}`} className="flex flex-col gap-3">
          {(porColumna[pestana] ?? []).length === 0 ? (
            <p className="rounded-tarjeta border border-dashed border-borde-fuerte px-3 py-8 text-center text-texto-tenue">{textoColumnaVacia}</p>
          ) : (
            porColumna[pestana].map((elemento) => (
              <div key={elemento.id} className="flex flex-col gap-2">
                {renderTarjeta(elemento, { conBotonCambiar: true })}
                <Boton variante="secundario" icono={ArrowRightLeft} anchoCompleto onClick={() => setCambiando(elemento)}>
                  Cambiar estado
                </Boton>
              </div>
            ))
          )}
        </div>
      </div>

      <HojaInferior abierto={Boolean(cambiando)} alCerrar={() => setCambiando(null)} titulo={cambiando ? `Cambiar estado de ${etiquetaDe(cambiando)}` : ''}>
        {destinosPermitidos.length === 0 ? (
          <p className="text-texto-suave">
            Por ahora no puedes cambiar el estado de este reporte. {razonSinCambios}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {destinosPermitidos.map((destino) => {
              const Icono = destino.icono;
              return (
                <Boton
                  key={destino.id}
                  variante="secundario"
                  icono={Icono}
                  anchoCompleto
                  className="justify-start"
                  onClick={() => {
                    const elemento = cambiando;
                    setCambiando(null);
                    intentarMover(elemento, destino.id);
                  }}
                >
                  Pasar a “{destino.titulo}”
                </Boton>
              );
            })}
          </div>
        )}
      </HojaInferior>
    </>
  );
}
