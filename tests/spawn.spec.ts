import { test, expect } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'Spawn interactions and dependency handoff at ' + viewport.width,
    async ({ page, context }, info) => {
      test.setTimeout(90000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.setViewportSize(viewport);
      await page.goto('/#spawn');
      const spawn = page.locator('#spawn');
      const command = (name: string) =>
        spawn.getByRole('button', { name, exact: true });
      const output = spawn.locator('.spawn-result');
      const folder = spawn.locator('[data-index="1"] .glyph');
      const shot = async (name: string) =>
        page.screenshot({ path: info.outputPath(name + '.png') });
      const at = async (p: number) => {
        await spawn.evaluate((el, progress) => {
          const start = el.getBoundingClientRect().top;
          const end = document
            .querySelector('#havoc')!
            .getBoundingClientRect().top;
          scrollBy(0, start + (end - start) * progress);
        }, p);
        await page.waitForTimeout(850);
      };
      await expect(spawn.locator('.spawn-tools')).toHaveCSS('opacity', '1');
      await expect(command('Doctor')).toBeInViewport();
      await shot('initial');
      await spawn.locator('h2').hover();
      await expect
        .poll(() =>
          spawn
            .locator('h2')
            .evaluate((e) => getComputedStyle(e, '::after').animationName),
        )
        .toBe('spawn-sweep');
      await spawn
        .getByRole('button', { name: 'Copy installation command' })
        .click();
      await expect(spawn.getByRole('status')).toHaveText('Copied');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        'pip install spawnio',
      );
      await expect(spawn.locator('.repos a')).toHaveCount(4);
      await command('Create').click();
      await expect(output).toContainText('created');
      await command('Inspect').click();
      await expect(output).toContainText('main.py');
      await command('Diagnose').click();
      await expect(output).toContainText('Missing .env');
      await command('Doctor').click();
      await expect(output).toContainText('Suggested');
      await command('Apply to example').click();
      await expect(output).toContainText('Example repaired');
      await command('Onboard').click();
      await expect(output).toContainText('main.py');
      await command('Next file').click();
      await expect(output).toContainText('health.py');
      await command('Inspect').click();
      await folder.hover();
      await expect(output).toContainText('Application entry');
      await expect(spawn.locator('[data-related="yes"]')).toHaveCount(2);
      await folder.click();
      await expect(folder).toHaveAttribute('aria-expanded', 'true');
      await folder.press('Space');
      await expect(folder).toHaveAttribute('aria-expanded', 'false');
      await folder.press('Enter');
      await expect(folder).toHaveAttribute('aria-expanded', 'true');
      await page.waitForTimeout(450);
      await shot('folder');
      await page.mouse.move(4, 4);
      let path = '';
      for (const p of [0.32, 0.54, 0.66, 0.76, 0.84, 0.925, 1]) {
        await at(p);
        await shot('stage-' + Math.round(p * 1000));
        if (p >= 0.66 && p <= 0.84) {
          const shape = spawn.locator('.morph-node').first();
          await expect(spawn.locator('.topology')).toHaveCSS('opacity', '1');
          const d = await shape.getAttribute('d');
          expect(d).toBeTruthy();
          expect(d).not.toEqual(path);
          path = d!;
          expect(d).not.toContain('NaN');
        }
      }
      await expect(page.locator('.fault')).toHaveCSS('opacity', '1');
      await expect(page.locator('#havoc h2')).toBeInViewport();
      for (const p of [0.74, 0.42, 0]) await at(p);
      await expect(folder).toHaveAttribute('aria-expanded', 'true');
      await expect(command('Inspect')).toHaveAttribute('aria-pressed', 'true');
      await expect(spawn.locator('.directory-tree')).toHaveCSS('opacity', '1');
      await page.goto('/#havoc');
      await page.reload();
      await expect(page.locator('#havoc .showcase header')).toHaveCSS(
        'opacity',
        '1',
      );
      await page.locator('#havoc summary').click();
      await expect(
        page.getByRole('button', { name: /^Inject timeout/ }),
      ).toBeVisible();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/#spawn');
      await expect(page.locator('.work')).not.toHaveClass(/handoff/);
      await command('Diagnose').click();
      await expect(output).toContainText('Missing .env');
      expect(errors).toEqual([]);
    },
  );
}

test('touch folder exploration', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/#spawn');
  const folder = page.locator('.directory[data-index="5"] .glyph');
  await folder.tap();
  await expect(folder).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.spawn-result')).toContainText('HTTP endpoints');
  await folder.tap();
  await expect(folder).toHaveAttribute('aria-expanded', 'false');
  await context.close();
});
