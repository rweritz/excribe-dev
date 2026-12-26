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
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await page.reload();
  await expect(page.getByRole('main')).toHaveClass(/light/);
});
