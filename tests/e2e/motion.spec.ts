import { test, expect, type Page, type ConsoleMessage } from '@playwright/test';

// Regression test for a reproduced bug: Reveal used to branch on
// useReducedMotion() and return a different element type (Fragment vs
// motion.div) depending on that render-time media query result.
// useReducedMotion() resolves synchronously — there's no `window` on the
// server, so SSR always took the motion.div branch — meaning a reduced-motion
// client's very first (hydration) render could disagree with the server,
// producing a structural hydration mismatch. React discards and remounts the
// subtree and logs an error to the console.
//
// Checking only the end state does NOT catch this: React repairs the
// mismatch client-side, so the DOM looks correct afterwards even when the
// bug is present. We must listen for the console/page error itself.

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    errors.push(err.message);
  });
  return errors;
}

// Poll a CSS property on the reveal wrapper for up to `timeoutMs`, collecting
// every observed value. Used instead of a single point-in-time read because
// the 500ms whileInView transition is what we're trying to observe mid-flight
// — a single timed snapshot would be racy across machines.
async function sampleTransform(
  page: Page,
  { timeoutMs = 450, intervalMs = 20 }: { timeoutMs?: number; intervalMs?: number } = {}
): Promise<string[]> {
  const samples: string[] = [];
  const deadline = Date.now() + timeoutMs;
  const reveal = page.getByTestId('reveal');
  while (Date.now() < deadline) {
    samples.push(await reveal.evaluate((el) => getComputedStyle(el).transform));
    await page.waitForTimeout(intervalMs);
  }
  return samples;
}

test.describe('reduced-motion visitor', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('no hydration/console errors, and the fade still reaches full opacity', async ({ page }) => {
    const errors = collectErrors(page);

    await page.goto('/');

    const reveal = page.getByTestId('reveal');
    await expect(reveal).toBeAttached();

    // Off-screen at load (the swatch page is taller than the viewport), so
    // it should still be sitting at its pre-animation opacity.
    await expect(reveal).toHaveCSS('opacity', '0');

    await reveal.scrollIntoViewIfNeeded();

    // The fade is preserved for reduced-motion users.
    await expect(reveal).toHaveCSS('opacity', '1', { timeout: 2000 });

    // The transform is stripped throughout — MotionConfig's reducedMotion
    // policy snaps positional values instantly rather than tweening them, so
    // it never leaves "none" for a reduced-motion visitor.
    const samples = await sampleTransform(page);
    expect(samples.every((t) => t === 'none')).toBe(true);

    expect(errors).toEqual([]);
  });
});

test.describe('no-preference visitor', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('reveal still animates (fade + transform) for everyone else', async ({ page }) => {
    const errors = collectErrors(page);

    await page.goto('/');

    const reveal = page.getByTestId('reveal');
    await expect(reveal).toBeAttached();
    await expect(reveal).toHaveCSS('opacity', '0');

    await reveal.scrollIntoViewIfNeeded();

    // Prove an actual transform animation happens (not just an eventual
    // opacity flip) — otherwise a future "fix" that disables motion globally
    // would pass this test undetected. Sample mid-transition and require at
    // least one non-settled transform value.
    const samples = await sampleTransform(page);
    expect(samples.some((t) => t !== 'none')).toBe(true);

    await expect(reveal).toHaveCSS('opacity', '1', { timeout: 2000 });
    await expect(reveal).toHaveCSS('transform', 'none', { timeout: 2000 });

    expect(errors).toEqual([]);
  });
});
