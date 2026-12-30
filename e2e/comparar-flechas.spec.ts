import { test, expect, type Page } from '@playwright/test';

// Las flechas del Build en las comparativas: solo las suman los arcos.

const base = {
  clase: 'Arquero', rareza: 'Épica', velocidad: 'media', bonusStat: 0, bonusAtributo: 0, critChanceExtra: 0,
  critDmgExtra: 0, attackSpeedPct: 0, atributoClasePct: 0, bonusDano: {}, muescas: {}, notas: '', createdAt: '',
};
const ARROWS = { nombre: 'Flechas de prueba', tiposDano: { fuego: [20, 20] }, bonusStat: 0, critChanceExtra: 0, critDmgExtra: 0, bonusDano: {} };

async function seed(page: Page, arrows: boolean) {
  await page.addInitScript(({ weapons, arrows }) => {
    if (localStorage.getItem('e2e-seeded')) return;
    localStorage.setItem('e2e-seeded', '1');
    localStorage.setItem('regnum-weapons-custom', JSON.stringify(weapons));
    localStorage.setItem('regnum-compare-selected', JSON.stringify(weapons.map((w) => w.id)));
    localStorage.setItem('regnum-compare-armor-attacker', JSON.stringify('arco'));
    if (arrows) localStorage.setItem('regnum-build-arrows', JSON.stringify(arrows));
  }, {
    weapons: [
      { ...base, id: 'arco', nombre: 'Arco de prueba', subcategoria: 'Arco Largo', tiposDano: { punzante: [100, 100] } },
      { ...base, id: 'lanza', nombre: 'Lanza de prueba', clase: 'Guerrero', subcategoria: 'Lanza', tiposDano: { punzante: [100, 100] } },
    ],
    arrows: arrows ? ARROWS : null,
  });
}

const card = (page: Page, name: string) => page.getByRole('heading', { name, exact: true }).locator('xpath=ancestor::div[contains(@class,"flex-col")][1]');

test('comparar armas: las flechas suman solo a los arcos y arrancan apagadas', async ({ page }) => {
  await seed(page, true);
  await page.goto('/comparar');
  const bow = card(page, 'Arco de prueba');
  const spear = card(page, 'Lanza de prueba');
  await expect(bow).toBeVisible();
  await expect(bow.getByTitle('Fuego')).toHaveCount(0);
  const spearBefore = await spear.innerText();
  await page.getByRole('button', { name: 'Con mis flechas' }).click();
  await expect(bow.getByTitle('Fuego')).toBeVisible();
  await expect(page.getByText('Los arcos suman tus flechas del Build (Flechas de prueba).')).toBeVisible();
  await expect(spear.getByTitle('Fuego')).toHaveCount(0);
  // El puesto y el % contra la mejor pueden cambiar; el daño de la lanza no
  const damage = (s: string) => s.slice(s.toLowerCase().indexOf('daño'));
  expect(damage(await spear.innerText())).toBe(damage(spearBefore));
  await page.reload();
  await expect(bow.getByTitle('Fuego')).toBeVisible();
  await page.getByRole('button', { name: 'Sin flechas' }).click();
  await expect(bow.getByTitle('Fuego')).toHaveCount(0);
});

test('comparar armas: sin flechas cargadas avisa dónde cargarlas', async ({ page }) => {
  await seed(page, false);
  await page.goto('/comparar');
  await expect(page.getByRole('button', { name: 'Con mis flechas' })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'Cargalas en el Build con un Arquero' })).toHaveAttribute('href', '/build');
});

test('comparar armaduras: el arco de la lista pega con las flechas del Build', async ({ page, browser }) => {
  const promedio = async (p: Page) => Number((await p.getByText(/golpes de Arco de prueba/).innerText()).match(/promedio ([\d.]+)/)![1]);
  await seed(page, true);
  await page.goto('/comparar-armaduras');
  await expect(page.getByText('Incluye tus flechas del Build (Flechas de prueba).')).toBeVisible();
  const con = await promedio(page);

  const ctx = await browser.newContext({ locale: 'es-AR' });
  const other = await ctx.newPage();
  await seed(other, false);
  await other.goto(new URL('/comparar-armaduras', page.url()).href);
  await expect(other.getByText('Este arco pega sin flechas.')).toBeVisible();
  expect(con).toBeGreaterThan(await promedio(other));
  await ctx.close();

  // Con un arma que no es arco no se mencionan
  await page.getByLabel('Golpear con').selectOption({ label: 'Lanza de prueba' });
  await expect(page.getByText(/golpes de Lanza de prueba/)).toBeVisible();
  await expect(page.getByText(/flechas/i)).toHaveCount(0);
});
