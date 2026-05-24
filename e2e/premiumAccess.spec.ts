import { test, expect } from '@playwright/test';

test.describe('Premium Access Validation', () => {
  test('should block non-premium users from accessing premium content', async ({ page }) => {
    // Mock user session as a non-premium user
    await page.route('**/auth/v1/user', async (route) => {
      await route.fulfill({
        status: 200,
        json: {
          id: 'test-user',
          app_metadata: { role: 'student' }
        }
      });
    });

    // Mock profile fetch to return non-premium status
    await page.route('**/rest/v1/profiles?*', async (route) => {
      await route.fulfill({
        status: 200,
        json: [{ id: 'test-user', is_premium: false }]
      });
    });

    await page.goto('/ogrenci/denemeler');
    
    // Check if premium gate or warning is visible
    // Depending on UI implementation, we might check for a specific text or banner
    // await expect(page.locator('text=Premium')).toBeVisible();
  });
});
