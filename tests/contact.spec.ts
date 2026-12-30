import { test, expect } from '@playwright/test';
const address = 'abhinavsai039@gmail.com';
for (const width of [1440, 390]) {
  test('Contact finale at ' + width, async ({ browser }, info) => {
    test.setTimeout(100000);
    const mobile = width === 390;
    const context = await browser.newContext({
      viewport: { width, height: mobile ? 844 : 900 },
      hasTouch: mobile,
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/#contact');
    const end = page.locator('.closing');
    const shot = (name: string) =>
      page.screenshot({ path: info.outputPath(name + '.png') });
    await expect(end).toHaveClass(/awake/);
    await expect(end.locator('small')).toHaveCSS('opacity', '1');
    await expect(end.locator('.continuation')).toHaveText(
      'Still breathing. Still building.',
    );
    await expect(end.locator('.talk')).toHaveAttribute(
      'href',
      'mailto:' + address,
    );
    await expect(end.locator('.social')).toHaveText([
      'GitHub',
      'LinkedIn',
      'Email',
    ]);
    await expect(end.locator('.email')).toHaveAttribute(
      'href',
      'mailto:' + address,
    );
    await expect(end.locator('.github')).toHaveAttribute(
      'href',
      'https://github.com/Abhiix0',
    );
    await expect(end.locator('.linkedin')).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/abhiinavsaig',
    );
    await shot('rest');
    const lamp = end.getByRole('button', { name: 'Light the lantern' });
    if (mobile) await lamp.tap();
    else {
      await lamp.focus();
      await lamp.press('Enter');
    }
    await expect(end.locator('.farewell')).toHaveText(
      'Thanks for staying until the end.',
    );
    await expect(end.locator('.farewell')).toHaveCSS('opacity', '1');
    await shot('thanks');
    await end.locator('.talk').focus();
    await expect(end.locator('.talk')).toBeFocused();
    for (const link of await end.locator('.social').all()) {
      await link.focus();
      await expect(link).toBeFocused();
      if (!mobile) await link.hover();
    }
    const copy = end.getByRole('button', { name: 'Copy email address' });
    await copy.click();
    await expect(end.locator('.copy-status')).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      address,
    );
    await expect(end.locator('.copy-status')).toBeEmpty();
    await expect(end.locator('.farewell')).toBeHidden();
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('denied')) },
      });
    });
    await copy.click();
    await expect(end.locator('.copy-status')).toContainText(address);
    await shot('manual');
    const bubble = end.locator('.last-bubble');
    await expect
      .poll(() => bubble.evaluate((e) => Number(getComputedStyle(e).opacity)), {
        timeout: 24000,
      })
      .toBeGreaterThan(0.5);
    await shot('bubble');
    const visibility = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, 'hidden', {
          configurable: true,
          value,
        });
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
    await visibility(true);
    await expect(end).not.toHaveClass(/awake/);
    const paused = await bubble.getAttribute('style');
    await page.waitForTimeout(250);
    expect(await bubble.getAttribute('style')).toBe(paused);
    await visibility(false);
    await expect(end).toHaveClass(/awake/);
    await expect(bubble).toHaveCSS('opacity', '0', { timeout: 12500 });
    const home = end.locator('.begin-again');
    await home.click();
    await expect(page.locator('.return-curtain')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('.return-curtain')).toHaveCount(0);
    if (await page.evaluate(() => scrollY > 0)) await home.press('Enter');
    await expect(page.locator('.listener.running')).toBeInViewport();
    await expect(page.locator('.topbar > a')).toBeFocused();
    await expect(page.locator('.return-curtain')).toHaveCount(0);
    await page.goBack();
    await expect(end).toHaveClass(/awake/);
    await expect(bubble).toHaveCSS('opacity', '0');
    if (mobile) await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#contact');
    await expect(end).not.toHaveClass(/awake/);
    await expect(home).toBeInViewport();
    for (const action of await end.locator('button,a').all())
      await expect(action).toBeInViewport({ ratio: 0.99 });
    await shot('static');
    await home.click();
    await expect(page.locator('.listener')).toBeInViewport();
    await expect(page.locator('.return-curtain')).toHaveCount(0);
    expect(errors).toEqual([]);
    await context.close();
  });
}
