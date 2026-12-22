import { test, expect, request } from '@playwright/test';
import { apiLogin, apiReset } from './helpers/api';

test('История заказов после повторного входа сохраняет цены', async ({ page }) => {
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

  const expectedNotebookSum = 3 * notebookPrice;
  const expectedPenSum = penPrice;
  await expect(
    page.locator('[data-testid^="cart-item-"]', { hasText: 'Блокнот' }),
  ).toContainText(formatRub(expectedNotebookSum));
  await expect(
    page.locator('[data-testid^="cart-item-"]', { hasText: 'Ручка' }),
  ).toContainText(formatRub(expectedPenSum));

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

  await orderLink.click();
  await expect(page.getByRole('heading', { name: 'Состав заказа' })).toBeVisible();

  const compositionLocator = page
    .locator('section, article, div')
    .filter({ has: page.getByRole('heading', { name: 'Состав заказа' }) })
    .filter({ hasNot: page.getByRole('heading', { name: 'Стоимость' }) })
    .first();

  await expect(compositionLocator).toContainText('Блокнот');
  await expect(compositionLocator).toContainText('Ручка');

  const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
  const compositionBefore = norm(await compositionLocator.textContent());

  expect(compositionBefore).toContain(formatRub(expectedNotebookSum));
  expect(compositionBefore).toContain(formatRub(expectedPenSum));

  await page.getByRole('link', { name: /Антонова Екатерина Вадимовна/ }).click();
  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page.getByRole('textbox', { name: 'ФИО' })).toBeVisible();

  await page.getByRole('textbox', { name: 'ФИО' })
    .fill(process.env.STUDENT_NAME ?? '');
  await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUDENT_GROUP ?? '');
  await page.getByRole('button', { name: 'Войти в магазин' }).click();
  await expect(
    page.getByRole('link', { name: /Антонова Екатерина Вадимовна/ }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Мои заказы' }).click();
  const target = page.locator(`a[href="/orders/${fullId}"]`);
  await expect(target).toBeVisible();
  await target.click();

  await expect(page.getByRole('heading', { name: 'Состав заказа' })).toBeVisible();
  const compositionAfter = norm(
    await page
      .locator('section, article, div')
      .filter({ has: page.getByRole('heading', { name: 'Состав заказа' }) })
      .filter({ hasNot: page.getByRole('heading', { name: 'Стоимость' }) })
      .first()
      .textContent(),
  );

  expect(compositionAfter).toEqual(compositionBefore);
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