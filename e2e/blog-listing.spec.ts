import { test, expect } from '@playwright/test';

test('blog links show the title, date, topics and excerpt', async ({
  page,
}) => {
  await page.goto('/blog');
  const posts = page.locator('.reader .entry');
  await expect(posts.first().locator('time')).toBeVisible();
  await expect(posts.first().locator('p')).not.toBeEmpty();
  const post = posts.filter({ hasText: 'MCP Server with .NET' });
  await expect(post.locator('small')).toContainText('MCP');
  await post.click();
  await expect(page).toHaveURL('/blog/mcp-server-dotnet');
  await page.getByRole('link', { name: 'All posts' }).click();
  await expect(page).toHaveURL('/blog');
});
