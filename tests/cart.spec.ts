import { test, expect, request } from '@playwright/test';
import { apiLogin, apiReset } from './helpers/api';

test.beforeEach(async ({ page }) => {
  const ctx = await request.newContext();
  const token = await apiLogin(ctx);
  await apiReset(ctx, token);
  await ctx.dispose();

  await page.goto('/');
  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(process.env.STUDENT_NAME ?? '');
  await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUDENT_GROUP ?? '');
  await page.getByRole('button', { name: 'Войти в магазин' }).click();
  await expect(
    page.getByRole('link', { name: /Антонова Екатерина Вадимовна/ }),
  ).toBeVisible();
});

test('Добавление блокнота: число строк и количество', async ({ page }) => {
  await page.getByRole('button', { name: 'В корзину: Блокнот' }).click();

  await page.getByRole('link', { name: 'Блокнот' }).first().click();
  await expect(page.getByRole('heading', { name: 'Блокнот' })).toBeVisible();
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('2');
  await page.getByRole('button', { name: 'Добавить в корзину' }).click();

  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.locator('[data-testid^="cart-item-"]')).toHaveCount(1);

  const row = page.getByTestId('cart-item-p01');
  const qty = row.getByRole('spinbutton', { name: 'Количество: Блокнот' });

  await qty.fill('3');
  await qty.blur();
  await row.getByRole('button', { name: 'Обновить' }).click();
  await expect(qty).toHaveValue('3');
  await expect(row).toContainText('270,00 ₽');

  await page.getByRole('link', { name: 'Каталог', exact: true }).click();
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.locator('[data-testid^="cart-item-"]')).toHaveCount(1);
  await expect(
    page.getByTestId('cart-item-p01')
      .getByRole('spinbutton', { name: 'Количество: Блокнот' }),
  ).toHaveValue('3');
});