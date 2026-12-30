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
});
