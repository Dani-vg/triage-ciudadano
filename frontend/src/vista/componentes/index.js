// Librería de componentes de Triage Ciudadano (agente Diseño UI).
// Ningún componente trae datos por su cuenta: todo llega por props.
// Uso: import { Boton, TarjetaReporte } from '../../componentes/index.js';

// Base
export { default as Boton } from './base/Boton.jsx';
export { default as Tarjeta } from './base/Tarjeta.jsx';
export { CampoBase, CampoTexto, CampoContrasena, AreaTexto, Selector, CampoFechaHora, SubirFoto } from './base/Campos.jsx';
export { InsigniaPrioridad, InsigniaEstado, InsigniaCanal } from './base/Insignias.jsx';
export { default as Pestanas } from './base/Pestanas.jsx';
export { default as HojaInferior } from './base/HojaInferior.jsx';
export { default as VentanaConfirmacion } from './base/VentanaConfirmacion.jsx';
export { ProveedorAvisos, useAvisos } from './base/Avisos.jsx';
export { default as AvisoConexion } from './base/AvisoConexion.jsx';
export { default as EstadoVacio } from './base/EstadoVacio.jsx';
export { default as ErrorCarga } from './base/ErrorCarga.jsx';
export { Esqueleto, EsqueletoTarjeta, EsqueletoTabla, EsqueletoGrafica, EsqueletoMapa } from './base/Esqueletos.jsx';

// Reportes
export { default as TarjetaReporte } from './reportes/TarjetaReporte.jsx';
export { default as Tabla } from './reportes/Tabla.jsx';
export { default as Paginacion } from './reportes/Paginacion.jsx';
export { default as TableroKanban } from './reportes/TableroKanban.jsx';
export { default as PanelLateral } from './reportes/PanelLateral.jsx';
export { default as LineaTiempo, describirEvento } from './reportes/LineaTiempo.jsx';
export { default as FiltrosChips } from './reportes/FiltrosChips.jsx';
export { default as BuscadorColonias } from './reportes/BuscadorColonias.jsx';
export { default as BarraConfianza } from './reportes/BarraConfianza.jsx';
export { default as CajaExplicacion } from './reportes/CajaExplicacion.jsx';
export { default as TablaReglas } from './reportes/TablaReglas.jsx';

// Indicadores
export { default as TarjetaIndicador } from './indicadores/TarjetaIndicador.jsx';
export { default as MedidorMeta } from './indicadores/MedidorMeta.jsx';
export { default as ContenedorGrafica, SelectorPeriodo } from './indicadores/ContenedorGrafica.jsx';
export { default as MapaColonias } from './indicadores/MapaColonias.jsx';
export * from './indicadores/coloresGrafica.js';

// Navegación y sesión
export { default as Logotipo } from './navegacion/Logotipo.jsx';
export { default as TarjetaAccesoDividida } from './navegacion/TarjetaAccesoDividida.jsx';
export { default as MenuLateral } from './navegacion/MenuLateral.jsx';
export { default as BuscadorGlobal } from './navegacion/BuscadorGlobal.jsx';
export { default as MigasPan } from './navegacion/MigasPan.jsx';
export { default as BotonModoOscuro } from './navegacion/BotonModoOscuro.jsx';
export { useModoOscuro, cambiarModoOscuro } from './navegacion/modoOscuro.js';
export { default as Campanita } from './navegacion/Campanita.jsx';
export { default as TutorialBienvenida } from './navegacion/TutorialBienvenida.jsx';

// Utilidades
export { unir } from './utilidades/clases.js';
export { animar, usePresencia } from './utilidades/animacion.js';
export { tiempoRelativo, fechaLegible, tamanoArchivo } from './utilidades/formato.js';
export { ICONO_ESTADO, ICONO_CANAL, ICONO_PRIORIDAD } from './utilidades/significados.js';
