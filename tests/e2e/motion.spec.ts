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
// bug is present. We must listen for the console/page error itself — and we
// must assert on it *before* touching a locator. A structural mismatch can
// leave the original SSR node detached from the DOM once React remounts the
// subtree, so a scroll/locator call reaching that node first throws its own
// "Element is not attached to the DOM" error. Playwright aborts a test at
// its first throw, so a later `expect(errors).toEqual([])` would never run —
// the suite would look green (or fail for the wrong stated reason) without
// the console-listening path ever having been exercised. Hydration warnings
// are logged during the hydration render, but React reports them via a
// recoverable-error callback that fires on a separate scheduler tick, not
// synchronously within the `load` event `page.goto()` awaits — measured at
// roughly 40-200ms after `goto()` resolves. `waitForLoadState('networkidle')`
// gives that tick room to run without an arbitrary sleep: by the time the
// page's own network activity (HMR handshake, RSC payload) has settled, the
// report has always already landed, confirmed by repeated local runs.
//
// The console filter below is intentionally scoped to hydration/mismatch
// wording (React's two hydration warning strings both contain "hydrat"),
// not "any console.error whatsoever" — an unrelated dev-mode warning (HMR,
// some future unrelated warning) would otherwise fail this test under a
// misleading name. `pageerror` (uncaught exceptions) is never filtered:
// React's recoverable-error reporting path (`reportError` /
// `window.onerror`) surfaces hydration failures this way too, and any
// genuinely uncaught error is always relevant regardless of wording.
const HYDRATION_ERROR_PATTERN = /hydrat/i;

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() === 'error' && HYDRATION_ERROR_PATTERN.test(msg.text())) {
      errors.push(msg.text());
    }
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
    await page.waitForLoadState('networkidle');

    // This must run — and fail, by itself — before any locator touches the
    // page. A structural hydration mismatch can detach the very node a
    // locator is about to query, and that throws first, hiding this
    // assertion behind a misleading "not attached to the DOM" failure.
    await test.step('no hydration mismatch was logged during the initial render', () => {
      expect(errors).toEqual([]);
    });

    const reveal = page.getByTestId('reveal');
    await expect(reveal).toBeAttached();

    // Off-screen at load (the swatch page is taller than the viewport), so
    // it should still be sitting at its pre-animation opacity.
    await expect(reveal).toHaveCSS('opacity', '0');

    await reveal.scrollIntoViewIfNeeded();

    // Sample FIRST, while the transition would still be in flight. Waiting on
    // opacity:1 before sampling would defeat this assertion entirely: the y
    // tween finishes alongside the fade, settling to y:0 — which serialises as
    // "none" — so every sample would read "none" whether or not the transform
    // had animated, and the assertion would hold against a Reveal that ignores
    // reduced motion completely. (Verified: with MotionConfig forced to
    // reducedMotion="never", the sample-after-opacity ordering still passed.)
    const samples = await sampleTransform(page);

    // The transform is stripped throughout — MotionConfig's reducedMotion
    // policy snaps positional values instantly rather than tweening them, so
    // it never leaves "none" for a reduced-motion visitor.
    expect(samples.every((t) => t === 'none')).toBe(true);

    // The fade itself is preserved for reduced-motion users.
    await expect(reveal).toHaveCSS('opacity', '1', { timeout: 2000 });
  });
});

test.describe('no-preference visitor', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('reveal still animates (fade + transform) for everyone else', async ({ page }) => {
    const errors = collectErrors(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // See the reduced-motion test above for why this must run (and why the
    // networkidle wait precedes it), and fail on its own, before any
    // locator call.
    await test.step('no hydration mismatch was logged during the initial render', () => {
      expect(errors).toEqual([]);
    });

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
  });
});
