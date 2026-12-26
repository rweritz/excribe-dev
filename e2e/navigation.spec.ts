import { test, expect } from '@playwright/test';

test('planet navigation stays available in the reader', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Open blog' }).click();
  await expect(page).toHaveURL('/blog');
  await page.getByRole('link', { name: 'Open videos' }).click();
  await expect(page).toHaveURL('/videos');
  await page.getByRole('navigation').getByText('Connect').click();
  await expect(page).toHaveURL('/connect');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
});

test('enter and exit Star Map via galaxy or header', async ({ page }) => {
  await page.goto('/');
  await page.locator('.portal').click();
  await expect(page).toHaveURL('/star-map');
  await page.locator('.portal').click();
  await expect(page).toHaveURL('/');
  await page.getByRole('navigation').getByText('Enter Star Map').click();
  await page.getByRole('button', { name: 'Fly to Blog' }).click();
  await expect(page).toHaveURL('/star-map/blog');
  await page.getByRole('link', { name: 'Close', exact: true }).click();
  await expect(page).toHaveURL('/star-map');
  await page.getByRole('navigation').getByText('Exit Star Map').click();
  await expect(page).toHaveURL('/');
});
