import { test, expect } from '@playwright/test';

test.describe('Crafteo: armas, armaduras y joyería', () => {
  test('se elige qué craftear y de quién, y al cambiar de tipo sigue en el mismo jefe', async ({ page }) => {
    await page.goto('/crafteo/armas-y-armaduras');
    const tipo = page.getByRole('navigation', { name: 'Qué querés craftear' });
    const indice = page.getByRole('navigation', { name: 'De dónde sale' });
    await expect(page.getByRole('heading', { name: 'Armas de Daen-Rha' })).toBeVisible();
    await expect(indice.getByRole('button')).toHaveCount(12);

    await indice.getByRole('button', { name: 'Thorkul' }).click();
    await expect(page).toHaveURL(/#armas\/thorkul$/);
    await tipo.getByRole('button', { name: 'Armaduras' }).click();
    await expect(page.getByRole('heading', { name: 'Armadura de Thorkul' })).toBeVisible();
    await tipo.getByRole('button', { name: 'Joyería' }).click();
    await expect(page.getByRole('heading', { name: 'Joyas de Thorkul' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Joyas de Thorkul' })).toBeVisible();
  });

  test('la subclase elegida se mantiene al cambiar de set', async ({ page }) => {
    await page.goto('/crafteo/armas-y-armaduras#armaduras/daen');
    await page.getByRole('group', { name: 'Subclase' }).getByRole('button', { name: 'Brujo' }).click();
    await page.getByRole('navigation', { name: 'De dónde sale' }).getByRole('button', { name: 'Magnanita' }).click();
    await expect(page.getByRole('heading', { name: 'Set de Magnanita de Brujo' })).toBeVisible();
  });

  test('los links viejos siguen llevando a lo mismo', async ({ page }) => {
    for (const [hash, titulo] of [['jefes', 'Armas de Daen-Rha'], ['superjefes', 'Armadura de Daen-Rha'], ['magnanita', 'Armadura de Magnanita'], ['joyeria', 'Joyas de Daen-Rha']]) {
      await page.goto('about:blank');
      await page.goto(`/crafteo/armas-y-armaduras#${hash}`);
      await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
    }
  });

  test('en celular el índice es un desplegable y nada se sale de la pantalla', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/crafteo/armas-y-armaduras');
    await expect(page.getByRole('navigation', { name: 'De dónde sale' })).toBeHidden();
    await page.getByRole('combobox', { name: 'De dónde sale' }).click();
    await page.getByRole('option', { name: 'Krontaron' }).click();
    await expect(page.getByRole('heading', { name: 'Armas de Krontaron' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('en inglés, el desplegable del celular traduce también los grupos', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem('regnum-lang', JSON.stringify('en')));
    await page.goto('/crafteo/armas-y-armaduras');
    await page.getByRole('combobox', { name: 'Where it comes from' }).click();
    await expect(page.getByRole('listbox')).toContainText('Realm bosses · Level 45');
    await expect(page.getByRole('listbox')).not.toContainText('Jefes');
  });
});
