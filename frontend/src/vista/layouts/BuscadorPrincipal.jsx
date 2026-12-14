// Buscador global de la barra superior: reportes (folio, colonia, descripción) y páginas del sistema.
// Respeta los permisos: solo páginas que el rol puede abrir, y el repositorio solo entrega reportes visibles
// (el responsable de área solo encuentra los de su área y los abre en su Bandeja).
import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { NOMBRE_ESTADO } from '../../modelo/entidades/constantes.js';
import { textoComparable } from '../../modelo/reglas/normalizacion.js';
import { BuscadorGlobal } from '../componentes/index.js';
import { useSesion } from '../../controlador/contexto/sesion/ContextoSesion.jsx';
import { pantallasPermitidas, puedeVer } from '../../controlador/contexto/sesion/permisos.js';
import { useCasosUso } from '../../controlador/contexto/sesion/useCasosUso.js';
import { useCatalogos } from '../paginas/reportes/comunes/useCatalogos.js';
import { ICONOS, rutaDeReporte } from '../rutas/menu.js';

const MAXIMO = 5;

export default function BuscadorPrincipal() {
  const casos = useCasosUso();
  const navegar = useNavigate();
  const { usuario } = useSesion();
  // Los nombres se leen al buscar; la función de búsqueda no cambia cuando llegan los catálogos.
  const catalogos = useRef(null);
  catalogos.current = useCatalogos();

  const alBuscar = useCallback(
    async (texto) => {
      const buscado = textoComparable(texto).trim();
      const paginas = pantallasPermitidas(usuario)
        .filter((p) => textoComparable(p.nombre).includes(buscado))
        .slice(0, MAXIMO)
        .map((p) => ({ id: `pagina-${p.id}`, titulo: p.nombre, subtitulo: 'Página', icono: ICONOS[p.id], ruta: p.ruta }));
      const { reportes } = await casos.buscarGlobal(texto, MAXIMO);
      return [
        {
          id: 'reportes',
          titulo: 'Reportes',
          resultados: reportes.map((r) => ({
            id: r.id,
            titulo: `${r.folio} · ${catalogos.current.nombreCategoria(r.categoria)}`,
            subtitulo: `${catalogos.current.nombreColonia(r.coloniaId)} · ${NOMBRE_ESTADO[r.estado] ?? r.estado}`,
            icono: FileText,
            reporteId: r.id,
          })),
        },
        { id: 'paginas', titulo: 'Páginas', resultados: paginas },
      ];
    },
    [casos, usuario],
  );

  return (
    <BuscadorGlobal
      alBuscar={alBuscar}
      alElegir={(r) => navegar(r.ruta ?? rutaDeReporte(usuario, r.reporteId))}
      textoVacio="No encontramos nada con eso. Prueba con el folio o la colonia"
      alVerTodos={puedeVer(usuario, 'reportes') ? (texto) => navegar(`/reportes?texto=${encodeURIComponent(texto)}`) : undefined}
    />
  );
}
