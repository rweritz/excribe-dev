import { test, expect } from '@playwright/test';

test('Universe opens with a profile, three planets and opt-in sound', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Rüdiger/ })).toBeVisible();
  await expect(page.getByAltText('Rüdiger')).toBeVisible();
  await expect(
    page.getByRole('group', { name: 'Planet navigation' }).getByRole('link'),
  ).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Sound off' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.getByRole('button', { name: 'Next planet' }).click();
  await expect(page.getByRole('link', { name: 'Open videos' })).toHaveClass(
    /slot0/,
  );
});

test('theme persists across a reload', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  const dark = await main.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(main).not.toHaveCSS('background-color', dark);
  const light = await main.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.reload();
  await expect(main).toHaveCSS('background-color', light);
  await page.getByRole('navigation').getByText('Blog').click();
  await expect(page.getByRole('heading', { name: 'Blog' })).toBeVisible();
  await expect(main).toHaveCSS('background-color', light);
});
