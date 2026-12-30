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

  test('Armaduras: los botones de subclase llevan ícono y dejan solo ese grupo', async ({ page }) => {
    await page.goto('/armadura');
    const barbaro = page.getByRole('button', { name: 'Bárbaro', exact: true });
    await expect(barbaro.locator('svg')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Todas', exact: true }).locator('svg')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(6);
    await barbaro.click();
    await expect(page.getByRole('heading', { level: 3 })).toHaveText([/^Bárbaro/]);
    await expect(page.getByRole('heading', { name: 'Set de Magnanitas de Caballero' })).toHaveCount(0);
  });

  test('Armaduras: un set de toda la clase va en sus dos subclases con los bonus de cada una', async ({ page }) => {
    await page.goto('/armadura');
    const card = page.locator('div.rounded-lg').filter({ has: page.getByRole('heading', { name: /^Set Dragon de Guerrero/ }) });
    await expect(card).toHaveCount(2);
    await page.getByRole('button', { name: 'Bárbaro', exact: true }).click();
    await expect(card).toContainText('Chance de Crítico');
    await page.getByRole('button', { name: 'Caballero', exact: true }).click();
    await expect(card).toContainText('Constitución');
    await expect(card).not.toContainText('Chance de Crítico');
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
