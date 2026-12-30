import { expect, test } from '@playwright/test';

test('hero respects keyboard and runtime motion preferences', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.topbar nav a')).toHaveText([
    'About',
    'Work',
    'Contact',
  ]);
  await expect(page.locator('.topbar > button, .intro p')).toHaveCount(0);
  const pause = page.getByRole('button', { name: 'Pause motion' });
  await expect(pause).not.toBeInViewport();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(pause).toBeFocused();
  await expect(pause).toBeInViewport();
  await page.keyboard.press('Enter');
  const snapshot = () =>
    page
      .locator('.orb, .living')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('style')));
  await expect(page.locator('.still')).toHaveCount(1);
  const frozen = await snapshot();
  await page.waitForTimeout(200);
  expect(await snapshot()).toEqual(frozen);
  await page.keyboard.press('Enter');
  await expect.poll(snapshot).not.toEqual(frozen);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.still')).toHaveCount(1);
  await expect(page.locator('.cue i')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.living').first()).toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.listener.running')).toBeVisible();
  await page.locator('.cue').click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator('.listener.running')).toHaveCount(0);
});

test('bubble rim meets the resized header and pool stays bounded', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.orb')).toHaveCount(9);
  await page.locator('.topbar').evaluate((el) => (el.style.height = '94px'));
  const contact = await page.waitForFunction(
    () => {
      const nav = document.querySelector('.topbar')!.getBoundingClientRect();
      for (const orb of document.querySelectorAll<HTMLElement>('.orb')) {
        if (
          !Number(orb.style.opacity) ||
          !Number(orb.querySelector('i')!.style.opacity)
        )
          continue;
        const box = orb.getBoundingClientRect();
        return { gap: box.top + box.height * 0.02 - nav.bottom };
      }
    },
    undefined,
    { timeout: 15000 },
  );
  expect(Math.abs((await contact.jsonValue()).gap)).toBeLessThan(1);
  await expect(page.locator('.orb')).toHaveCount(9);
});

test('page visibility pauses and resumes the same bubble pool', async ({
  page,
}) => {
  await page.goto('/');
  const active = page.locator('.listener.running');
  await expect(active).toHaveCount(1);
  // Automation can keep background tabs visible. Exercise the browser event explicitly.
  const visibility = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await visibility(true);
  await expect(active).toHaveCount(0);
  const pool = page.locator('.orb');
  const positions = () =>
    pool.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('style')),
    );
  const frozen = await positions();
  await page.waitForTimeout(220);
  expect(await positions()).toEqual(frozen);
  await visibility(false);
  await expect(active).toHaveCount(1);
  await expect.poll(positions).not.toEqual(frozen);
  await expect(pool).toHaveCount(9);
});
