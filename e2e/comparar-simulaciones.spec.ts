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
  await expect(rows(page).nth(1)).toContainText('Igual');
  await expect(rows(page).nth(1)).toContainText('Todo igual que la referencia.');

  // Con un arma más fuerte sube, y dice qué cambió
  await page.evaluate((w) => localStorage.setItem('regnum-build-weapon', JSON.stringify(w)), weapon({ nombre: 'Lanza B', tiposDano: { punzante: [500, 520] } }));
  await page.reload();
  await expect(rows(page).nth(1)).toContainText('antes de tus cambios');
  await simulate(page);
  await expect(rows(page).nth(1)).toContainText(/\+\d+(\.\d)?%/);
  await expect(rows(page).nth(1)).toContainText('Cambió: Tu arma');
  await expect(rows(page).nth(1)).not.toContainText('Tu joyería,');
  await expect(sidePanel(page)).toContainText('contra "Lanza A contra Bárbaro"');

  // Guardada, se puede usar de referencia, renombrar y borrar, y sobrevive a recargar
  await page.getByRole('button', { name: 'Guardar para comparar' }).click();
  await expect(page.getByRole('button', { name: 'Guardar para comparar' })).toHaveCount(0);
  await rows(page).nth(1).getByRole('button', { name: 'Usar como referencia' }).click();
  await expect(rows(page).first()).toContainText(/-\d+(\.\d)?%/);
  await rows(page).nth(1).getByLabel('Nombre de la simulación').fill('La buena');
  await page.reload();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(1).getByLabel('Nombre de la simulación')).toHaveValue('La buena');
  await rows(page).first().getByRole('button', { name: 'Eliminar' }).click();
  await expect(rows(page)).toHaveCount(1);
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
