// Campos de formulario: etiqueta arriba, ayuda gris y error rojo debajo.
// Al aparecer un error nuevo, el campo hace "headShake".
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Eye, EyeOff, ImagePlus, Trash2 } from 'lucide-react';
import { animar, useAnimacionAlCambiar } from '../utilidades/animacion.js';
import { unir } from '../utilidades/clases.js';
import { tamanoArchivo } from '../utilidades/formato.js';

const CONTROL =
  'w-full min-h-control rounded-campo border bg-superficie px-3.5 text-base text-texto placeholder:text-texto-tenue ' +
  'transition-colors outline-none focus:border-primario-hover focus:ring-2 focus:ring-primario-suave ' +
  'disabled:cursor-not-allowed disabled:bg-sutil disabled:text-texto-tenue';

const borde = (error) => (error ? 'border-error' : 'border-borde-fuerte hover:border-texto-tenue');

/**
 * Envoltorio común: etiqueta, ayuda y error con los atributos de accesibilidad.
 * `children` recibe { id, describedBy, invalido }.
 */
export function CampoBase({ etiqueta, ayuda, error, requerido, opcional, id: idPropio, className, children }) {
  const idAuto = useId();
  const id = idPropio ?? `campo-${idAuto}`;
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;
  const vuelta = useAnimacionAlCambiar(error);
  const sacudir = useRef(null);
  // Repite la sacudida en el mismo elemento: volver a montarlo le quitaría el foco al campo.
  useEffect(() => {
    const el = sacudir.current;
    if (!el || !vuelta) return;
    const clases = animar('headShake', { rapida: true }).split(' ').filter(Boolean);
    el.classList.remove(...clases);
    void el.offsetWidth;
    el.classList.add(...clases);
  }, [vuelta]);
  const describedBy = [ayuda && idAyuda, error && idError].filter(Boolean).join(' ') || undefined;
  return (
    <div className={unir('flex flex-col gap-1.5', className)}>
      {etiqueta && (
        <label htmlFor={id} className="text-sm font-medium text-texto">
          {etiqueta}
          {requerido && <span className="text-error" aria-hidden="true"> *</span>}
          {opcional && <span className="font-normal text-texto-tenue"> (opcional)</span>}
        </label>
      )}
      <div ref={sacudir}>
        {children({ id, describedBy, invalido: Boolean(error) })}
      </div>
      {ayuda && !error && (
        <p id={idAyuda} className="text-sm text-texto-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} role="alert" className="text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** Campo de texto de una línea. */
export function CampoTexto({ etiqueta, ayuda, error, requerido, opcional, id, className, inputRef, ...resto }) {
  return (
    <CampoBase {...{ etiqueta, ayuda, error, requerido, opcional, id, className }}>
      {(a11y) => (
        <input
          ref={inputRef}
          id={a11y.id}
          aria-describedby={a11y.describedBy}
          aria-invalid={a11y.invalido || undefined}
          aria-required={requerido || undefined}
          className={unir(CONTROL, borde(error))}
          {...resto}
        />
      )}
    </CampoBase>
  );
}

/** Contraseña con botón para mostrarla u ocultarla. */
export function CampoContrasena({ etiqueta = 'Contraseña', ayuda, error, requerido, opcional, id, className, inputRef, ...resto }) {
  const [visible, setVisible] = useState(false);
  return (
    <CampoBase {...{ etiqueta, ayuda, error, requerido, opcional, id, className }}>
      {(a11y) => (
        <div className="relative">
          <input
            ref={inputRef}
            id={a11y.id}
            type={visible ? 'text' : 'password'}
            autoComplete="current-password"
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.invalido || undefined}
            aria-required={requerido || undefined}
            className={unir(CONTROL, borde(error), 'pr-12')}
            {...resto}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-campo text-texto-suave hover:text-texto"
          >
            {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
          </button>
        </div>
      )}
    </CampoBase>
  );
}

/** Texto de varias líneas, con contador opcional (`maximo`). */
export function AreaTexto({ etiqueta, ayuda, error, requerido, opcional, id, className, maximo, value, filas = 4, inputRef, ...resto }) {
  return (
    <CampoBase {...{ etiqueta, ayuda, error, requerido, opcional, id, className }}>
      {(a11y) => (
        <div>
          <textarea
            ref={inputRef}
            id={a11y.id}
            rows={filas}
            value={value}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.invalido || undefined}
            aria-required={requerido || undefined}
            className={unir(CONTROL, borde(error), 'py-2.5 leading-relaxed')}
            {...resto}
          />
          {maximo && (
            <p className="mt-1 text-right text-sm text-texto-tenue" aria-live="polite">
              {String(value ?? '').length} / {maximo}
            </p>
          )}
        </div>
      )}
    </CampoBase>
  );
}

/** Selector. `opciones`: [{ valor, etiqueta }]. `placeholder` agrega una opción vacía. */
export function Selector({ etiqueta, ayuda, error, requerido, opcional, id, className, opciones = [], placeholder, inputRef, ...resto }) {
  return (
    <CampoBase {...{ etiqueta, ayuda, error, requerido, opcional, id, className }}>
      {(a11y) => (
        <div className="relative">
          <select
            ref={inputRef}
            id={a11y.id}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.invalido || undefined}
            aria-required={requerido || undefined}
            className={unir(CONTROL, borde(error), 'cursor-pointer appearance-none pr-10')}
            {...resto}
          >
            {placeholder !== undefined && <option value="">{placeholder}</option>}
            {opciones.map((o) => (
              <option key={o.valor} value={o.valor} disabled={o.deshabilitada}>
                {o.etiqueta}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
        </div>
      )}
    </CampoBase>
  );
}

/** Fecha y hora (el valor tiene la forma "2026-12-12T10:30"). */
export function CampoFechaHora(props) {
  return <CampoTexto type="datetime-local" {...props} />;
}

/**
 * Subir foto: muestra la vista previa, el nombre y el tamaño, y permite quitarla.
 * `valor`: File | null. `alCambiar(file | null)`. La validación la hace la pantalla.
 */
export function SubirFoto({ etiqueta = 'Foto', ayuda = 'JPG, PNG o WEBP de máximo 5 MB. Solo se guarda, no se analiza.', error, opcional = true, id, className, valor, alCambiar, disabled }) {
  const entrada = useRef(null);
  const [vistaPrevia, setVistaPrevia] = useState(null);
  useEffect(() => {
    if (!(valor instanceof Blob)) {
      setVistaPrevia(valor?.url ?? null);
      return undefined;
    }
    const url = URL.createObjectURL(valor);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [valor]);
  return (
    <CampoBase {...{ etiqueta, ayuda, error, opcional, id, className }}>
      {(a11y) => (
        <div>
          <input
            ref={entrada}
            id={a11y.id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={disabled}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.invalido || undefined}
            onChange={(e) => {
              alCambiar?.(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
          {valor ? (
            <div className={unir('flex items-center gap-3 rounded-campo border bg-superficie p-2.5', borde(error))}>
              {vistaPrevia && <img src={vistaPrevia} alt="Vista previa de la foto" className="size-14 rounded-campo object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{valor.name ?? valor.nombre}</p>
                <p className="text-sm text-texto-suave">{tamanoArchivo(valor.size ?? valor.tamano)}</p>
              </div>
              <button
                type="button"
                onClick={() => alCambiar?.(null)}
                disabled={disabled}
                aria-label="Quitar la foto"
                className="flex size-control items-center justify-center rounded-boton text-texto-suave hover:bg-sutil hover:text-error"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <label
              htmlFor={a11y.id}
              className={unir(
                'flex min-h-control cursor-pointer items-center justify-center gap-2 rounded-campo border border-dashed px-4 py-4',
                'font-medium text-primario-texto transition-colors hover:bg-sutil',
                error ? 'border-error' : 'border-borde-fuerte',
                disabled && 'pointer-events-none opacity-50',
              )}
            >
              <ImagePlus className="size-5" aria-hidden="true" />
              Elegir una foto
            </label>
          )}
        </div>
      )}
    </CampoBase>
  );
}
