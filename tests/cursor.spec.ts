import { test, expect } from '@playwright/test';

test('mouse cursor tracks, rests, ripples and follows the stack dialog', async ({
  page,
}) => {
  await page.goto('/');
  const cursor = page.locator('.cinema-cursor');
  const dot = cursor.locator('.cinema-dot');
  const ring = cursor.locator('.cinema-ring');
  const at = async (x: number, y: number) => {
    await page.mouse.move(x, y);
    await expect
      .poll(() =>
        dot.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return [r.x + r.width / 2, r.y + r.height / 2].map(Math.round);
        }),
      )
      .toEqual([x, y]);
  };
  await expect(cursor).toHaveCount(1);
  await at(320, 180);
  await expect(page.locator('html')).toHaveCSS('cursor', 'none');
  await page.locator('.listen').hover();
  await expect(cursor).toHaveClass(/magnetic/);
  await at(32, 200);
  await expect(cursor).not.toHaveClass(/magnetic/);
  await page.mouse.down();
  await expect(cursor).toHaveClass(/pressed/);
  await page.mouse.up();
  const ripples = () =>
    cursor
      .locator('b')
      .evaluateAll((nodes) => nodes.flatMap((n) => n.getAnimations()).length);
  expect(await ripples()).toBeGreaterThan(0);
  await expect.poll(ripples).toBe(0);
  await expect(ring).toHaveCSS('opacity', '0');
  await expect(dot).toHaveCSS('scale', '0.5');
  await at(80, 155);
  await expect(ring).toHaveCSS('opacity', '1');
  for (let i = 0; i < 20; i++) await page.mouse.move(i % 2 ? 100 : 850, 250);
  await expect(cursor.locator('i')).toHaveCount(7);
  await expect(cursor.locator('b')).toHaveCount(3);
  await page.mouse.move(-5, -5);
  await expect(dot).toBeHidden();
  await expect(page.locator('html')).not.toHaveCSS('cursor', 'none');
  await at(180, 175);
  await page.goto('/#about');
  await page.locator('.stack-trigger').click();
  const modal = page.getByRole('dialog', { name: 'Full Stack' });
  await modal.getByRole('button', { name: 'Close full stack' }).hover();
  await expect(modal.locator('.cinema-dot')).toBeVisible();
  await expect(cursor).toHaveAttribute('data-tone', 'warm');
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(cursor).toHaveCount(1);
  await at(250, 250);
});

test('cursor accents follow project controls and motion preferences', async ({
  page,
}) => {
  await page.goto('/#spawn');
  for (const [hash, selector, tone] of [
    ['spawn', '.glyph', 'mint'],
    ['havoc', '.inject', 'red'],
    ['re-exist', '.life-labels button:first-child', 'violet'],
    ['re-exist', '.life-labels button:last-child', 'amber'],
    ['contact', '.social', 'gold'],
  ]) {
    await page.goto('/#' + hash);
    await page.locator(selector).first().hover();
    await expect(page.locator('.cinema-cursor')).toHaveAttribute(
      'data-tone',
      tone,
    );
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(44, 320);
  await expect(page.locator('html')).not.toHaveCSS('cursor', 'none');
  await expect(page.locator('.cinema-dot')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.cinema-dot')).toHaveCount(1);
  await page.mouse.move(50, 300);
  await expect(page.locator('.cinema-dot')).toBeVisible();
  await page.locator('.motion-choice').press('Enter');
  await expect(page.locator('html')).not.toHaveCSS('cursor', 'none');
});

test('touch input keeps the native cursor', async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await page.goto('/');
  await page.getByLabel('Open navigation menu').tap();
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveCSS('cursor', 'none');
  await expect(page.locator('.cinema-dot')).toBeHidden();
  await page.close();
});
