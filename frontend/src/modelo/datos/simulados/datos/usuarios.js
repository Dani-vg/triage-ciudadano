// 5 usuarios de prueba, uno por rol. Contraseña de todos: triage2026
// Las contraseñas viven solo en la memoria de los datos simulados: nunca se envían a las pantallas
// ni se guardan en el navegador.
export const CONTRASENA_PRUEBA = 'triage2026';

export const USUARIOS = [
  { id: 'usr-admin', nombre: 'Laura Méndez', usuario: 'admin', rol: 'administrador', areaId: null, activo: true, tutorialVisto: false },
  { id: 'usr-supervisor', nombre: 'Jorge Ramírez', usuario: 'supervisor', rol: 'supervisor', areaId: null, activo: true, tutorialVisto: false },
  { id: 'usr-capturista', nombre: 'Ana Torres', usuario: 'capturista', rol: 'capturista', areaId: null, activo: true, tutorialVisto: false },
  { id: 'usr-responsable', nombre: 'Miguel Hernández', usuario: 'responsable', rol: 'responsableArea', areaId: 'area-agua', activo: true, tutorialVisto: false },
  { id: 'usr-auditor', nombre: 'Patricia Ruiz', usuario: 'auditor', rol: 'auditor', areaId: null, activo: true, tutorialVisto: false },
];
