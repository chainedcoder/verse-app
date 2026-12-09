import { test, expect } from '@playwright/test';

test.describe('Mobile Navigation Drawer Scrolling', () => {
  test('mobile menu scrolls vertically on short screens so Sign up button is reachable', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 480 });
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Menu' });
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const drawer = page.locator('#mobile-menu');
    await expect(drawer).toBeVisible();

    // Drawer must overflow vertically on a 480px tall viewport and be scrollable
    const scrollMetrics = await drawer.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        overflowY: style.overflowY,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      };
    });

    expect(['auto', 'scroll']).toContain(scrollMetrics.overflowY);
    expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight);

    // Scroll to the bottom of the drawer and verify Sign up button becomes visible in viewport
    const signupBtn = drawer.getByRole('link', { name: 'Sign up' });
    await signupBtn.scrollIntoViewIfNeeded();
    await expect(signupBtn).toBeVisible();

    const box = await signupBtn.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y + box.height).toBeLessThanOrEqual(480);

    // Clicking Sign up navigates to /signup
    await signupBtn.click();
    await expect(page).toHaveURL(/\/signup/);
  });
});
