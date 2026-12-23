import { test, expect } from '@playwright/test';

test.describe('Búsqueda y filtros de Armaduras y Armas', () => {
  test('Armaduras: la búsqueda ignora tildes y mayúsculas y combina palabras', async ({ page }) => {
    await page.goto('/armadura');
    const search = page.getByRole('searchbox', { name: 'Buscar set por nombre o subclase...' });
    await search.fill('magnanitas barbaro');
    await expect(page.getByRole('heading', { name: 'Set de Magnanitas de Bárbaro' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Set de Magnanitas de Caballero' })).toHaveCount(0);

    await search.fill('zzz-no-existe');
    await expect(page.getByText('Nada coincide con esa búsqueda.')).toBeVisible();
  });

  test('Armaduras: los filtros de clase y subclase llevan ícono', async ({ page }) => {
    await page.goto('/armadura');
    const guerrero = page.getByRole('button', { name: 'Guerrero', exact: true });
    await expect(guerrero.locator('svg')).toHaveCount(1);
    await guerrero.click();
    await expect(page.getByRole('button', { name: 'Bárbaro', exact: true }).locator('svg')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Todas', exact: true }).first().locator('svg')).toHaveCount(0);
  });

  test('Armaduras: la vista de lista muestra la miniatura del set', async ({ page }) => {
    await page.goto('/armadura');
    await page.getByRole('button', { name: 'Lista' }).click();
    await page.getByRole('searchbox').fill('Champion de Caballero');
    const row = page.getByRole('row').filter({ hasText: 'Set Champion de Caballero' });
    await expect(row.locator('td').nth(1).locator('img').first()).toBeVisible();
  });

  test('Armas: la búsqueda filtra por nombre', async ({ page }) => {
    await page.goto('/armas');
    await page.getByRole('searchbox', { name: 'Buscar arma por nombre, tipo, rareza...' }).fill('evendim cristal');
    await expect(page.getByText('Cristal Perforador de Evendim').first()).toBeVisible();
    await expect(page.getByText('Embestida Thorkul (Original)')).toHaveCount(0);
  });
});
