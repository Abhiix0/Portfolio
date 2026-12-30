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
  await expect(page.locator('dialog[aria-label="Navigation"]')).toBeHidden();
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
});

import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(
    result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
}
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1366, 768],
  [1440, 900],
  [1480, 800],
  [1920, 1080],
  [639, 360],
]) {
  test('layout ' + width, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.setViewportSize({ width, height });
    await page.goto('/#spawn');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#spawn h2')).toBeInViewport();
    for (const id of ['spawn', 'havoc', 're-exist']) {
      const section = page.locator('#' + id);
      await section.locator('summary').press('Enter');
      await expect(section.getByText('Read the source')).toBeVisible();
      await section.locator('.links a').first().scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    expect(
      await page.evaluate(() => {
        const ids = Array.from(document.querySelectorAll('[id]'), (e) => e.id);
        return ids.length - new Set(ids).size;
      }),
    ).toBe(0);
    expect(errors).toEqual([]);
  });
}
test('menu isolation, touch and live motion preference', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByLabel('Open navigation menu').tap();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('dialog[aria-label="Navigation"]')).toHaveJSProperty('open', true);
  await audit(page);
  await page.locator('dialog[aria-label="Navigation"]').getByText('Work').tap();
  await expect(page).toHaveURL(/#projects$/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.still')).toHaveCount(1);
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === 'running')
          .length,
    ),
  ).toBe(0);
  for (const width of [639, 640, 767, 768])
    await page.setViewportSize({ width, height: 450 });
  await context.close();
});
test('demos, notes and accessibility', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const click = async (name: string) =>
    page.getByRole('button', { name, exact: true }).click();
  for (const notes of await page.locator('summary').all()) await notes.click();
  await audit(page);
  for (const name of ['Inspect', 'Onboard', 'Diagnose', 'Doctor', 'Create']) {
    await click(name);
    await expect(page.locator('.consoleArt strong')).toContainText(
      'spawn ' + name.toLowerCase(),
    );
    await audit(page);
  }
  await click('Create');
  for (const label of ['Fragile', 'With fallback']) {
    await click(label);
    for (const action of [
      'Inject timeout →',
      'Observe response →',
      'Recover →',
    ]) {
      await click(action);
      await audit(page);
    }
    await expect(page.locator('.log')).toContainText(
      label === 'Fragile' ? 'request failed' : 'cached data',
    );
    await click('Reset');
  }
  for (const name of ['Beforelife', 'Afterlife', 'Compare']) {
    await click(name);
    await expect(
      page.getByRole('button', { name, exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await audit(page);
  }
});
test('denied audio, clipboard and missing images', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.route(/\.(webp|png)$/, (r) => r.abort());
  await page.goto('/');
  await page.getByText('Listen', { exact: true }).click();
  await expect(page.getByText(/Audio unavailable/)).toBeVisible();
  await page.goto('/#spawn');
  await page.getByRole('button', { name: 'Copy installation command' }).click();
  await expect(page.getByText(/Copy unavailable/)).toBeVisible();
  await expect(page.locator('.skill')).toHaveCount(7);
});
test('chapter history and copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#havoc');
  await page.reload();
  await expect(page.locator('#havoc h2')).toBeInViewport();
  await page.locator('#havoc summary').click();
  await page.locator('#havoc a[href="#re-exist"]').click();
  await page.goBack();
  await expect(page.locator('#havoc h2')).toBeInViewport();
  await page.goForward();
  await expect(page.locator('#re-exist h2')).toBeInViewport();
  await page.goto('/#spawn');
  await page.getByRole('button', { name: 'Copy installation command' }).click();
  await expect(page.getByText('Copied', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'pip install spawnio',
  );
});

test('audio stays user initiated and can pause away from hero', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
  const button = page.locator('.listen');
  await button.click();
  await expect(button).toHaveText('Pause', { timeout: 15000 });
  await button.click();
  await button.click();
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.getByLabel('Pause ambience').click();
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
});

test('manual choices survive motion changes and reverse scrolling', async ({
  page,
}) => {
  await page.goto('/#re-exist');
  await expect(page.locator('#re-exist h2')).toBeInViewport();
  const choice = page.getByRole('button', { name: 'Afterlife', exact: true });
  await page.locator('#re-exist summary').click();
  await choice.click();
  await page.getByRole('button', { name: 'Pause motion' }).press('Enter');
  await page.evaluate(() => scrollTo(0, 0));
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'Resume motion' }).press('Enter');
  await page.locator('#re-exist').scrollIntoViewIfNeeded();
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.streams svg > g')).toHaveCount(2);
  await expect(page.locator('#re-exist [role=status]')).toContainText(
    'dormant',
  );
});

test('switching policy preserves the observed run', async ({ page }) => {
  await page.goto('/#havoc');
  await page.locator('#havoc summary').click();
  for (const name of [
    'Inject timeout →',
    'Observe response →',
    'Recover →',
  ]) {
    await page.getByRole('button', { name, exact: true }).press('Enter');
  }
  await expect(page.getByRole('button', { name: 'Reset' })).toBeFocused();
  await page.getByRole('button', { name: 'With fallback' }).click();
  await expect(page.locator('.prior')).toContainText(
    'request failed → recovered',
  );
  await expect(page.locator('.service')).toContainText('Live result');
  await expect(page.locator('.log')).not.toContainText('cached data');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('.prior')).toHaveCount(0);
});

test('evidence begins with demand and ends with a qualified decision', async ({
  page,
}) => {
  await page.goto('/#re-exist');
  await page.locator('#re-exist summary').click();
  const result = page.locator('#re-exist [role=status]');
  await expect(result).toContainText('Issue threads');
  await page.getByRole('button', { name: 'Afterlife', exact: true }).click();
  await expect(result).toContainText('license');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(result).toContainText('Inconclusive');
});
test('static chapters retain their content and load both environmental plates', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#spawn');
  await page.getByRole('button', { name: 'Onboard', exact: true }).click();
  await page.getByRole('button', { name: 'Next file' }).click();
  await expect(page.locator('.spawn-result')).toContainText('api/routes/health.py');
  await expect(page.locator('.bridge').first()).toHaveCSS('opacity', '0');
  for (const image of ['.study', '.lantern']) {
    const art = page.locator(image);
    await art.scrollIntoViewIfNeeded();
    await expect
      .poll(() => art.evaluate((e: HTMLImageElement) => e.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.skill')).toHaveCount(7);
});

test('cinematic scenes and stack disclosure', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.scene')).toHaveCount(7);
  await expect(page.locator('.stack li')).toHaveCount(6);
  await expect(page.locator('.skill').first()).toBeHidden();
  await page.locator('.stack-trigger').press('Enter');
  await expect(page.locator('.skill').last()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.stack-modal')).toBeHidden();
  await expect(page.locator('.branch')).toHaveCount(9);
  for (const image of await page.locator('.scene picture img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain('-mobile.webp');
  }
});
