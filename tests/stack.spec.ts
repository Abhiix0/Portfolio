import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'full stack modal lifecycle at ' + viewport.width,
    async ({ page }, info) => {
      test.setTimeout(60000);
      await page.setViewportSize(viewport);
      await page.goto('/#about');
      await page.evaluate(() => document.fonts.ready);
      const trigger = page.locator('.stack-trigger');
      const modal = page.getByRole('dialog', { name: 'Full Stack' });
      const sheet = page.locator('.stack-sheet');
      const close = page.getByRole('button', { name: 'Close full stack' });
      await expect(trigger).toBeInViewport();
      await expect(page.locator('.stack li')).toHaveText([
        'Rust',
        'Python',
        'TypeScript',
        'Tauri',
        'Docker',
        'Linux',
      ]);
      const layout = () =>
        page.evaluate(() => [
          scrollY,
          ...['.identity', '.portrait', '.stack h2', '.stack-trigger'].flatMap(
            (s) => {
              const { x, y, width, height } = document
                .querySelector(s)!
                .getBoundingClientRect();
              return [x, y, width, height];
            },
          ),
        ]);
      const initial = await layout();
      await page.screenshot({ path: info.outputPath('closed.png') });
      await trigger.click();
      await expect(modal).toBeVisible();
      await expect(modal.locator('.skill')).toHaveCount(7);
      await expect(modal.locator('p > span')).toHaveCount(38);
      await expect(modal.locator('.orb')).toHaveCount(0);
      await expect(sheet).toHaveCSS('opacity', '1');
      await expect.poll(layout).toEqual(initial);
      await page.screenshot({ path: info.outputPath('open.png') });
      await page.mouse.move(4, 4);
      await page.mouse.wheel(0, 440);
      if (viewport.width < 700) {
        await sheet.hover();
        await page.mouse.wheel(0, 700);
        await expect
          .poll(() => sheet.evaluate((e) => e.scrollTop))
          .toBeGreaterThan(0);
        await expect(close).toBeInViewport();
      }
      expect(await layout()).toEqual(initial);
      await close.click();
      await expect(modal).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(await layout()).toEqual(initial);
      await trigger.press('Enter');
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await expect(modal).toBeHidden();
      await expect(trigger).toBeFocused();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await trigger.click();
      await expect(modal).toBeVisible();
      await expect(modal.locator('.orb')).toHaveCount(0);
      await page.mouse.click(4, 4);
      await expect(modal).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(await layout()).toEqual(initial);
    },
  );
}
