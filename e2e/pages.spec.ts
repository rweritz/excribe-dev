import { test, expect } from '@playwright/test';

test('videos open in the reader', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ body: '' }),
  );
  await page.goto('/videos');
  await expect(page.locator('.video')).toHaveCount(3);
  await page.locator('.video').first().click();
  await expect(page.locator('.player iframe')).toHaveAttribute(
    'src',
    /youtube-nocookie.com\/embed\/VIzrTpOHh9w/,
  );
  await page.getByRole('link', { name: 'All videos' }).click();
  await expect(page).toHaveURL('/videos');
});

test('contact redirects to Connect with all four profiles on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/contact');
  await expect(page).toHaveURL('/connect');
  await expect(page.getByRole('heading', { name: 'Connect' })).toBeVisible();
  for (const host of ['github.com', 'linkedin.com', 'youtube.com', 'x.com']) {
    await expect(
      page.locator('.social[href^="https://' + host + '/"] .platform svg'),
    ).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Open blog' })).toBeVisible();
});
