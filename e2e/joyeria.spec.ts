import { test, expect } from '@playwright/test';

test.describe('Joyería', () => {
  test('abre en tarjetas, separada en amuletos y anillos, y recuerda la vista de lista', async ({ page }) => {
    await page.goto('/joyeria');
    await expect(page.getByRole('button', { name: 'Tarjetas' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: /^Amuletos/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Anillos/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Anillo del Experto' })).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);

    await page.getByRole('button', { name: 'Lista' }).click();
    await expect(page.getByRole('table')).toHaveCount(2);
    await page.reload();
    await expect(page.getByRole('table')).toHaveCount(2);
  });

  test('una tarjeta se puede compartir y duplicar', async ({ page }) => {
    await page.goto('/joyeria');
    await page.getByRole('button', { name: 'Compartir' }).first().click();
    await expect(page.locator('input[readonly]').last()).toHaveValue(/^WYP-/);
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Duplicar' }).first().click();
    await expect(page.getByRole('heading', { name: 'Mis joyas' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /\(copia\)$/ })).toBeVisible();
  });

  test('las joyas de jefes, eventos y mercader están precargadas, con su miniatura', async ({ page }) => {
    await page.goto('/joyeria');
    for (const name of ['Amuleto de hijo del sol', 'Anillo del nómade', 'Amuleto Radiante de Vare Eidahan', 'Anillo de la Profundidad del Mar', 'Anillo de coraje de Rey Momo', 'Anillo Supremus', 'Amuleto Cerúleo']) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
    await expect(page.getByText('43 base')).toBeVisible();
    const srcs = await page.locator('main img[src^="/joyeria/"]').evaluateAll((l) => l.map((i) => i.getAttribute('src')!));
    expect(srcs).toHaveLength(43);
    for (const s of srcs) expect((await page.request.get(s)).status(), s).toBe(200);
  });

  test('las joyas base se filtran por categoría, en tarjetas y en lista', async ({ page }) => {
    await page.goto('/joyeria');
    const filtro = page.getByRole('group', { name: 'Categoría' });
    for (const [name, n] of [['Warmaster', 18], ['Épicos', 9], ['Halloween', 2], ['Fuerte', 9], ['Momo', 2], ['Aquantis', 1], ['Supremus', 2]] as const) {
      await filtro.getByRole('button', { name }).click();
      await expect(page.locator('main h4')).toHaveCount(n);
      await expect(page.locator('main h4 + span')).toHaveText(Array(n).fill(name));
    }
    await filtro.getByRole('button', { name: 'Aquantis' }).click();
    await page.getByRole('button', { name: 'Lista' }).click();
    await expect(page.getByRole('cell', { name: 'Aquantis', exact: true })).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(1);

    // Al ocultar la única de la categoría vuelven a verse todas
    await page.getByTitle('Ocultar').click();
    await expect(filtro.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
    await expect(filtro.getByRole('button', { name: 'Aquantis' })).toHaveCount(0);
    await expect(page.locator('tbody tr')).toHaveCount(42);
  });

  test('Crafteo muestra la receta de cada joya y el precio de las del mercader', async ({ page }) => {
    await page.goto('/crafteo/armas-y-armaduras#joyeria');
    await expect(page.getByRole('heading', { name: 'Anillo de furia ígnea' })).toBeVisible();
    await page.getByText('Ver crafteo').first().click();
    await expect(page.getByText('Fragmento de escudo de Daen Rha').first()).toBeVisible();
    await expect(page.getByText('×300').first()).toBeVisible();

    const indice = page.getByRole('navigation', { name: 'De dónde sale' });
    await indice.getByRole('button', { name: 'Supremus' }).click();
    await expect(page.getByRole('heading', { name: 'Amuleto Supremus' })).toBeVisible();

    await indice.getByRole('button', { name: 'Fuerte' }).click();
    await expect(page.getByText('Ver crafteo')).toHaveCount(0);
    await expect(page.getByText('6.000.000 oro')).toHaveCount(3);
  });

  test('una joya con Concentración se puede poner en el Build', async ({ page }) => {
    await page.goto('/build');
    await page.evaluate(() => window.sessionStorage.setItem('regnum-build-tab', JSON.stringify('armas')));
    await page.reload();
    await page.getByTitle('Copia los bonus de una joya guardada en /joyeria').first().click();
    await page.getByRole('option', { name: 'Anillo del nómade' }).click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('regnum-jewelry')!).anillo1.bonuses);
    expect(saved).toEqual([{ type: 'CONC', value: 6 }, { type: 'critChance', value: 34 }]);
    await expect(page.getByText('Concentración').first()).toBeVisible();
  });
});
