import { test, expect } from '@playwright/test';
for (const width of [1440, 390]) {
  test(
    'Investigation and last ember at ' + width,
    async ({ browser }, info) => {
      test.setTimeout(145000);
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 900 },
        hasTouch: width === 390,
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/#re-exist');
      const scene = page.locator('.dossier');
      const button = (name: string) =>
        scene.getByRole('button', { name, exact: true });
      const shot = (label: string) =>
        page.screenshot({ path: info.outputPath(label + '.png') });
      const at = async (p: number) => {
        await page.evaluate((t) => {
          const start = document
            .querySelector('#re-exist')!
            .getBoundingClientRect().top;
          const end = document
            .querySelector('#contact')!
            .getBoundingClientRect().top;
          scrollBy(0, start + (end - start) * t);
        }, p);
        await page.waitForTimeout(1500);
      };
      await expect(scene.locator('header')).toHaveCSS('opacity', '1');
      await expect(page.locator('#havoc .network')).toHaveCSS('opacity', '0');
      await shot('home');
      await button('Beforelife').click();
      await expect(scene.getByRole('status')).toContainText('Issue threads');
      await button('Afterlife').click();
      await expect(scene.getByRole('status')).toContainText('license');
      await button('Compare').click();
      await expect(scene.getByRole('status')).toContainText('Inconclusive');
      await button('Close evidence').click();
      const doc = button('Recurring complaints');
      if (width === 390) await doc.tap();
      else {
        await doc.hover();
        await expect(doc.locator('span')).toBeVisible();
        await doc.press('Enter');
      }
      await expect(scene.getByRole('status')).toContainText(
        'Recurring complaints',
      );
      await shot('detail');
      await button('Close evidence').click();
      await button('Run investigation from core').click();
      await expect(scene).toHaveAttribute('data-phase', '0');
      await scene.locator('summary').click();
      await scene.locator('select').selectOption('1');
      await expect(scene).toHaveAttribute('data-phase', '-1');
      for (const [i, recommendation] of [
        'BUILD',
        'REVIVE',
        'INCONCLUSIVE',
      ].entries()) {
        if (i) await scene.locator('summary').click();
        await scene.locator('select').selectOption(String(i));
        await button('Run Investigation').click();
        if (i === 0) {
          await at(0.36);
          await expect(scene).toHaveAttribute('data-active', 'false');
          await at(0);
        }
        await expect(scene.locator('.case-result strong')).toHaveText(
          recommendation,
          { timeout: 12000 },
        );
      }
      await shot('result');
      await button('Replay').click();
      await button('Reset').click();
      await expect(scene.locator('.case-result')).toHaveCount(0);
      await button('Afterlife').click();
      for (const p of [0.32, 0.53, 0.71, 0.81, 0.94, 1]) {
        await at(p);
        await shot('stage-' + Math.round(p * 100));
        if (p >= 0.53 && p <= 0.81)
          await expect(page.locator('.traveler')).not.toHaveCSS('opacity', '0');
        if (p === 0.81) {
          const ember = (await page.locator('.traveler').boundingBox())!;
          const light = (await page.locator('.closing .light').boundingBox())!;
          expect(
            Math.hypot(
              ember.x + ember.width / 2 - light.x - light.width / 2,
              ember.y + ember.height / 2 - light.y - light.height / 2,
            ),
          ).toBeLessThan(4);
        }
      }
      await expect(page.locator('.closing small')).toHaveCSS('opacity', '1');
      await at(0.62);
      await at(0);
      await expect(button('Afterlife')).toHaveAttribute('aria-pressed', 'true');
      await expect(scene.locator('.case-art')).toHaveCSS('opacity', '1');
      if (width === 1440)
        await page.locator('.topbar a[href="#contact"]:visible').click();
      else await page.goto('/#contact');
      await expect(page.locator('.closing small')).toHaveCSS('opacity', '1');
      await page.reload();
      await expect(page.locator('.closing small')).toHaveCSS('opacity', '1');
      await expect(page.locator('.closing a').first()).toBeInViewport();
      await page.locator('.closing a').first().click({ trial: true });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/#re-exist');
      await button('Run Investigation').click();
      await expect(scene.locator('.case-result strong')).toHaveText(
        'INCONCLUSIVE',
      );
      expect(errors).toEqual([]);
      await context.close();
    },
  );
}
