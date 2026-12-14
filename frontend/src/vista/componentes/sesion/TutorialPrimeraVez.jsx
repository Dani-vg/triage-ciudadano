// Tutorial de bienvenida: solo la primera vez que entra cada usuario; al terminar se marca como visto.
import { useState } from 'react';
import { Bot, ClipboardList, FilePlus2, Inbox, Search, Settings, ShieldCheck, Sparkles } from 'lucide-react';
import { TutorialBienvenida } from '../index.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';

/** El segundo paso cambia según lo que cada rol hace en la aplicación. */
const PASO_DEL_ROL = {
  administrador: { titulo: 'Tú administras el sistema', texto: 'Además de ver todo, cuidas los catálogos, las reglas de prioridad y los usuarios.', icono: Settings },
  supervisor: { titulo: 'Valida lo urgente', texto: 'Los reportes de prioridad alta esperan tu confirmación en Validaciones antes de turnarse.', icono: ShieldCheck },
  capturista: { titulo: 'Captura los reportes', texto: 'Usa “Nuevo reporte” para registrar lo que llega por teléfono o en persona.', icono: FilePlus2 },
  responsableArea: { titulo: 'Tu bandeja', texto: 'Aquí ves solo los reportes de tu área y cambias su estado conforme los atiendes.', icono: Inbox },
  auditor: { titulo: 'Consulta y revisa', texto: 'Puedes ver indicadores, reportes, reglas y la bitácora para revisar cómo se decidió cada caso.', icono: ClipboardList },
};

function pasosPara(usuario) {
  const nombre = usuario.nombre?.split(' ')[0];
  return [
    { titulo: nombre ? `¡Hola, ${nombre}!` : '¡Hola!', texto: 'Aquí se reciben, revisan y turnan los reportes de la ciudadanía. Te mostramos lo básico en cuatro pasos.', icono: Sparkles },
    PASO_DEL_ROL[usuario.rol] ?? PASO_DEL_ROL.auditor,
    { titulo: 'La IA sugiere, una persona decide', texto: 'El sistema propone categoría y prioridad, y explica por qué. Siempre se puede corregir.', icono: Bot },
    { titulo: 'Encuentra lo que buscas', texto: 'Usa el buscador de arriba o Ctrl + K para buscar un folio, una colonia o una página.', icono: Search },
  ];
}

export default function TutorialPrimeraVez() {
  const { usuario, marcarTutorialVisto } = useSesion();
  const [cerrado, setCerrado] = useState(false);
  if (!usuario) return null;
  return (
    <TutorialBienvenida
      abierto={!usuario.tutorialVisto && !cerrado}
      pasos={pasosPara(usuario)}
      alTerminar={() => {
        setCerrado(true);
        marcarTutorialVisto();
      }}
    />
  );
}
