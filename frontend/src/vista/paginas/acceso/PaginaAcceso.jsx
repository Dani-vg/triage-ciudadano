// Pantalla de inicio de sesión (agente Autenticación).
// Formulario a la izquierda e ilustración a la derecha; en celular y tablet vertical, solo el formulario.
import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CircleAlert, Info, LogIn } from 'lucide-react';
import { ErrorConexion, ErrorSesion, ErrorValidacion } from '../../../modelo/errores/index.js';
import { normalizarNombreUsuario } from '../../../modelo/reglas/normalizacion.js';
import { Boton, CampoContrasena, CampoTexto, Logotipo, TarjetaAccesoDividida } from '../../componentes/index.js';
import { useSesion } from '../../../controlador/contexto/sesion/ContextoSesion.jsx';
import { destinoTrasEntrar } from '../../../controlador/contexto/sesion/permisos.js';
import ilustracion from './recursos/servidora-publica-triage-ciudadano.png';

function Mensaje({ tipo, children }) {
  const esError = tipo === 'error';
  const Icono = esError ? CircleAlert : Info;
  return (
    <div
      role={esError ? 'alert' : 'status'}
      className={
        esError
          ? 'flex items-start gap-3 rounded-campo border border-error/30 bg-error-suave px-4 py-3 text-error'
          : 'flex items-start gap-3 rounded-campo border border-primario/20 bg-primario-suave px-4 py-3 text-primario-texto'
      }
    >
      <Icono className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p className="font-medium">{children}</p>
    </div>
  );
}

export default function PaginaAcceso() {
  const { iniciarSesion, mensajeAcceso, limpiarMensajeAcceso } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const refUsuario = useRef(null);
  const refContrasena = useRef(null);

  async function alEntrar(evento) {
    evento.preventDefault();
    if (enviando) return;
    setErrores({});
    setErrorGeneral(null);
    setEnviando(true);
    try {
      const entro = await iniciarSesion(usuario, contrasena);
      setContrasena('');
      navegar(destinoTrasEntrar(entro, ubicacion.state?.desde), { replace: true });
    } catch (error) {
      if (error instanceof ErrorValidacion) {
        setErrores(error.porCampo);
        (error.porCampo.usuario ? refUsuario : refContrasena).current?.focus();
      } else if (error instanceof ErrorSesion) {
        // "Usuario o contraseña incorrectos" nunca dice cuál de los dos falló.
        limpiarMensajeAcceso();
        setErrorGeneral(error.message);
        setContrasena('');
        refContrasena.current?.focus();
      } else if (error instanceof ErrorConexion) {
        setErrorGeneral('No hay conexión. Revisa tu internet e intenta de nuevo.');
      } else {
        setErrorGeneral('Algo salió mal. Intenta de nuevo en un momento.');
      }
    } finally {
      setEnviando(false);
    }
  }

  const formulario = (
    <div className="flex flex-1 flex-col">
      <Logotipo />
      <form onSubmit={alEntrar} noValidate className="my-auto flex flex-col gap-5 py-10" aria-labelledby="acceso-titulo">
        <div>
          <h1 id="acceso-titulo" className="text-3xl font-bold tracking-tight">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-texto-suave">Escribe tu usuario y tu contraseña para entrar.</p>
        </div>
        {errorGeneral ? <Mensaje tipo="error">{errorGeneral}</Mensaje> : mensajeAcceso && <Mensaje tipo="info">{mensajeAcceso}</Mensaje>}
        <CampoTexto
          etiqueta="Usuario"
          name="usuario"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          onBlur={() => setUsuario((v) => normalizarNombreUsuario(v))}
          error={errores.usuario}
          inputRef={refUsuario}
          disabled={enviando}
          autoFocus
        />
        <CampoContrasena
          name="contrasena"
          autoComplete="current-password"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          error={errores.contrasena}
          inputRef={refContrasena}
          disabled={enviando}
        />
        <Boton type="submit" anchoCompleto cargando={enviando} icono={LogIn}>
          Entrar
        </Boton>
      </form>
      <p className="text-sm text-texto-suave">¿Olvidaste tu contraseña? Habla con el administrador.</p>
    </div>
  );

  return <TarjetaAccesoDividida formulario={formulario} imagen={ilustracion} />;
}
