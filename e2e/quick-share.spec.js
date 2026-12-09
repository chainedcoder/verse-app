import { test, expect } from '@playwright/test';

test.describe('Quick Anon Share Flow', () => {
  test('guest can create an anon share and gets redirected to export', async ({ page }) => {
    await page.goto('/quick-share');

    await expect(page.getByRole('heading', { name: 'Quick Share' })).toBeVisible();

    await page.fill('input[placeholder="E.g., Whispers of the Wind"]', 'My Quick Share Title');
    await page.fill('textarea[placeholder="Write your poem here..."]', 'This is a quick anonymous share from e2e tests.');
    await page.fill('input[placeholder="E.g., Jane Doe"]', 'E2E Guest');

    await Promise.all([
      page.waitForURL(/\/export\/.+\?template=siteview/),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByText('This is a quick anonymous share from e2e tests.').first()).toBeVisible();
    await expect(page.getByText('My Quick Share Title').first()).toBeVisible();
    await expect(page.getByText('E2E Guest').first()).toBeVisible();
  });

  test('going back from layouts on mobile preserves draft and updates the same piece without duplicating', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/quick-share');

    await page.fill('input[placeholder="E.g., Whispers of the Wind"]', 'Original Title');
    await page.fill('textarea[placeholder="Write your poem here..."]', 'Line one of my mobile piece.\nLine two preserved.');
    await page.fill('input[placeholder="E.g., Jane Doe"]', 'Mobile Poet');

    await Promise.all([
      page.waitForURL(/\/export\/([^?]+)\?template=siteview/),
      page.click('button[type="submit"]'),
    ]);

    const firstUrl = new URL(page.url());
    const firstPoemId = firstUrl.pathname.split('/').pop();
    expect(firstPoemId).toBeTruthy();
    await expect(page.getByText('Original Title').first()).toBeVisible();

    // Navigate back using browser Back (just like mobile swipe back)
    await page.goBack();
    await expect(page).toHaveURL(/\/quick-share/);

    // Draft content must still be populated
    await expect(page.locator('input[placeholder="E.g., Whispers of the Wind"]')).toHaveValue('Original Title');
    await expect(page.locator('textarea[placeholder="Write your poem here..."]')).toHaveValue('Line one of my mobile piece.\nLine two preserved.');
    await expect(page.locator('input[placeholder="E.g., Jane Doe"]')).toHaveValue('Mobile Poet');

    // Edit title only and go back to layouts
    await page.fill('input[placeholder="E.g., Whispers of the Wind"]', 'Updated Mobile Title');
    await Promise.all([
      page.waitForURL(new RegExp(`/export/${firstPoemId}\\?template=siteview`)),
      page.click('button[type="submit"]'),
    ]);

    // Same poem ID (no duplicate) and updated title rendered
    const secondPoemId = new URL(page.url()).pathname.split('/').pop();
    expect(secondPoemId).toBe(firstPoemId);
    await expect(page.getByText('Updated Mobile Title').first()).toBeVisible();

    // Also verify the "Back to edit piece" link takes us back with content intact
    await page.getByRole('link', { name: /Back to edit piece/i }).click();
    await expect(page).toHaveURL(new RegExp(`/quick-share\\?id=${firstPoemId}`));
    await expect(page.locator('input[placeholder="E.g., Whispers of the Wind"]')).toHaveValue('Updated Mobile Title');
  });
});
