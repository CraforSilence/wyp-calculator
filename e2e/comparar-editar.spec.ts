import { test, expect } from '@playwright/test';

// Editar desde Comparar abre el formulario en una ventana (<dialog>): las listas tienen que abrirse por delante de ella.
for (const [path, item] of [['/comparar', /Acometida precisa/], ['/comparar-armaduras', /Set Champion de Caballero/]] as const) {
  for (const width of [1280, 360]) {
    test(`${path} a ${width}px: editar muestra las listas por delante y nada se sale`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.getByRole('button', { name: item }).first().click();
      await page.getByRole('button', { name: 'Editar', exact: true }).first().click();
      const dialog = page.getByRole('dialog');
      const body = dialog.locator(':scope > div').last();
      expect(await body.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);

      // Una lista vacía (bonus o muesca) pasa a tener lo elegido: el clic falla si algo la tapa
      const combo = dialog.getByRole('combobox').filter({ hasText: 'Vacío' }).first();
      const box = await combo.elementHandle();
      await combo.click();
      const option = page.getByRole('listbox').getByRole('option').nth(1);
      const name = (await option.innerText()).trim();
      await option.click();
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect((await box!.innerText()).trim()).toBe(name);

      // Escape cierra primero la lista y no la ventana, que tiene cambios sin guardar
      await box!.click();
      await expect(page.getByRole('listbox')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await expect(dialog).toBeVisible();

      await dialog.getByRole('textbox', { name: 'Nombre' }).fill('Editado en Comparar');
      await dialog.getByRole('button', { name: 'Guardar' }).click();
      await expect(dialog).toHaveCount(0);
      await expect(page.locator('main')).toContainText('Editado en Comparar');
    });
  }
}
