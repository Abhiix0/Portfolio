import { test, expect } from '@playwright/test';
test('home, anchors and fallback', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main')).toBeVisible();
  for (const id of ['about', 'projects', 'contact'])
    await expect(page.locator('#' + id)).toHaveCount(1);
  await page.goto('/missing');
  await page.getByText('Return to Home').click();
  await expect(page.locator('main')).toBeVisible();
});

test('menu releases focus and scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const open = page.getByLabel('Open navigation menu');
  await open.click();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await open.click();
  await page.setViewportSize({ width: 820, height: 844 });
  await expect(page.locator('dialog')).toBeHidden();
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
});
