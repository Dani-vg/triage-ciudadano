import { describe, expect, it } from 'vitest';
import { CONTRATOS, verificarRepositorios } from '../../../repositorios/index.js';
import { ErrorConexion, ErrorNegocio, ErrorPermiso, ErrorSesion, ErrorValidacion } from '../../../errores/index.js';
import { ESTADOS, CATEGORIAS, PRIORIDADES, CANALES } from '../../../entidades/constantes.js';
import { crearRepositoriosSimulados } from '../index.js';

const ahora = () => new Date('2026-12-12T18:00:00Z');
const crear = () =>
  crearRepositoriosSimulados({ ahora, latencia: 0, navegador: false, esperaClasificacion: 0, intervaloLlegadas: 0 });
const entrar = async (r, usuario) => r.sesion.iniciar(usuario, 'triage2026');
const nuevo = {
  canal: 'manual',
  coloniaId: 'col-centro',
  viaId: 'via-av-hidalgo',
  descripcion: 'Hay una fuga de agua enorme en la avenida',
};

describe('Datos simulados', () => {
  it('cada contrato tiene su implementación simulada', () => {
    const { repositorios } = crear();
    expect(() => verificarRepositorios(repositorios)).not.toThrow();
    for (const [nombre, metodos] of Object.entries(CONTRATOS)) {
      for (const metodo of metodos) expect(typeof repositorios[nombre][metodo]).toBe('function');
    }
  });

  it('20 reportes de ejemplo que cubren estados, categorías, prioridades y canales', () => {
    const { pruebas } = crear();
    const reportes = pruebas.db.reportes;
    expect(reportes).toHaveLength(20);
    expect(reportes[0].folio).toBe('REP-2026-0001');
    expect(reportes[0].categoria).toBe('fugaAgua');
    expect(new Set(reportes.map((r) => r.estado))).toEqual(new Set(ESTADOS));
    expect(new Set(reportes.map((r) => r.categoria).filter(Boolean))).toEqual(new Set(CATEGORIAS));
    expect(new Set(reportes.map((r) => r.prioridad).filter(Boolean))).toEqual(new Set(PRIORIDADES));
    expect(new Set(reportes.map((r) => r.canal))).toEqual(new Set(CANALES));
    expect(reportes.some((r) => r.requiereRevisionHumana)).toBe(true);
    expect(pruebas.db.eventos.some((e) => e.tipo === 'correccion' && e.autor.tipo === 'persona')).toBe(true);
    expect(reportes.every((r) => typeof r.id === 'string')).toBe(true);
  });

  it('todo reporte de ejemplo de prioridad alta que fue turnado lo validó una persona', () => {
    const { pruebas } = crear();
    const altasTurnadas = pruebas.db.reportes.filter(
      (r) => r.prioridad === 'alta' && ['turnado', 'enAtencion', 'atendido', 'cerrado'].includes(r.estado),
    );
    expect(altasTurnadas.length).toBeGreaterThan(0);
    for (const r of altasTurnadas) {
      const validacion = pruebas.db.eventos.find((e) => e.reporteId === r.id && e.tipo === 'validacion');
      expect(validacion?.autor.tipo).toBe('persona');
    }
  });

  it('sesión: credenciales, inactivo, restaurar y cerrar (nunca devuelve la contraseña)', async () => {
    const { repositorios: r } = crear();
    await expect(r.sesion.iniciar('admin', 'otra')).rejects.toMatchObject({ motivo: 'credenciales' });
    await expect(r.sesion.iniciar('nadie', 'triage2026')).rejects.toMatchObject({ motivo: 'credenciales' });
    const usuario = await entrar(r, ' ADMIN ');
    expect(usuario.rol).toBe('administrador');
    expect(JSON.stringify(usuario)).not.toContain('triage2026');
    expect((await r.sesion.restaurar()).id).toBe(usuario.id);
    await r.usuarios.desactivar('usr-capturista');
    await expect(r.sesion.iniciar('capturista', 'triage2026')).rejects.toMatchObject({ motivo: 'inactivo' });
    await r.sesion.cerrar();
    expect(await r.sesion.restaurar()).toBeNull();
    await expect(r.reportes.listar()).rejects.toBeInstanceOf(ErrorSesion);
  });

  it('crear un reporte: la IA lo clasifica y, si es prioridad alta, espera validación', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'capturista');
    const { reporte } = await r.reportes.crear(nuevo);
    expect(reporte.folio).toBe('REP-2026-0021');
    const guardado = await r.reportes.obtener(reporte.id);
    expect(guardado.estado).toBe('pendienteValidacion');
    expect(guardado.prioridad).toBe('alta');
    expect(guardado.explicacionPrioridad).toContain('Fuga de agua');
    // Ni el capturista puede turnarlo ni la Bandeja puede saltarse la validación.
    await expect(r.reportes.turnar(reporte.id)).rejects.toBeInstanceOf(ErrorNegocio);
    await expect(r.reportes.cambiarEstado(reporte.id, 'turnado')).rejects.toBeInstanceOf(ErrorNegocio);
    await expect(r.reportes.validar(reporte.id)).rejects.toBeInstanceOf(ErrorNegocio);
    await r.sesion.cerrar();
    await entrar(r, 'supervisor');
    const turnado = await r.reportes.validar(reporte.id);
    expect(turnado.estado).toBe('turnado');
    const historial = await r.reportes.historial(reporte.id);
    expect(historial.map((e) => e.tipo)).toEqual(['clasificacion', 'cambioEstado', 'validacion']);
    expect(historial[2].autor).toMatchObject({ tipo: 'persona', nombre: 'Jorge Ramírez' });
  });

  it('el repositorio vuelve a validar aunque la pantalla no lo haga', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'capturista');
    const error = await r.reportes.crear({ ...nuevo, viaId: 'via-calle-jazmin', contactoTelefono: '123' }).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorValidacion);
    expect(error.porCampo).toEqual({
      viaId: 'Esa calle no está en la colonia elegida',
      contactoTelefono: 'El teléfono debe tener 10 números',
    });
  });

  it('sin conexión: el reporte queda pendiente y se envía solo al volver, sin duplicados', async () => {
    const { repositorios: r, pruebas } = crear();
    await entrar(r, 'capturista');
    pruebas.simularConexion(false);
    const resultado = await r.reportes.crear(nuevo);
    expect(resultado).toMatchObject({ pendiente: true });
    expect(resultado.idLocal).toMatch(/^local-/);
    expect(await r.pendientes.contar()).toBe(1);
    await expect(r.reportes.listar()).rejects.toBeInstanceOf(ErrorConexion);
    await expect(r.pendientes.sincronizar()).rejects.toBeInstanceOf(ErrorConexion);

    pruebas.simularConexion(true); // dispara el envío automático
    const segundo = await r.pendientes.sincronizar(); // un segundo envío no duplica
    expect(segundo.restantes).toBe(0);
    expect(await r.pendientes.contar()).toBe(0);
    expect(pruebas.db.reportes.filter((x) => x.descripcion === nuevo.descripcion)).toHaveLength(1);
  });

  it('permisos como en el servidor', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'auditor');
    await expect(r.reportes.crear(nuevo)).rejects.toBeInstanceOf(ErrorPermiso);
    await expect(r.usuarios.listar()).rejects.toBeInstanceOf(ErrorPermiso);
    await expect(r.indicadores.equidad('30d')).resolves.toHaveLength(8);
    await r.sesion.cerrar();

    await entrar(r, 'responsable');
    const { elementos } = await r.reportes.listar({ porPagina: 50 });
    expect(elementos.length).toBeGreaterThan(0);
    expect(elementos.every((x) => x.areaId === 'area-agua')).toBe(true);
    const notificaciones = await r.notificaciones.listar();
    expect(notificaciones.every((n) => n.areaDestino === 'area-agua')).toBe(true);
    await expect(r.indicadores.resumen('hoy')).rejects.toBeInstanceOf(ErrorPermiso);
  });

  it('el responsable atiende su reporte y el supervisor lo cierra', async () => {
    const { repositorios: r, pruebas } = crear();
    const turnado = pruebas.db.reportes.find((x) => x.estado === 'turnado' && x.areaId === 'area-agua');
    await entrar(r, 'responsable');
    await r.reportes.cambiarEstado(turnado.id, 'enAtencion');
    await r.reportes.cambiarEstado(turnado.id, 'atendido', 'Se cambió el tubo');
    await expect(r.reportes.cambiarEstado(turnado.id, 'cerrado')).rejects.toThrow(
      'Solo el supervisor o el administrador pueden cerrar un reporte',
    );
    await r.sesion.cerrar();
    await entrar(r, 'supervisor');
    expect((await r.reportes.cambiarEstado(turnado.id, 'cerrado')).estado).toBe('cerrado');
    await expect(r.reportes.corregir(turnado.id, { prioridad: 'baja' }, 'Ya no aplica')).rejects.toBeInstanceOf(
      ErrorPermiso,
    );
  });

  it('corregir a prioridad alta un reporte sin turnar lo manda a validación', async () => {
    const { repositorios: r, pruebas } = crear();
    const dudoso = pruebas.db.reportes.find((x) => x.estado === 'clasificado' && x.categoria === 'alumbrado');
    await entrar(r, 'capturista');
    const corregido = await r.reportes.corregir(dudoso.id, { prioridad: 'alta' }, 'Es una avenida muy transitada');
    expect(corregido.estado).toBe('pendienteValidacion');
  });

  it('indicadores con la forma del contrato', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'supervisor');
    expect(Object.keys(await r.indicadores.resumen('hoy')).sort()).toEqual(
      ['atendidosSemana', 'enAtencion', 'porValidar', 'reportesHoy'].sort(),
    );
    expect(await r.indicadores.tiempoTurnado('30d')).toMatchObject({ metaHoras: 4 });
    expect(await r.indicadores.automatizacion('30d')).toMatchObject({ meta: 90 });
    expect(await r.indicadores.tendencia('7d')).toHaveLength(7);
    expect(await r.indicadores.porPrioridad('30d')).toHaveLength(3);
    expect((await r.indicadores.porCategoria('30d')).map((c) => c.categoria)).toEqual(CATEGORIAS);
    await expect(r.indicadores.resumen('anio')).rejects.toBeInstanceOf(ErrorValidacion);
  });

  it('equidad: marca la colonia con pocos reportes y no pondera por volumen', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'supervisor');
    const equidad = await r.indicadores.equidad('30d');
    const lomas = equidad.find((c) => c.coloniaId === 'col-lomas-del-rio');
    expect(lomas.recibidos).toBe(1);
    expect(lomas.pocosReportes).toBe(true);
    expect(equidad.filter((c) => c.pocosReportes).map((c) => c.coloniaId)).toEqual(['col-lomas-del-rio']);
    for (const c of equidad) {
      expect(Object.keys(c).sort()).toEqual(
        ['atendidos', 'categoriasFrecuentes', 'coloniaId', 'nombre', 'pocosReportes', 'porcentajeAtendido', 'recibidos', 'tiempoPromedioHoras'].sort(),
      );
    }
  });

  it('reglas: probar, crear versión y activarla', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'admin');
    expect(await r.reglas.probar('alumbrado', 'primaria')).toMatchObject({ prioridad: 'alta', version: 1 });
    expect(await r.reglas.probar('alumbrado', null)).toMatchObject({ requiereRevisionHumana: true });
    const vigente = await r.reglas.vigente();
    const filas = vigente.filas.map((f) => (f.categoria === 'bache' ? { ...f, prioridad: 'alta' } : f));
    const v2 = await r.reglas.crearVersion(filas, 'Baches siempre urgentes');
    expect(v2).toMatchObject({ version: 2, vigente: false });
    await r.reglas.activar(2);
    expect((await r.reglas.vigente()).version).toBe(2);
    expect(await r.reglas.probar('bache', 'secundaria')).toMatchObject({ prioridad: 'alta', version: 2 });
  });

  it('tiempo real: avisa reportes nuevos y cambios solo a quien puede verlos', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'capturista');
    const recibidos = [];
    const cancelar = r.eventos.suscribirse((evento) => recibidos.push(evento.tipo));
    await r.reportes.crear(nuevo);
    cancelar();
    expect(recibidos).toEqual(expect.arrayContaining(['reporteNuevo', 'reporteCambio', 'validacionNueva']));
    const conexion = [];
    const dejar = r.eventos.estadoConexion((enLinea) => conexion.push(enLinea));
    dejar();
    expect(conexion).toEqual([true]);
  });

  it('usuarios: crear valida y no permite repetidos', async () => {
    const { repositorios: r } = crear();
    await entrar(r, 'admin');
    const creado = await r.usuarios.crear({ nombre: 'Pedro Gómez', usuario: 'pgomez', contrasena: 'clave2026', rol: 'capturista' });
    expect(creado).not.toHaveProperty('contrasena');
    await expect(
      r.usuarios.crear({ nombre: 'Otro Pedro', usuario: 'PGomez', contrasena: 'clave2026', rol: 'capturista' }),
    ).rejects.toMatchObject({ porCampo: { usuario: 'Ese usuario ya existe' } });
    await r.sesion.cerrar();
    expect((await r.sesion.iniciar('pgomez', 'clave2026')).nombre).toBe('Pedro Gómez');
  });
});
