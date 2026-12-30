import { test, expect } from '@playwright/test';
for (const width of [1440, 390]) {
  test(
    'Havoc simulation and evidence handoff ' + width,
    async ({ browser }, info) => {
      test.setTimeout(150000);
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 900 },
        hasTouch: width === 390,
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/#havoc');
      const lab = page.locator('.resilience');
      const shot = async (name: string) =>
        page.screenshot({ path: info.outputPath(name + '.png') });
      const click = async (name: string) =>
        lab.getByRole('button', { name, exact: true }).click({ timeout: 6000 });
      const status = lab.getByRole('status');
      await expect(status).toContainText('preview');
      await expect(lab.locator('.run-controls')).toHaveCSS('opacity', '1');
      await shot('ready');
      const core = lab.locator('.component').nth(1);
      await expect(core).toHaveAttribute('aria-disabled', 'true');
      await lab.locator('select').selectOption('0');
      if (width === 390) await core.tap({ timeout: 5000 });
      else {
        await core.hover();
        await core.press('Enter');
      }
      await expect(lab.locator('.node-tip')).toContainText('Core');
      await expect(core).toHaveAttribute('aria-pressed', 'true');
      await page.mouse.move(0, 0);
      const at = async (p: number) => {
        await page.evaluate((progress) => {
          const start = document
            .querySelector('#havoc')!
            .getBoundingClientRect().top;
          const end = document
            .querySelector('#re-exist')!
            .getBoundingClientRect().top;
          scrollBy(0, start + progress * (end - start));
        }, p);
        await page.waitForTimeout(1450);
      };
      for (const f of width === 390 ? [1] : [0, 1, 2]) {
        await lab.locator('select').selectOption(String(f));
        for (const policy of ['Fragile', 'Resilient']) {
          await click(policy);
          await click('Inject Failure');
          await expect(lab).toHaveAttribute('data-broken', 'true');
          await expect(lab.locator('.crack').first()).not.toHaveCSS(
            'opacity',
            '0',
          );
          if (f === 1 && policy === 'Fragile') {
            await shot('broken');
            await at(0.52);
            await expect(lab).toHaveAttribute('data-active', 'false');
            await at(0);
          }
          await expect(status).toContainText(
            policy === 'Fragile' ? 'Workload failed' : 'Workload passed',
            { timeout: 9000 },
          );
          await expect(status).toContainText('Cleanup verified');
        }
      }
      await click('Replay');
      await click('Reset');
      await expect(lab.locator('.prior')).toHaveCount(0);
      await click('Resilient');
      await lab.locator('summary').click();
      await lab.locator('input').check();
      await lab.locator('summary').click();
      await click('Inject Failure');
      await expect(status).toContainText('Cleanup failed', { timeout: 10000 });
      await expect(status).toContainText('Workload passed');
      await shot('report');
      for (const p of [0.32, 0.55, 0.75, 1]) {
        await at(p);
        await shot('stage-' + Math.round(p * 100));
        expect(Math.abs((await lab.boundingBox())!.y)).toBeLessThan(2);
        if (p === 0.55)
          await expect(lab.locator('.rediscovery g').first()).not.toHaveCSS(
            'opacity',
            '0',
          );
      }
      await expect(page.locator('#re-exist .showcase header')).toHaveCSS(
        'opacity',
        '1',
      );
      await at(0);
      await expect(status).toContainText('Cleanup failed');
      await expect(lab.locator('.room')).toHaveCSS('opacity', '1');
      await page.goto('/#re-exist');
      await page.reload();
      await expect(page.locator('#re-exist h2')).toBeInViewport();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/#havoc');
      await click('Inject Failure');
      await expect(status).toContainText('Recovery successful');
      expect(errors).toEqual([]);
      await context.close();
    },
  );
}
