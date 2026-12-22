import { test, expect } from '@playwright/test';

test('Вход через форму, отображение ФИО и группы, выход', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('textbox', { name: 'ФИО' }).fill(process.env.STUDENT_NAME ?? '');
  await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUDENT_GROUP ?? '');
  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  const profileLink = page.getByRole('link', {
    name: 'Антонова Екатерина Вадимовна БАС2303',
  });
  await expect(profileLink).toBeVisible();
  await expect(profileLink).toContainText('Антонова Екатерина Вадимовна');
  await expect(profileLink).toContainText('БАС2303');

  await profileLink.click();
  await page.getByRole('button', { name: 'Выйти' }).click();

  await expect(page.getByRole('textbox', { name: 'ФИО' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Группа' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Войти в магазин' }),
  ).toBeVisible();
});