import { test, expect } from '@playwright/test';
test('chapter anchors survive rotation and motion changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#re-exist');
  const title = page.locator('#re-exist-title');
  const chapter = page.locator('#re-exist');
  const aligned = async () =>
    expect
      .poll(() =>
        chapter.evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
      )
      .toBeLessThan(2);
  await aligned();
  await page.setViewportSize({ width: 844, height: 390 });
  await aligned();
  await expect(title).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.still')).toHaveCount(1);
  await expect(title).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await aligned();
  await expect(page.locator('#re-exist header')).toHaveCSS('opacity', '1');
  await page.goto('/#contact');
  await expect(page.locator('.closing small')).toHaveCSS('opacity', '1');
  await page.goBack();
  await aligned();
  await page.goForward();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('interrupted scrubs settle at the selected chapter', async ({ page }) => {
  await page.goto('/#spawn');
  await expect(page.locator('.spawn-tools')).toHaveCSS('opacity', '1');
  await page.evaluate(async () => {
    const start =
      document.querySelector('#spawn')!.getBoundingClientRect().top + scrollY;
    const distance =
      document.querySelector('#havoc')!.getBoundingClientRect().top +
      scrollY -
      start;
    for (const t of [0.75, 1.01, 0.91, 0.2, -0.02, 0.13, 1]) {
      window.scrollTo(0, start + distance * t);
      await new Promise(requestAnimationFrame);
    }
  });
  await expect(page.locator('#havoc .run-controls')).toHaveCSS('opacity', '1');
  await expect(page.locator('#havoc .network')).toHaveCSS('opacity', '1');
  await page
    .getByRole('button', { name: 'Inject Failure' })
    .click({ trial: true });
  await page.goto('/#spawn');
  await expect(page.locator('.tools-exit')).toHaveCSS('opacity', '1');
  await expect(page.locator('.spawn-tools')).toHaveCSS('opacity', '1');
});

test('compact touch layouts keep the diagram and lantern reachable', async ({
  page,
}) => {
  for (const [width, height] of [
    [320, 568],
    [568, 320],
    [360, 800],
    [820, 820],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/#havoc');
    await expect(page.locator('#havoc .network')).toHaveCSS('opacity', '1');
    const bottom = await page
      .locator('.topbar')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    for (const selector of ['#havoc-title', '#havoc .fault']) {
      const top = await page
        .locator(selector)
        .evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(bottom - 1);
    }
    await page.goto('/#contact');
    await expect(page.locator('.lantern-target')).toBeInViewport({
      ratio: 0.99,
    });
  }
});

test('reload restores an intermediate scroll position', async ({ page }) => {
  await page.goto('/');
  await page.locator('#havoc').waitFor({ state: 'attached' });
  const y = await page.evaluate(() => {
    const start =
      document.querySelector('#havoc')!.getBoundingClientRect().top + scrollY;
    scrollTo(0, start + innerHeight * 0.4);
    return scrollY;
  });
  expect(y).toBeGreaterThan(1000);
  await page.reload();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
});

test('static bubbles return with the hero from a deep link', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#contact');
  await expect(page.locator('#contact')).toBeInViewport();
  await page.locator('.topbar > a').click();
  const navHeight = await page
    .locator('.topbar')
    .evaluate((el) => el.getBoundingClientRect().bottom);
  await expect(page.locator('.bubbles')).toHaveCSS(
    'clip-path',
    'inset(' + navHeight + 'px 0px 0px)',
  );
});

test('explicit anchors win over pending and delayed rotation restoration', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#contact');
  const aligned = async (id: string) => {
    await expect(page).toHaveURL(new RegExp('#' + id + '$'));
    await expect
      .poll(() =>
        page
          .locator('#' + id)
          .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
      )
      .toBeLessThan(2);
  };
  await aligned('contact');
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [568, 320],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/#havoc');
    await expect(page.locator('#havoc .network')).toHaveCSS('opacity', '1');
    await expect(page.locator('#havoc .fault')).toHaveCSS('opacity', '1');
    await aligned('havoc');
    await expect(page.locator('.inject')).toBeInViewport();
    await page.goto('/#contact');
    await aligned('contact');
    await expect(page.locator('.closing small')).toHaveCSS('opacity', '1');
  }
  await page.goto('/#havoc');
  await page.setViewportSize({ width: 844, height: 390 });
  await aligned('havoc');
  await expect(page.locator('#havoc .network')).toHaveCSS('opacity', '1');
  await page.goBack();
  await aligned('contact');
  await page.goForward();
  await aligned('havoc');
  await expect(page.locator('.inject')).toBeInViewport();
});

test('direct section URLs reach visible content', async ({ page }) => {
  for (const [id, selector] of [
    ['about', '.stack-trigger'],
    ['projects', '.spawn-tools'],
    ['spawn', '#spawn-title'],
    ['havoc', '.inject'],
    ['re-exist', '.evidence-entry'],
    ['contact', '.begin-again'],
  ]) {
    await page.goto('about:blank');
    await page.goto('/#' + id);
    await expect(page.locator(selector).first()).toBeInViewport();
  }
});
