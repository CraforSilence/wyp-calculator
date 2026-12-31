import { test, expect, type Page } from '@playwright/test';

// Los formularios de arma, flechas y armadura del Build guardan todos sus datos y los recuperan al recargar.

const base = {
  id: 'build-weapon', nombre: 'Arma de prueba', clase: 'Guerrero', subcategoria: 'Lanza', rareza: 'Épica', velocidad: 'media',
  bonusStat: 0, atributos: { STR: 5 }, bonusAtributo: 20, critChanceExtra: 3, critDmgExtra: 0, attackSpeedPct: 4, castSpeedPct: 0,
  atributoClasePct: 0, tiposDano: { punzante: [100, 120], fuego: [10, 20] }, bonusDano: { hielo: 7 }, muescas: { fuego: 12 },
  muescasLista: [{ tipo: 'fuego', valor: 12 }], notas: '', createdAt: '',
};

async function open(page: Page, tab: string, data: Record<string, unknown>) {
  await page.addInitScript(({ tab, data }) => {
    if (localStorage.getItem('e2e-seeded')) return;
    localStorage.setItem('e2e-seeded', '1');
    for (const [k, v] of Object.entries(data)) localStorage.setItem(k, JSON.stringify(v));
    sessionStorage.setItem('regnum-build-tab', JSON.stringify(tab));
  }, { tab, data });
  await page.goto('/build');
}

const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

test('arma del Build: abrir y editar no pierde ningún dato', async ({ page }) => {
  await open(page, 'armas', { 'regnum-build-weapon': base });
  const nombre = page.getByLabel('Nombre', { exact: true });
  await expect(nombre).toHaveValue('Arma de prueba');
  await nombre.fill('Arma cambiada');
  await expect.poll(async () => (await stored(page, 'regnum-build-weapon')).nombre).toBe('Arma cambiada');
  const w = await stored(page, 'regnum-build-weapon');
  for (const k of ['tiposDano', 'bonusDano', 'atributos', 'critChanceExtra', 'attackSpeedPct', 'bonusAtributo', 'muescas', 'muescasLista'] as const) {
    expect(w[k], k).toEqual(base[k]);
  }
  await page.reload();
  await expect(nombre).toHaveValue('Arma cambiada');
});

test('armadura del Build: precargar un set, editar una pieza y limpiarla', async ({ page }) => {
  await open(page, 'armadura', {});
  await page.getByText('Elegir set para cargar...').first().click();
  await page.getByRole('option').nth(1).click();
  await expect(page.getByTitle('Editar esta pieza').first()).toBeVisible();
  const pieces = await page.getByTitle('Editar esta pieza').count();
  await page.getByTitle('Editar esta pieza').first().click();
  await page.getByLabel('PBA').first().fill('321');
  await expect.poll(async () => JSON.stringify(await stored(page, 'regnum-armor'))).toContain('"pba":321');
  await page.getByTitle('Cerrar el formulario').click();
  await page.getByTitle('Borrar esta pieza').first().click();
  await expect(page.getByText('Pieza vacía')).toBeVisible();
  await expect(page.getByTitle('Editar esta pieza')).toHaveCount(pieces - 1);
});

test.describe('en celular (360px)', () => {
  test.use({ viewport: { width: 360, height: 800 } });
  const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

  test('el formulario del arma no se sale de la pantalla', async ({ page }) => {
    await open(page, 'armas', { 'regnum-build-weapon': base });
    await expect(page.getByLabel('Nombre', { exact: true })).toHaveValue('Arma de prueba');
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test('comparar armas, con el veredicto y las barras, no se sale de la pantalla', async ({ page }) => {
    await page.goto('/comparar');
    await page.getByRole('button', { name: /Comparar estas/ }).click();
    await expect(page.getByText('Veredicto', { exact: true })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
