import { test, expect, request } from '@playwright/test';
import { apiLogin, apiReset } from './helpers/api';

test('Покупка 3 блокнотов и 1 ручки без промокода', async ({ page }) => {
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

  await page.getByRole('link', { name: 'Блокнот' }).first().click();
  await expect(page.getByRole('heading', { name: 'Блокнот' })).toBeVisible();

  const notebookPriceText = await page
    .locator('main')
    .getByText(/\d[\d\s]*,\d{2}\s*₽/)
    .first()
    .textContent();
  const notebookPrice = parsePrice(notebookPriceText!);
  expect(notebookPrice).toBeGreaterThan(0);

  await page.getByRole('spinbutton', { name: 'Количество' }).fill('3');
  await page.getByRole('button', { name: 'Добавить в корзину' }).click();

  await page.getByRole('link', { name: 'Корзина' }).click();
  const notebookRow = page.getByTestId('cart-item-p01');
  const notebookQty = notebookRow.getByRole('spinbutton', {
    name: 'Количество: Блокнот',
  });
  await notebookQty.fill('3');
  await notebookQty.blur();
  await notebookRow.getByRole('button', { name: 'Обновить' }).click();
  await expect(notebookQty).toHaveValue('3');

  await page.getByRole('link', { name: 'Каталог', exact: true }).click();
  const search = page.getByRole('textbox', { name: 'Поиск по названию' });
  await search.fill('Ручка');
  await search.press('Enter');
  const penAdd = page.getByRole('button', { name: /^В корзину: Ручка/ }).first();
  await expect(penAdd).toBeVisible();

  const penCard = penAdd.locator('xpath=ancestor::*[.//text()[contains(., "₽")]][1]');
  const penPriceText = await penCard
    .getByText(/\d[\d\s]*,\d{2}\s*₽/)
    .first()
    .textContent();
  const penPrice = parsePrice(penPriceText!);
  expect(penPrice).toBeGreaterThan(0);

  await penAdd.click();

  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.locator('[data-testid^="cart-item-"]')).toHaveCount(2);

  const expectedItemsSum = 3 * notebookPrice + penPrice;
  const expectedDelivery = expectedItemsSum >= 3000 ? 0 : 300;
  const expectedTotal = expectedItemsSum + expectedDelivery;

  await expect(page.getByTestId('cart-item-p01'))
    .toContainText(formatRub(3 * notebookPrice));
  const penRow = page.locator('[data-testid^="cart-item-"]', { hasText: 'Ручка' });
  await expect(penRow).toContainText(formatRub(penPrice));

  const summary = page
    .getByRole('complementary')
    .filter({ hasText: 'Ваш заказ' });
  const defs = summary.getByRole('definition');
  await expect(defs.filter({ hasText: formatRub(expectedItemsSum) })).toBeVisible();
  await expect(defs.filter({ hasText: formatRub(expectedDelivery) })).toBeVisible();
  await expect(defs.filter({ hasText: formatRub(expectedTotal) })).toBeVisible();

  const discountRow = summary.locator('div').filter({ hasText: 'Скидка' }).first();
  await expect(discountRow.getByRole('definition')).toContainText('0,00 ₽');

  await page.getByRole('textbox', { name: 'Имя получателя' })
    .fill(process.env.STUDENT_NAME ?? '');
  await page.getByRole('textbox', { name: 'Адрес доставки' })
    .fill('г. Москва, ул. Тестовая, д. 1');
  await page.getByRole('button', { name: 'Оформить заказ' }).click();

  await expect(page.getByText(/Заказ успешно оформлен/i)).toBeVisible();
  await page.getByRole('link', { name: 'Мои заказы' }).click();

  const orderLink = page.locator('a[href^="/orders/"]').first();
  await expect(orderLink).toBeVisible();
  const href = await orderLink.getAttribute('href');
  const fullId = href?.split('/orders/')[1];
  expect(fullId).toBeTruthy();

  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.locator('[data-testid^="cart-item-"]')).toHaveCount(0);
});

function parsePrice(text: string): number {
  const clean = text.replace(/[^\d,]/g, '').replace(',', '.');
  return Number(clean);
}

function formatRub(value: number): string {
  const [int, dec] = value.toFixed(2).split('.');
  const intFmt = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${intFmt},${dec} ₽`;
}