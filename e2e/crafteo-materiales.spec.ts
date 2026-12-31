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

  test('el menú de arriba lleva directo al mapa, también estando en la misma página', async ({ page }) => {
    const tab = (name: string) => page.getByRole('navigation', { name: 'Qué querés ver' }).getByRole('button', { name });
    const menu = async (name: string) => {
      await page.mouse.move(0, 600);
      await page.locator('#main-nav').getByRole('button', { name: 'Crafteo' }).hover();
      return page.getByRole('menuitem', { name });
    };
    await page.goto('/rankings');
    await (await menu('Mapa de materiales')).click();
    await expect(tab('Mapa')).toHaveAttribute('aria-pressed', 'true');
    await expect(await menu('Mapa de materiales')).toHaveClass(/text-amber-300/);
    await expect(page.getByRole('menuitem', { name: 'Materiales y mejoras' })).not.toHaveClass(/text-amber-300/);
    await page.getByRole('menuitem', { name: 'Materiales y mejoras' }).click();
    await expect(tab('Materiales')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('menuitem')).toHaveCount(0);
    await (await menu('Mapa de materiales')).click();
    await expect(tab('Mapa')).toHaveAttribute('aria-pressed', 'true');
    await page.goBack();
    await expect(tab('Materiales')).toHaveAttribute('aria-pressed', 'true');
    // Las pestañas también cambian lo que marca el menú
    await tab('Mapa').click();
    await expect(await menu('Mapa de materiales')).toHaveClass(/text-amber-300/);
  });

  test('en celular el menú lleva al mapa y se cierra', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(URL);
    const button = page.getByRole('button', { name: 'Menú' });
    // El primer toque puede caer antes de que la página responda
    await expect(async () => {
      if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true', { timeout: 500 });
    }).toPass();
    // El menú entra en la pantalla: lo último se alcanza deslizando adentro
    const last = page.locator('#main-nav').getByRole('button', { name: 'English' });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.locator('#main-nav').getByRole('link', { name: 'Mapa de materiales' }).click();
    await expect(page.getByRole('navigation', { name: 'Qué querés ver' }).getByRole('button', { name: 'Mapa' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#main-nav').getByRole('link', { name: 'Mapa de materiales' })).toHaveCount(0);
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
