import { test, expect, type Page } from '@playwright/test';

// Nada de lo que cargó el usuario se pierde sin aviso: volver a los de fábrica confirma y borrar se deshace.

const weapon = (id: string, nombre: string) => ({
  id, nombre, clase: 'Guerrero', subcategoria: 'Lanza', rareza: 'Épica', velocidad: 'media', bonusStat: 0, bonusAtributo: 0, critChanceExtra: 0,
  critDmgExtra: 0, attackSpeedPct: 0, atributoClasePct: 0, tiposDano: { punzante: [400, 420] }, bonusDano: {}, muescas: {}, notas: '', createdAt: '', isDefault: false,
});
const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

async function seed(page: Page, path: string, data: Record<string, unknown>) {
  await page.goto(path);
  await page.evaluate((d) => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, JSON.stringify(v)); }, data);
  await page.reload();
}

test('volver a los de fábrica dice qué se pierde y recién borra al confirmar', async ({ page }) => {
  await page.goto('/armas');
  await expect(page.getByRole('button', { name: 'Volver a los de fábrica…' })).toHaveCount(0); // sin cambios no hace falta
  await seed(page, '/armas', { 'regnum-weapons-custom': [weapon('a', 'Mi lanza A'), weapon('b', 'Mi lanza B')] });
  await page.getByRole('button', { name: 'Volver a los de fábrica…' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('creaste o importaste: 2');
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  expect(await stored(page, 'regnum-weapons-custom')).toHaveLength(2);
  await page.getByRole('button', { name: 'Volver a los de fábrica…' }).click();
  await dialog.getByRole('button', { name: 'Volver a los de fábrica' }).click();
  expect(await stored(page, 'regnum-weapons-custom')).toHaveLength(0);
});

test('un arma propia borrada vuelve a su lugar con Deshacer', async ({ page }) => {
  await seed(page, '/armas', { 'regnum-weapons-custom': [weapon('a', 'Mi lanza A'), weapon('b', 'Mi lanza B')] });
  await page.getByRole('button', { name: /^(Eliminar|Borrar)/ }).first().click();
  expect(await stored(page, 'regnum-weapons-custom')).toHaveLength(1);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect.poll(async () => (await stored(page, 'regnum-weapons-custom')).map((w: { id: string }) => w.id)).toEqual(['a', 'b']);
});

test('un setup del Entrenador borrado se recupera con Deshacer', async ({ page }) => {
  await page.goto('/entrenador');
  await page.getByRole('button', { name: 'Guardar', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  if (await dialog.isVisible()) {
    await dialog.getByRole('textbox').fill('Mi setup');
    await dialog.getByRole('button', { name: /Guardar/ }).last().click();
  }
  await page.getByRole('button', { name: /^Borrar / }).click();
  await expect(page.getByRole('button', { name: /^Borrar / })).toHaveCount(0);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByRole('button', { name: /^Borrar / })).toHaveCount(1);
  await expect(page.getByText('Abierto:')).toBeVisible(); // y sigue abierto
});

test('"Mostrar todo" muestra lo oculto sin borrar lo editado', async ({ page }) => {
  await page.goto('/armas');
  await page.evaluate(() => localStorage.setItem('regnum-weapons-overrides', JSON.stringify({ x: { notas: 'mía' } })));
  await page.reload();
  // Con todas ocultas aparece el botón
  while (await page.getByRole('button', { name: /Mostrar m[aá]s|Ver m[aá]s/ }).count()) await page.getByRole('button', { name: /Mostrar m[aá]s|Ver m[aá]s/ }).first().click();
  const { DEFAULT_WEAPONS } = await import('../src/data/default-weapons');
  await page.evaluate((ids) => localStorage.setItem('regnum-weapons-hidden', JSON.stringify(ids)), DEFAULT_WEAPONS.map((w) => w.id));
  await page.reload();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect.poll(() => stored(page, 'regnum-weapons-hidden')).toEqual([]);
  expect(await stored(page, 'regnum-weapons-overrides')).toEqual({ x: { notas: 'mía' } });
});

test('los bonus se leen con el signo y el % en el número', async ({ page }) => {
  await page.goto('/armadura');
  const main = page.locator('main');
  await expect(main).toContainText('Chance de Crítico +15%');
  await expect(main).toContainText('Daño Melee recibido -10%');
  await expect(main).toContainText('Res. Hielo -5%'); // un bonus negativo
  await expect(main).toContainText('Bloqueo +15');
  await expect(main).not.toContainText('Crítico %');
});

test('cada página tiene su título, también al navegar y en inglés', async ({ page, browser }) => {
  await page.goto('/rankings');
  await expect(page).toHaveTitle('Rankings · WypForge');
  for (const [path, title] of [['/crafteo', 'Crafteo'], ['/crafteo/materiales', 'Materiales y mejoras'], ['/build', 'Build']]) {
    await page.goto(path);
    await expect(page).toHaveTitle(`${title} · WypForge`);
  }
  const en = await (await browser.newContext({ locale: 'en-US' })).newPage();
  await en.goto('/entrenador');
  await expect(en).toHaveTitle('Trainer · WypForge');
  await en.getByRole('link', { name: 'Equipment', exact: true }).first().click();
  await expect(en).toHaveURL(/equipamiento/);
  await expect(en).toHaveTitle(/^Equipment.* · WypForge$/);
  await en.locator('button[aria-pressed]', { hasText: /^es$/i }).first().click();
  await expect(en).toHaveTitle('Cajas de equipamiento · WypForge');
  await en.locator('button[aria-pressed]', { hasText: /^en$/i }).first().click();
  await expect(en).toHaveTitle(/^Equipment/);
  await en.locator('a[href="/"]').first().click();
  await expect(en).toHaveURL(/3000\/$|\/$/);
  await expect(en).toHaveTitle('WypForge - Calculadora de Regnum Online');
  await en.context().close();
});

test('un bonus desconocido, de otra versión, no rompe la página ni entra por un código', async ({ page }) => {
  const joya = { id: 'z', nombre: 'Anillo raro', slot: 'anillo', notas: '', bonuses: [{ type: 'otro', value: 5 }, { type: 'vida', value: 75 }], isDefault: false, createdAt: '' };
  await seed(page, '/joyeria', { 'regnum-jewelry-custom': [joya] });
  await expect(page.getByRole('heading', { name: 'Anillo raro' })).toBeVisible();

  const { encodeShareCode, decodeShareCode } = await import('../src/lib/share');
  const joyaImportada = decodeShareCode(encodeShareCode('jewelry', joya))!.data as typeof joya;
  expect(joyaImportada.bonuses).toEqual([{ type: 'vida', value: 75 }]);
  const set = { nombre: 'Set raro', clase: 'Guerrero', pieces: { casco: { bonuses: [{ type: 'otro', value: 1 }, { type: 'vida', value: 20 }] } }, bonusConjunto: [{ type: 'otro', value: 1 }] };
  const setImportado = decodeShareCode(encodeShareCode('armor', set))!.data as typeof set;
  expect(setImportado.pieces.casco.bonuses).toEqual([{ type: 'vida', value: 20 }]);
  expect(setImportado.bonusConjunto).toEqual([]);
});
