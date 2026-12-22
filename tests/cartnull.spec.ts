import { test, expect } from '@playwright/test';

test('Нулевое количество блокнота отклоняется', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(process.env.STUDENT_NAME ?? '');
  await page.getByRole('textbox', { name: 'Группа' })
    .fill(process.env.STUDENT_GROUP ?? '');
  await page.getByRole('button', { name: 'Войти в магазин' }).click();
  await expect(
    page.getByRole('link', { name: /Антонова Екатерина Вадимовна/ }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Корзина' }).click();
  const del = page.getByRole('button', { name: /^Удалить:/ });
  while (await del.count()) {
    const before = await del.count();
    await del.first().click();
    await expect(del).toHaveCount(before - 1);
  }
  await page.getByRole('link', { name: 'Каталог', exact: true }).click();

  await page.getByRole('button', { name: 'В корзину: Блокнот' }).click();
  await page.getByRole('link', { name: 'Корзина' }).click();

  const row = page.getByTestId('cart-item-p01');
  const qty = row.getByRole('spinbutton', { name: 'Количество: Блокнот' });
  await expect(qty).toHaveValue('1');
  await expect(row).toContainText('90,00 ₽');

  await qty.fill('0');

  await expect(qty).toBeVisible();
  const isValid = await qty.evaluate((el: HTMLInputElement) => el.checkValidity());
  expect(isValid).toBe(false);

  const minAttr = await qty.getAttribute('min');
  expect(minAttr).toBe('1');

  const validationMessage = await qty.evaluate(
    (el: HTMLInputElement) => el.validationMessage,
  );
  expect(validationMessage.length).toBeGreaterThan(0);

  await row.getByRole('button', { name: 'Обновить' }).click();
  await expect(row).toBeVisible();
  await expect(row).toContainText('90,00 ₽');

  await page.getByRole('link', { name: 'Каталог', exact: true }).click();
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(
    page.getByTestId('cart-item-p01')
      .getByRole('spinbutton', { name: 'Количество: Блокнот' }),
  ).toHaveValue('1');

  await page.getByRole('link', { name: 'Мои заказы' }).click();
});