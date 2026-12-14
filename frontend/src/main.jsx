// Punto de arranque. Es el único archivo que une la infraestructura con la aplicación:
// el contenedor elige los repositorios y la capa de aplicación arma los casos de uso.
// Las pantallas nunca importan nada de infraestructura: usan `casosUso()` de src/controlador.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { configurarAplicacion } from './controlador/index.js';
import { crearRepositorios } from './controlador/contenedor.js';
import App from './App.jsx';
import './index.css';

configurarAplicacion(crearRepositorios());

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
