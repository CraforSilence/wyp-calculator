import { test, expect } from '@playwright/test';

// Elegir una subclase es un solo paso (sin pasar por la clase) en Personaje, Simulación y Entrenador.
const SUBS = ['Caballero', 'Bárbaro', 'Cazador', 'Tirador', 'Conjurador', 'Brujo'];
const stored = (page: import('@playwright/test').Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

test('Personaje: la subclase define la clase, y entre subclases hermanas no cambian los atributos', async ({ page }) => {
  await page.goto('/build');
  const cards = page.getByRole('group', { name: 'Subclase' }).getByRole('button');
  await expect(cards).toHaveCount(6);
  await cards.filter({ hasText: 'Conjurador' }).click();
  await expect(cards.filter({ hasText: 'Conjurador' })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => stored(page, 'regnum-character')).toMatchObject({ clase: 'Mago', subclase: 'Conjurador' });
  const before = await stored(page, 'regnum-character');
  await cards.filter({ hasText: 'Brujo' }).click();
  await expect.poll(() => stored(page, 'regnum-character')).toEqual({ ...before, subclase: 'Brujo' });
});

test('Simulación: el enemigo se elige directo por subclase en las dos pestañas', async ({ page }) => {
  await page.addInitScript(() => {
    // La simulación pide arma y armadura cargadas
    localStorage.setItem('regnum-build-weapon', JSON.stringify({
      id: 'w', nombre: 'Lanza', clase: 'Guerrero', subcategoria: 'Lanza', rareza: 'Épica', velocidad: 'media', bonusStat: 0, bonusAtributo: 0, critChanceExtra: 0,
      critDmgExtra: 0, attackSpeedPct: 0, atributoClasePct: 0, tiposDano: { punzante: [100, 100] }, bonusDano: {}, muescas: {}, notas: '', createdAt: '',
    }));
    localStorage.setItem('regnum-armor', JSON.stringify({
      pieces: { pechera: { slot: 'pechera', pba: 240, bcmt: 9, protectionFactors: {}, bonusProteccionPct: {}, bonuses: [], upgrades: [] } },
      bonusArmaduraPct: 0, generalResistance: { fisico: 0, magico: 0 }, typeResistance: {}, barrierPoints: {}, meleeDmgReductionPct: 0, rangedDmgReductionPct: 0, bonusConjunto: [],
    }));
    // Lo que dejaba guardado la versión anterior
    localStorage.setItem('regnum-sim-enemy-clase', '"Arquero"');
    localStorage.setItem('regnum-sim-enemy-subclase', '"Tirador"');
  });
  await page.goto('/build');
  await page.getByRole('button', { name: /Simulación/ }).first().click();
  const filter = page.getByRole('group', { name: 'Subclase' });
  await expect(filter.getByRole('button')).toHaveText(SUBS);
  await expect(filter.getByRole('button', { name: 'Tirador' })).toHaveAttribute('aria-pressed', 'true');
  const presets = page.getByLabel('Set del enemigo');
  // Los sets de toda la clase se ofrecen en las dos subclases
  for (const sub of ['Caballero', 'Bárbaro']) {
    await filter.getByRole('button', { name: sub }).click();
    await presets.click();
    await expect(page.getByRole('option', { name: 'Set Dragon de Guerrero' })).toHaveCount(1);
    await expect(page.getByRole('option', { name: 'Set Dragon de Arquero' })).toHaveCount(0);
    await presets.press('Escape');
  }
  await page.getByRole('button', { name: /Cuánto daño te hacen/ }).first().click();
  await expect(filter.getByRole('button')).toHaveText(SUBS);
  await filter.getByRole('button', { name: 'Brujo' }).click();
  await expect(page.getByLabel('Inteligencia del enemigo')).toBeVisible();
  // El enemigo solo puede usar armas de su subclase
  await page.getByLabel('Arma del enemigo').click();
  await expect(page.getByRole('option', { name: 'Martillo ancestral de Magnanita (Nv 55)' })).toHaveCount(0);
});

test('Entrenador: botones de subclase', async ({ page }) => {
  await page.goto('/entrenador');
  const filter = page.getByRole('group', { name: 'Subclase' });
  await expect(filter.getByRole('button')).toHaveText(SUBS);
  await filter.getByRole('button', { name: 'Brujo' }).click();
  await expect(filter.getByRole('button', { name: 'Brujo' })).toHaveAttribute('aria-pressed', 'true');
});
