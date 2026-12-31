import { test, expect } from '@playwright/test';

const URL = '/crafteo/materiales';

test.describe('Crafteo: materiales y mejoras', () => {
  test('las recetas se filtran por grupo, y la búsqueda es en todas', async ({ page }) => {
    await page.goto(URL);
    const index = page.getByRole('navigation', { name: 'Qué material' });
    const recipes = page.getByRole('heading', { level: 3 });
    await expect(recipes).toHaveCount(25);
    for (const [name, n] of [['Metales', 9], ['Maderas y huesos', 7], ['Telas', 3], ['Encantamientos', 3], ['Otros', 3]] as const) {
      await index.getByRole('button', { name }).click();
      await expect(recipes).toHaveCount(n);
    }
    await index.getByRole('button', { name: 'Telas' }).click();
    await page.getByRole('searchbox').fill('savia');
    await expect(page.getByRole('heading', { name: 'Resina', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Todas las recetas' })).toBeVisible();
    // Elegir un grupo deja de lado la búsqueda
    await index.getByRole('button', { name: 'Metales' }).click();
    await expect(page.getByRole('searchbox')).toHaveValue('');
    await expect(recipes).toHaveCount(9);
  });

  test('mejoras: el índice y el recorrido de materiales eligen lo mismo, y el link lo recuerda', async ({ page }) => {
    await page.goto(URL);
    await page.getByRole('navigation', { name: 'Qué querés ver' }).getByRole('button', { name: 'Mejoras' }).click();
    const index = page.getByRole('navigation', { name: 'Mejorar a' });
    await index.getByRole('button', { name: 'Aleación de acero' }).click();
    await expect(page.getByRole('heading', { name: /Acero fino\s+Aleación de acero/ })).toBeVisible();
    await page.getByRole('group', { name: 'Material' }).getByRole('button', { name: 'Acero fino' }).click();
    await expect(index.getByRole('button', { name: 'Acero fino' })).toHaveAttribute('aria-current', 'true');
    await page.reload();
    await expect(page.getByRole('heading', { name: /Acero\s+Acero fino/ })).toBeVisible();
  });

  test('mapa: se elige un material desde el índice', async ({ page }) => {
    await page.goto(`${URL}#mapa`);
    await page.getByRole('navigation', { name: 'Qué material' }).getByRole('button', { name: 'Mineral de hierro' }).click();
    await expect(page.getByRole('heading', { name: 'Mineral de hierro' })).toBeVisible();
    await expect(page).toHaveURL(/#mapa\/iron$/);
  });

  test('los links viejos siguen llevando a lo mismo', async ({ page }) => {
    for (const [hash, tab] of [['materiales', 'Materiales'], ['mapa', 'Mapa'], ['mejoras', 'Mejoras'], ['simulador', 'Simular']]) {
      await page.goto('/');
      await page.goto(`${URL}#${hash}`);
      await expect(page.getByRole('navigation', { name: 'Qué querés ver' }).getByRole('button', { name: tab })).toHaveAttribute('aria-pressed', 'true');
    }
  });

  test('en celular el índice es un desplegable y nada se sale de la pantalla', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    for (const hash of ['materiales', 'mapa', 'mejoras', 'simulador']) {
      await page.goto('/');
      await page.goto(`${URL}#${hash}`);
      await expect(page.getByRole('combobox', { name: 'Qué material' }).or(page.getByRole('combobox', { name: 'Mejorar a' }))).toHaveCount(hash === 'simulador' ? 0 : 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});
