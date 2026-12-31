import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 } });

const LISTAS = [
  { path: '/armas', key: 'regnum-weapons-view' },
  { path: '/armadura', key: 'regnum-armor-view' },
  { path: '/joyeria', key: 'regnum-jewelry-view' },
];

for (const { path, key } of LISTAS) {
  test(`${path}: la lista entra en un celular sin deslizar al costado`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate((k) => localStorage.setItem(k, 'list'), key);
    await page.reload();
    await expect(page.getByRole('table').first()).toBeVisible();
    const extra = await page.locator('main .overflow-x-auto').evaluateAll((els) => Math.max(...els.map((e) => e.scrollWidth - e.clientWidth)));
    expect(extra).toBeLessThanOrEqual(0);
  });
}

test('Armas: vista Lista recordada, y tocar el nombre abre la ficha', async ({ page }) => {
  await page.goto('/armas');
  await expect(page.getByRole('table')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lista', exact: true }).click();
  await page.reload();
  await page.getByRole('searchbox').fill('evendim cristal');
  await page.getByRole('table').getByRole('button', { name: 'Cristal Perforador de Evendim' }).first().click();
  await expect(page.getByRole('dialog')).toContainText('Desglose por tipo');
});

test('Tarjetas: las acciones secundarias están detrás de "Más acciones"', async ({ page }) => {
  await page.goto('/armas');
  await page.getByRole('searchbox').fill('evendim cristal');
  const hide = page.getByRole('button', { name: 'Ocultar', exact: true });
  await expect(page.getByRole('button', { name: 'Ver detalle' }).first()).toBeVisible();
  await expect(hide).toHaveCount(0);
  await page.getByRole('button', { name: 'Más acciones' }).first().click();
  await hide.click();
  await expect(page.getByText('Arma oculta')).toBeVisible();
});

test('Crafteo: las cinco calidades entran en la tabla, también en inglés', async ({ page }) => {
  await page.goto('/crafteo');
  for (const lang of ['es', 'en']) {
    if (lang === 'en') {
      await page.getByRole('button', { name: 'Menú' }).click();
      await page.getByRole('button', { name: 'English', exact: true }).click();
      await expect(page.getByRole('columnheader', { name: 'Improved' }).first()).toBeVisible();
    }
    for (const el of await page.locator('main .overflow-x-auto').all()) {
      expect(await el.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    }
  }
});

test('Build: cada paso muestra su nombre corto', async ({ page }) => {
  await page.goto('/build');
  for (const name of ['Personaje', 'Arma', 'Armadura', 'Simulación']) {
    await expect(page.getByText(name, { exact: true }).locator('visible=true').first()).toBeVisible();
  }
});

test('Rankings: los nombres se leen enteros', async ({ page }) => {
  await page.goto('/rankings');
  const name = page.getByText('Hacha ancestral de 2 manos de Magnanita (Nv 55)').locator('visible=true').first();
  await expect(name).toBeVisible();
  expect(await name.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
});
