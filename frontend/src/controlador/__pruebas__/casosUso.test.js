import { describe, expect, it } from 'vitest';
import { ErrorValidacion } from '../../modelo/errores/index.js';
import { crearRepositorios } from '../contenedor.js';
import { casosUso, configurarAplicacion, crearCasosUso } from '../index.js';

const opcionesSimulados = {
  ahora: () => new Date('2026-12-12T18:00:00Z'),
  latencia: 0,
  navegador: false,
  esperaClasificacion: 0,
  intervaloLlegadas: 0,
};

describe('Casos de uso', () => {
  it('no se pueden armar con repositorios incompletos', () => {
    expect(() => crearCasosUso({ sesion: {} })).toThrow('Faltan');
  });

  it('el contenedor entrega simulados y rechaza la API mientras no exista', () => {
    expect(() => crearRepositorios({ fuente: 'simulados', opcionesSimulados })).not.toThrow();
    expect(() => crearRepositorios({ fuente: 'api' })).toThrow('todavía no existen los repositorios HTTP');
    expect(() => crearRepositorios({ fuente: 'otra' })).toThrow('VITE_FUENTE_DATOS');
  });

  it('validan en la pantalla antes de llamar al repositorio', async () => {
    const casos = crearCasosUso(crearRepositorios({ opcionesSimulados }));
    const error = await casos.iniciarSesion('', '').catch((e) => e);
    expect(error).toBeInstanceOf(ErrorValidacion);
    expect(error.porCampo).toEqual({ usuario: 'Escribe tu usuario', contrasena: 'Escribe tu contraseña' });
    await casos.iniciarSesion('capturista', 'triage2026');
    await expect(casos.crearReporte({ canal: 'manual' })).rejects.toBeInstanceOf(ErrorValidacion);
    await expect(casos.corregirReporte('x', { prioridad: 'baja' }, '')).rejects.toMatchObject({
      porCampo: { motivo: 'Escribe el motivo del cambio' },
    });
  });

  it('flujo completo desde las pantallas: capturar, buscar y ver indicadores', async () => {
    configurarAplicacion(crearRepositorios({ opcionesSimulados }));
    const casos = casosUso();
    await casos.iniciarSesion('admin', 'triage2026');
    const { reporte } = await casos.crearReporte({
      canal: 'whatsapp',
      fechaReporte: '2026-12-12T11:00',
      coloniaId: 'col-insurgentes',
      descripcion: 'Hay un bache muy grande en la esquina',
      contactoTelefono: '(418) 555-1234',
    });
    expect(reporte.contacto.telefono).toBe('4185551234');
    const busqueda = await casos.buscarGlobal('insurgentes');
    expect(busqueda.colonias.map((c) => c.nombre)).toEqual(['Insurgentes']);
    expect(busqueda.reportes.length).toBeGreaterThan(0);
    expect((await casos.buscarGlobal('REP-2026-0001')).reportes[0].folio).toBe('REP-2026-0001');
    expect((await casos.verResumen('hoy')).reportesHoy).toBeGreaterThan(0);
  });
});
