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
        await page.waitForTimeout(1550);
      };
      const image = page.locator('.passage .shrine');
      await expect(image).toHaveCount(1);
      await at(0);
      await image.evaluate((img: HTMLImageElement) => img.decode());
      await expect(page.locator('.gate-details')).toBeVisible();
      const portrait = viewport.height > viewport.width;
      expect(
        await image.evaluate((img: HTMLImageElement) => img.currentSrc),
      ).toContain(portrait ? '03-shrine-mobile.webp' : '03-shrine.webp');
      const checkFrame = async (progress: number) => {
        const box = (await image.boundingBox())!;
        const scale =
          1 +
          (portrait ? 0.58 : 0.82) *
            Math.min(1, Math.max(0, (progress - 0.15) / 0.7)) ** 2;
        expect(box.x).toBeLessThanOrEqual(1);
        expect(box.y).toBeLessThanOrEqual(1);
        expect(box.x + box.width).toBeGreaterThanOrEqual(viewport.width - 1);
        expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 1);
        expect(box.width / viewport.width).toBeCloseTo(scale, 2);
        expect(box.height / viewport.height).toBeCloseTo(scale, 2);
        if (progress === 0) {
          expect(Math.abs(box.x)).toBeLessThan(1);
          expect(Math.abs(box.y)).toBeLessThan(1);
        }
      };
      const label = page.locator('.passage a');
      await expect(label).toBeVisible();
      const bounds = (await label.boundingBox())!;
      expect(bounds.x + bounds.width).toBeLessThan(viewport.width);
      const size = await label.evaluate((el) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      expect(size).toBeGreaterThanOrEqual(portrait ? 18 : 30);
      expect(size).toBeLessThanOrEqual(portrait ? 22 : 36);
      await expect(world).toHaveCSS('opacity', '1');

      await expect(terminal).toHaveCSS('opacity', '0');
      for (const p of [0, 0.25, 0.5, 0.75, 0.81, 0.86, 0.94, 1]) {
        await at(p);
        expect(
          Math.abs((await page.locator('.passage').boundingBox())!.y),
        ).toBeLessThan(1);
        await checkFrame(p);
        if (p === 0.25) await expect(label).toHaveCSS('opacity', '1');
        if (p === 0.5) await expect(label).toHaveCSS('opacity', '0');
        await page.screenshot({
          path: info.outputPath('frame-' + Math.round(1000 * p) + '.png'),
        });
        if (p === 0.86) {
          await expect(page.locator('.last-ember')).toHaveCSS('opacity', '1');
          await expect(characters).toHaveCount(0);
        }
        if (p === 0.94) {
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
      for (const p of [0.9, 0.75, 0.5, 0.25, 0]) {
        await at(p);
        await checkFrame(p);
      }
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
