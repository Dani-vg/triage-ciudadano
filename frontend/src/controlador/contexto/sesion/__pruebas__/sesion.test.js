// Flujo de sesión con los casos de uso reales y los datos simulados (solo en pruebas se toca la infraestructura).
import { describe, expect, it, vi } from 'vitest';
import { crearCasosUso } from '../../../index.js';
import { ErrorSesion, ErrorValidacion } from '../../../../modelo/errores/index.js';
import { crearRepositoriosSimulados } from '../../../../modelo/datos/simulados/index.js';
import { destinoInicial, puedeVer } from '../permisos.js';
import { envolverCasosUso } from '../useCasosUso.js';

const crear = () => {
  const { repositorios, pruebas } = crearRepositoriosSimulados({ latencia: 0, navegador: false, esperaClasificacion: 0, intervaloLlegadas: 0 });
  return { casos: crearCasosUso(repositorios), pruebas };
};

const USUARIOS = [
  ['admin', 'administrador', '/'],
  ['supervisor', 'supervisor', '/'],
  ['capturista', 'capturista', '/'],
  ['responsable', 'responsableArea', '/bandeja'],
  ['auditor', 'auditor', '/'],
];

describe('Sesión con los 5 usuarios de prueba', () => {
  it.each(USUARIOS)('%s entra, se restaura, llega a su destino y sale', async (nombre, rol, destino) => {
    const { casos } = crear();
    const usuario = await casos.iniciarSesion(`  ${nombre.toUpperCase()} `, 'triage2026');
    expect(usuario.rol).toBe(rol);
    expect(usuario).not.toHaveProperty('contrasena');
    expect(destinoInicial(usuario)).toBe(destino);
    expect((await casos.restaurarSesion()).id).toBe(usuario.id);
    await casos.cerrarSesion();
    expect(await casos.restaurarSesion()).toBeNull();
  });

  it('el responsable de área no puede abrir el Inicio ni Usuarios', async () => {
    const { casos } = crear();
    const usuario = await casos.iniciarSesion('responsable', 'triage2026');
    expect(puedeVer(usuario, 'inicio')).toBe(false);
    expect(puedeVer(usuario, 'usuarios')).toBe(false);
    expect(puedeVer(usuario, 'bandeja')).toBe(true);
  });

  it('campos vacíos dan los mensajes del agente', async () => {
    const { casos } = crear();
    const error = await casos.iniciarSesion('', '').catch((e) => e);
    expect(error).toBeInstanceOf(ErrorValidacion);
    expect(error.porCampo).toEqual({ usuario: 'Escribe tu usuario', contrasena: 'Escribe tu contraseña' });
  });

  it('usuario o contraseña incorrectos dan el mismo mensaje', async () => {
    const { casos } = crear();
    const malUsuario = await casos.iniciarSesion('nadie', 'triage2026').catch((e) => e);
    const malaContrasena = await casos.iniciarSesion('admin', 'otra').catch((e) => e);
    expect(malUsuario.message).toBe('Usuario o contraseña incorrectos');
    expect(malaContrasena.message).toBe(malUsuario.message);
    expect(malaContrasena.motivo).toBe('credenciales');
  });

  it('un usuario desactivado recibe su mensaje', async () => {
    const { casos, pruebas } = crear();
    pruebas.db.usuarios.find((u) => u.usuario === 'auditor').activo = false;
    const error = await casos.iniciarSesion('auditor', 'triage2026').catch((e) => e);
    expect(error).toBeInstanceOf(ErrorSesion);
    expect(error.message).toBe('Tu usuario no está activo, habla con el administrador');
  });

  it('el tutorial se marca como visto solo para quien lo vio', async () => {
    const { casos } = crear();
    const admin = await casos.iniciarSesion('admin', 'triage2026');
    expect(admin.tutorialVisto).toBe(false);
    expect((await casos.marcarTutorialVisto()).tutorialVisto).toBe(true);
    await casos.cerrarSesion();
    expect((await casos.iniciarSesion('admin', 'triage2026')).tutorialVisto).toBe(true);
    await casos.cerrarSesion();
    expect((await casos.iniciarSesion('supervisor', 'triage2026')).tutorialVisto).toBe(false);
  });
});

describe('Casos de uso vigilados por la sesión', () => {
  it('una sesión vencida en cualquier pantalla avisa al contexto y vuelve a lanzar el error', async () => {
    const { casos } = crear();
    const manejarError = vi.fn();
    const vigilados = envolverCasosUso(casos, manejarError);
    const error = await vigilados.listarReportes({}).catch((e) => e); // sin sesión
    expect(error).toBeInstanceOf(ErrorSesion);
    expect(error.motivo).toBe('vencida');
    expect(manejarError).toHaveBeenCalledWith(error);
  });

  it('las suscripciones siguen devolviendo su función para dejar de escuchar', () => {
    const vigilados = envolverCasosUso({ suscribirse: () => () => 'listo' }, vi.fn());
    expect(vigilados.suscribirse()()).toBe('listo');
  });
});
