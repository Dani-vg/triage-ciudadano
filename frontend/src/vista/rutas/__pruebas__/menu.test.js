import { describe, expect, it } from 'vitest';
import { PANTALLAS } from '../../../controlador/contexto/sesion/permisos.js';
import { GRUPOS_MENU, ICONOS, menuPara, migasPara, PANTALLAS_PIE } from '../menu.js';

const ids = (menu) => [...menu.grupos.flatMap((g) => g.elementos.map((e) => e.id)), ...menu.pie.map((e) => e.id)];

describe('menú por rol', () => {
  it('cada pantalla de la tabla de permisos está en el menú exactamente una vez y tiene ícono', () => {
    const enMenu = [...GRUPOS_MENU.flatMap((g) => g.pantallas), ...PANTALLAS_PIE];
    expect([...enMenu].sort()).toEqual(Object.keys(PANTALLAS).sort());
    for (const id of enMenu) expect(ICONOS[id]).toBeTruthy();
  });
  it('el responsable de área solo ve Bandeja y Configuración, sin grupos vacíos', () => {
    const menu = menuPara({ rol: 'responsableArea', areaId: 'a' }, '/bandeja');
    expect(ids(menu)).toEqual(['bandeja', 'configuracion']);
    expect(menu.grupos.map((g) => g.titulo)).toEqual(['Trabajo diario']);
  });
  it('el administrador ve todo, en tres grupos', () => {
    const menu = menuPara({ rol: 'administrador' }, '/');
    expect(ids(menu)).toHaveLength(11);
    expect(menu.grupos.map((g) => g.titulo)).toEqual(['Trabajo diario', 'Análisis', 'Administración']);
  });
  it('el auditor no ve opciones de trabajo que no le tocan', () => {
    expect(ids(menuPara({ rol: 'auditor' }, '/'))).toEqual(['inicio', 'reportes', 'mapa', 'reglas', 'bitacora', 'configuracion']);
  });
  it('marca activa solo la pantalla más específica', () => {
    const menu = menuPara({ rol: 'capturista' }, '/reportes/nuevo');
    const activos = menu.grupos.flatMap((g) => g.elementos).filter((e) => e.activo).map((e) => e.id);
    expect(activos).toEqual(['nuevoReporte']);
  });
});

describe('migas de pan', () => {
  it('reporte abierto: Reportes › folio', () => {
    expect(migasPara({ rol: 'supervisor' }, '/reportes', 'REP-2026-0001')).toEqual([
      { etiqueta: 'Reportes', href: '/reportes' },
      { etiqueta: 'REP-2026-0001' },
    ]);
  });
  it('nuevo reporte cuelga de Reportes', () => {
    expect(migasPara({ rol: 'capturista' }, '/reportes/nuevo').map((m) => m.etiqueta)).toEqual(['Reportes', 'Nuevo reporte']);
  });
  it('ruta desconocida', () => {
    expect(migasPara({ rol: 'capturista' }, '/no-existe')).toEqual([{ etiqueta: 'Página no encontrada' }]);
  });
});

describe('abrir un reporte', () => {
  it('quien ve Reportes lo abre ahí; el responsable, en su Bandeja', async () => {
    const { rutaDeReporte } = await import('../menu.js');
    expect(rutaDeReporte({ rol: 'auditor' }, 'r1')).toBe('/reportes?reporte=r1');
    expect(rutaDeReporte({ rol: 'responsableArea' }, 'r1')).toBe('/bandeja?reporte=r1');
  });
});
