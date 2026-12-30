import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'forest crossing and return at ' + viewport.width,
    async ({ page }, info) => {
      test.setTimeout(90000);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize(viewport);
      await page.goto('/');
      const forest = page.locator('.forest-track');
      const world = page.locator('.forest-world');
      const terminal = page.locator('.consoleArt');
      const characters = terminal.locator('span:visible');
      const explore = page.locator('#spawn summary');
      await page.evaluate(() => document.fonts.ready);
      const at = async (p: number) => {
        await forest.evaluate((el, progress) => {
          const top = el.getBoundingClientRect().top + scrollY;
          scrollTo(
            0,
            top +
              progress *
                (el.clientHeight - el.querySelector('.passage')!.clientHeight),
          );
        }, p);
        await page.waitForTimeout(1050);
      };
      await at(0.15);
      await expect(page.locator('.passage a')).toBeVisible();
      await expect(world).toHaveCSS('opacity', '1');
      await expect(page.locator('.shrine').first()).toHaveJSProperty(
        'complete',
        true,
      );
      await expect(terminal).toHaveCSS('opacity', '0');
      for (const p of [0.2, 0.58, 0.8, 0.866, 0.92, 0.966, 1]) {
        await at(p);
        expect(
          Math.abs((await page.locator('.passage').boundingBox())!.y),
        ).toBeLessThan(1);
        if (p < 0.85) {
          const plate = await page.locator('.shrine').first().boundingBox();
          expect(plate!.x + plate!.width).toBeGreaterThanOrEqual(
            viewport.width - 1,
          );
        }
        await page.screenshot({
          path: info.outputPath('frame-' + Math.round(1000 * p) + '.png'),
        });
        if (p === 0.92) {
          await expect(page.locator('.last-ember')).toHaveCSS('opacity', '1');
          await expect(characters).toHaveCount(0);
        }
        if (p === 0.966) {
          await expect(terminal.locator('.folder').last()).toHaveCSS(
            'opacity',
            '0',
          );
          const count = await characters.count();
          expect(count).toBeGreaterThan(0);
          expect(count).toBeLessThan(12);
        }
      }
      await expect(world).toHaveCSS('opacity', '0');
      await expect(terminal).toHaveCSS('opacity', '1');
      await expect(characters).toHaveCount(12);
      await expect(explore).toBeInViewport();
      for (const p of [0.95, 0.86, 0.65, 0.2]) await at(p);
      await expect(world).toHaveCSS('opacity', '1');
      await expect(terminal).toHaveCSS('opacity', '0');
      await expect(characters).toHaveCount(0);
      await page.locator('.passage a').click();
      await expect(page).toHaveURL(/#spawn$/);
      await expect(terminal).toHaveCSS('opacity', '1');
      await page.reload();
      await expect(explore).toBeInViewport();
      await expect(characters).toHaveCount(12);
      await explore.click();
      await expect(page.locator('#spawn .chapter')).toBeVisible();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(forest).not.toHaveClass(/live/);
      await expect(terminal).toHaveCSS('opacity', '1');
      await expect(characters).toHaveCount(12);
      expect(errors).toEqual([]);
    },
  );
}
