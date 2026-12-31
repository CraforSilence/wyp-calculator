import { test, expect, type Page } from '@playwright/test';
import { DEFAULT_ARMOR_SETS } from '../src/data/default-armor';
import { encodeShareCode } from '../src/lib/share';
import { chooseInCombobox, sidePanel } from './helpers';

// Guardar simulaciones y compararlas, y los avisos de la Simulación cuando lo cargado no corresponde.

const weapon = (over = {}) => ({
  id: 'w', nombre: 'Lanza A', clase: 'Guerrero', subcategoria: 'Lanza', rareza: 'Épica', velocidad: 'media', bonusStat: 0, bonusAtributo: 0, critChanceExtra: 0,
  critDmgExtra: 0, attackSpeedPct: 0, atributoClasePct: 0, tiposDano: { punzante: [400, 420] }, bonusDano: {}, muescas: {}, notas: '', createdAt: '', ...over,
});
const caballero = (stats = {}) => ({
  clase: 'Guerrero', subclase: 'Caballero', raza: 'Nordo', reino: 'Alsius', nivel: 60, critBase: 5.6, critMult: 1.5,
  stats: { STR: 100, DXT: 20, INT: 25, CON: 60, CONC: 25, ...stats },
});

async function seed(page: Page, data: Record<string, unknown>) {
  await page.goto('/build');
  await page.evaluate((d) => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, JSON.stringify(v)); }, data);
  await page.reload();
  await page.getByRole('button', { name: /Simulación/ }).first().click();
}
const simulate = (page: Page) => page.getByRole('button', { name: /Simular 10 golpes/ }).click();
const rows = (page: Page) => page.getByTestId('sim-guardada');
/** Celdas de una fila de la tabla, por su título */
const cells = (page: Page, title: string) => page.locator('#sim-comparar tbody tr').filter({ has: page.getByRole('rowheader', { name: title, exact: true }) }).locator('td');

test('guardar una simulación, cambiar el arma y ver la diferencia', async ({ page }) => {
  await seed(page, { 'regnum-character': caballero(), 'regnum-build-weapon': weapon() });
  await chooseInCombobox(page.getByLabel('Set del enemigo'), 'Set de Magnanitas de Bárbaro');
  await simulate(page);
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText('Referencia');
  await expect(page.getByLabel('Nombre de la simulación')).toHaveValue('Lanza A contra Bárbaro');

  // Sin cambiar nada da lo mismo, aunque los 10 golpes sean otros
  await simulate(page);
  await expect(cells(page, 'Daño por golpe').nth(1)).toContainText('Igual');
  await expect(page.locator('#sim-comparar')).toContainText('nada: todas usan lo mismo');
  await expect(page.getByTestId('sim-veredicto')).toContainText('casi lo mismo');

  // Con un arma más fuerte sube, y dice qué cambió
  await page.evaluate((w) => localStorage.setItem('regnum-build-weapon', JSON.stringify(w)), weapon({ nombre: 'Lanza B', tiposDano: { punzante: [500, 520] } }));
  await page.reload();
  await expect(rows(page).nth(1)).toContainText('antes de tus cambios');
  await simulate(page);
  await expect(cells(page, 'Daño por golpe').nth(1)).toContainText(/\+\d+(\.\d)?%/);
  await expect(cells(page, 'Daño por golpe').nth(1)).toContainText('Mejor');
  await expect(page.getByTestId('sim-veredicto')).toContainText(/Conviene.*más daño que/);
  await expect(cells(page, 'Tu arma')).toHaveText(['Lanza A', 'Lanza B']);
  await expect(cells(page, 'Tu joyería')).toHaveCount(1); // igual en todas: una sola celda
  await expect(sidePanel(page)).toContainText('contra "Lanza A contra Bárbaro"');

  // Guardada, se puede usar de referencia, renombrar y borrar, y sobrevive a recargar
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await expect(page.getByRole('button', { name: 'Guardar para comparar' })).toHaveCount(0);
  await rows(page).nth(1).getByRole('button', { name: 'Usar como referencia' }).click();
  await expect(cells(page, 'Daño por golpe').first()).toContainText(/-\d+(\.\d)?%/);
  await rows(page).nth(1).getByLabel('Nombre de la simulación').fill('La buena');
  await page.reload();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(1).getByLabel('Nombre de la simulación')).toHaveValue('La buena');
  await rows(page).first().getByRole('button', { name: 'Eliminar' }).click();
  await expect(rows(page)).toHaveCount(1);
  // Deshacer la devuelve a su lugar, con su letra
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).first().getByLabel('Nombre de la simulación')).toHaveValue('Lanza A contra Bárbaro');
});

test('sin armadura enemiga, el daño por segundo comparado coincide con el DPS del arma', async ({ page }) => {
  await seed(page, { 'regnum-character': caballero(), 'regnum-build-weapon': weapon() });
  await simulate(page);
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  const { dps, dpsArma } = await page.evaluate(() => ({
    dps: JSON.parse(localStorage.getItem('regnum-sim-guardadas')!)[0].dps, dpsArma: JSON.parse(localStorage.getItem('regnum-sim-off-stats')!).dpsEfectivo,
  }));
  expect(Math.abs(dps / dpsArma - 1)).toBeLessThan(0.01);
});

test('los modificadores del enemigo se avisan y se limpian aunque no tenga piezas', async ({ page }) => {
  await seed(page, {
    'regnum-character': caballero(), 'regnum-build-weapon': weapon(),
    'regnum-sim-enemy-armor': { pieces: {}, bonusArmaduraPct: 0, generalResistance: { fisico: 50, magico: 0 }, typeResistance: {}, barrierPoints: {}, meleeDmgReductionPct: 0, rangedDmgReductionPct: 0 },
  });
  await expect(sidePanel(page)).toContainText('sin piezas, con modificadores');
  await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
  await expect(sidePanel(page)).toContainText('sin armadura');
});

test('avisa si la subclase no puede usar el arma y si falta su atributo principal', async ({ page }) => {
  await seed(page, { 'regnum-character': { ...caballero(), clase: 'Mago', subclase: 'Brujo' }, 'regnum-build-weapon': weapon() });
  await expect(page.getByText('Un Brujo no puede usar esta arma')).toBeVisible();
  await expect(page.getByText('Tu Inteligencia sigue en el valor inicial').first()).toBeVisible();
  await expect(sidePanel(page)).not.toContainText('Todo listo');
});

test('el set propio no se nombra si es de otra subclase', async ({ page }) => {
  await seed(page, {
    'regnum-character': caballero(), 'regnum-build-weapon': weapon(), 'regnum-sim-tab': 'defensiva', 'regnum-build-armor-preset': 'x',
    'regnum-armor-sets-custom': [{ id: 'x', nombre: 'Set ajeno', clase: 'Guerrero', subclase: 'Bárbaro', pieces: {}, isDefault: false, createdAt: '' }],
    'regnum-armor': { pieces: { casco: { slot: 'casco', pba: 240, bcmt: 9, protectionFactors: {}, bonusProteccionPct: {}, bonuses: [], upgrades: [] } }, bonusArmaduraPct: 0, generalResistance: { fisico: 0, magico: 0 }, typeResistance: {}, barrierPoints: {}, meleeDmgReductionPct: 0, rangedDmgReductionPct: 0, bonusConjunto: [] },
  });
  await expect(sidePanel(page)).toContainText('1 piezas de armadura');
  await expect(page.getByText('Set ajeno')).toHaveCount(0);
});

test('al importar un build, la armadura trae su set y sus bonus de conjunto, no los del anterior', async ({ page }) => {
  const set = (nombre: string) => DEFAULT_ARMOR_SETS.find((s) => s.nombre === nombre)!;
  const own = set('Set Champion de Caballero');
  const shared = set('Set de Magnanitas de Caballero');
  const armor = (s: typeof own) => ({
    pieces: s.pieces, bonusConjunto: s.bonusConjunto, bonusArmaduraPct: 0, generalResistance: { fisico: 0, magico: 0 }, typeResistance: {}, barrierPoints: {},
    meleeDmgReductionPct: 0, rangedDmgReductionPct: 0,
  });
  await seed(page, {
    'regnum-character': caballero(), 'regnum-build-weapon': weapon(), 'regnum-sim-tab': 'defensiva', 'regnum-build-armor-preset': own.id, 'regnum-armor': armor(own),
  });
  await expect(sidePanel(page)).toContainText(own.nombre);
  // Una pieza con otro PBA: ya no es ninguno de los sets conocidos, pero conserva sus bonus de conjunto
  const custom = armor(shared);
  custom.pieces = { ...custom.pieces, casco: { ...custom.pieces.casco!, pba: 200 } };
  for (const [data, nombre] of [[armor(shared), shared.nombre], [custom, '6 piezas de armadura']] as const) {
    await page.getByRole('button', { name: 'Importar build' }).click();
    await page.getByRole('dialog').locator('textarea').fill(encodeShareCode('build', { character: caballero(), weapon: weapon(), weaponMode: '2manos', armor: data, jewelry: {} }));
    await page.getByRole('dialog').getByRole('button', { name: 'Importar' }).click();
    await expect(sidePanel(page)).toContainText(nombre);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('regnum-armor')!).bonusConjunto)).toEqual(shared.bonusConjunto);
  }
});

test('volver a un build guardado carga todo lo de esa simulación, previa confirmación', async ({ page }) => {
  await seed(page, { 'regnum-character': caballero(), 'regnum-build-weapon': weapon() });
  await chooseInCombobox(page.getByLabel('Set del enemigo'), 'Set de Magnanitas de Bárbaro');
  await simulate(page);
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await page.evaluate((d) => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, JSON.stringify(v)); }, {
    'regnum-character': caballero({ STR: 140 }), 'regnum-build-weapon': weapon({ nombre: 'Lanza B' }),
    'regnum-jewelry': { anillo1: { slot: 'anillo1', bonuses: [{ type: 'STR', value: 10 }] }, anillo2: { slot: 'anillo2', bonuses: [] }, amuleto: { slot: 'amuleto', bonuses: [] } },
  });
  await page.reload();
  await page.getByRole('button', { name: 'Limpiar', exact: true }).first().click();
  await expect(sidePanel(page)).toContainText('sin armadura');

  await page.getByRole('button', { name: 'Volver a este build' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  await expect(sidePanel(page)).toContainText('Lanza B');
  await page.getByRole('button', { name: 'Volver a este build' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reemplazar y volver' }).click();
  await expect(sidePanel(page)).toContainText('Lanza A');
  await expect(sidePanel(page)).toContainText('Set de Magnanitas de Bárbaro');

  // La joya no existía al guardar: tiene que haberse ido. Todo da igual, también al recargar
  await page.reload();
  await simulate(page);
  await expect(cells(page, 'Daño por golpe').nth(1)).toContainText('Igual');
  await expect(page.locator('#sim-comparar')).toContainText('nada: todas usan lo mismo');
});

test('una simulación guardada antes de poder volver se sigue viendo, sin ese botón', async ({ page }) => {
  await seed(page, { 'regnum-character': caballero(), 'regnum-build-weapon': weapon() });
  await simulate(page);
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await page.evaluate(() => {
    const [{ datos, lugar, ...old }] = JSON.parse(localStorage.getItem('regnum-sim-guardadas')!);
    void datos; void lugar;
    localStorage.setItem('regnum-sim-guardadas', JSON.stringify([old]));
  });
  await page.reload();
  await expect(rows(page).first()).toContainText('A');
  await expect(page.getByRole('button', { name: 'Volver a este build' })).toHaveCount(0);
  await expect(cells(page, 'Daño por golpe').first()).toContainText(/\d/);
});

test('en el celular la tabla se desliza sola, sin ensanchar la página', async ({ page }) => {
  await seed(page, { 'regnum-character': { ...caballero(), critBase: 60 }, 'regnum-build-weapon': weapon() });
  await page.setViewportSize({ width: 390, height: 844 });
  for (let i = 0; i < 3; i++) {
    await simulate(page);
    await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  }
  await expect(rows(page)).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('la segunda con la misma arma y enemigo se nombra por lo que cambió', async ({ page }) => {
  await seed(page, { 'regnum-character': caballero(), 'regnum-build-weapon': weapon() });
  for (const set of ['Set de Magnanitas de Bárbaro', 'Set Champion de Bárbaro']) {
    await chooseInCombobox(page.getByLabel('Set del enemigo'), set);
    await simulate(page);
    await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  }
  await expect(rows(page).nth(1).getByLabel('Nombre de la simulación')).toHaveValue('Con Set Champion de Bárbaro');
  // Cambió el enemigo, no tu build: no se dice cuál "conviene"
  await expect(page.getByTestId('sim-veredicto')).toContainText('más daño que en');
  await expect(page.getByTestId('sim-veredicto')).not.toContainText('Conviene');
});

test('volver a una defensiva usa el arma y el set como estaban, aunque se hayan editado o borrado', async ({ page }) => {
  const piece = { slot: 'casco', pba: 240, bcmt: 9, protectionFactors: {}, bonusProteccionPct: {}, bonuses: [], upgrades: [] };
  const bonusConjunto = [{ type: 'resistirFisico', value: 10 }];
  await seed(page, {
    'regnum-character': caballero(), 'regnum-sim-tab': 'defensiva', 'regnum-weapons-custom': [weapon({ id: 'mia', nombre: 'Mi lanza' })],
    'regnum-sim-enemy-weapon': 'mia', 'regnum-build-armor-preset': 'x',
    'regnum-armor-sets-custom': [{ id: 'x', nombre: 'Mi set', clase: 'Guerrero', subclase: 'Caballero', pieces: { casco: piece }, bonusConjunto, isDefault: false, createdAt: '' }],
    'regnum-armor': { pieces: { casco: piece }, bonusArmaduraPct: 0, generalResistance: { fisico: 0, magico: 0 }, typeResistance: {}, barrierPoints: {}, meleeDmgReductionPct: 0, rangedDmgReductionPct: 0, bonusConjunto },
  });
  const sim = () => page.getByRole('button', { name: /Simular 10 golpes/ }).click();
  await sim();
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await page.evaluate(() => {
    const [w] = JSON.parse(localStorage.getItem('regnum-weapons-custom')!);
    localStorage.setItem('regnum-weapons-custom', JSON.stringify([{ ...w, tiposDano: { punzante: [900, 900] } }]));
    localStorage.setItem('regnum-armor-sets-custom', '[]');
  });
  await page.reload();
  await page.getByRole('button', { name: 'Volver a este build' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reemplazar y volver' }).click();
  await expect(sidePanel(page)).toContainText('Mi lanza');
  await sim();
  await expect(cells(page, 'Daño por golpe').nth(1)).toContainText('Igual');
  await expect(page.locator('#sim-comparar')).toContainText('nada: todas usan lo mismo');
});

test('con daño 0 no se dice "casi lo mismo" y el mejor es el que corresponde', async ({ page }) => {
  await seed(page, { 'regnum-character': caballero(), 'regnum-build-weapon': weapon() });
  await simulate(page);
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await page.evaluate(() => {
    const [a] = JSON.parse(localStorage.getItem('regnum-sim-guardadas')!);
    const zero = { ...a, id: 'cero', nombre: 'Nada', lugar: 1, promedio: 0, dps: 0, normal: 0, critico: 0 };
    const all = [a, zero];
    localStorage.setItem('regnum-sim-guardadas', JSON.stringify([...all, ...all.map((s) => ({ ...s, id: 'd' + s.id, lado: 'defensiva' }))]));
    localStorage.setItem('regnum-sim-referencia', JSON.stringify({ ofensiva: 'cero' }));
  });
  await page.reload();
  await expect(page.getByTestId('sim-veredicto')).toContainText('más daño que');
  await expect(cells(page, 'Daño por golpe').first()).toContainText('Mejor');
  await page.evaluate(() => {
    localStorage.setItem('regnum-sim-tab', '"defensiva"');
    localStorage.setItem('regnum-armor', JSON.stringify({ pieces: { casco: { slot: 'casco', pba: 240, bcmt: 9, protectionFactors: {}, bonusProteccionPct: {}, bonuses: [], upgrades: [] } }, bonusArmaduraPct: 0, generalResistance: { fisico: 0, magico: 0 }, typeResistance: {}, barrierPoints: {}, meleeDmgReductionPct: 0, rangedDmgReductionPct: 0 }));
  });
  await page.reload();
  await expect(cells(page, 'Daño por golpe').nth(1)).toContainText('Mejor');
});
