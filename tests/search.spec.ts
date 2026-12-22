import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(process.env.STUDENT_NAME ?? '');
  await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUDENT_GROUP ?? '');
  await page.getByRole('button', { name: 'Войти в магазин' }).click();
  await expect(
    page.getByRole('link', { name: /Антонова Екатерина Вадимовна/ }),
  ).toBeVisible();
});

test('Поиск по названию не зависит от регистра', async ({ page }) => {
  const search = page.getByRole('textbox', { name: 'Поиск по названию' });

  await search.fill('Блокнот');
  await search.press('Enter');

  const buttons = page.getByRole('button', { name: /^В корзину:/ });
  await expect(buttons.first()).toBeVisible();
  const namesUpper = await buttons.evaluateAll((els) =>
    els.map((e) => e.getAttribute('aria-label') ?? e.textContent?.trim() ?? ''),
  );

  await search.fill('БЛОКНОТ');
  await search.press('Enter');

  await expect(buttons).toHaveCount(namesUpper.length, { timeout: 10000 });

  const namesLower = await buttons.evaluateAll((els) =>
    els.map((e) => e.getAttribute('aria-label') ?? e.textContent?.trim() ?? ''),
  );

  expect(namesLower).toEqual(namesUpper);
  expect(namesUpper.length).toBeGreaterThan(0);
});