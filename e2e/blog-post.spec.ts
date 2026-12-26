import { test, expect } from '@playwright/test';

for (const [slug, language] of [
  ['mcp-server-dotnet', 'csharp'],
  ['certificate-wsl-windows-trust', 'ini'],
]) {
  test('prerenders ' + slug + ' and highlights code', async ({ page }) => {
    const response = await page.goto('/blog/' + slug);
    expect(await response!.text()).toContain('<article>');
    await expect(page.locator('article h1')).toBeVisible();
    await expect(page.locator('article time')).toBeVisible();
    await expect(page.locator('article p').first()).not.toBeEmpty();
    await expect(
      page.locator('code.language-' + language + ' .token').first(),
    ).toBeVisible();
  });
}

test('copy uses plain text with indentation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) =>
          sessionStorage.setItem('copied', text),
      },
    });
  });
  await page.goto('/blog/mcp-server-dotnet');
  const block = page
    .locator('.snippet')
    .filter({ has: page.locator('.language-csharp') })
    .first();
  await block.getByRole('button', { name: 'Copy' }).click();
  await expect(block.getByRole('button')).toHaveText('Copied');
  expect(await page.evaluate(() => sessionStorage.getItem('copied'))).toBe(
    await block.locator('code').textContent(),
  );
});

test('unknown posts return a 404', async ({ request }) => {
  const response = await request.get('/blog/does-not-exist');
  expect(response.status()).toBe(404);
});
