import { test, expect, type Page, type Locator, type ConsoleMessage } from '@playwright/test';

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
//
// REPOINT NOTE (Task 8): this file originally targeted the temporary
// token-swatch `app/page.tsx`, which had exactly one Reveal, positioned below
// the fold at 1280x720. Home (which replaced the swatch page) mounts eight
// Reveals, so the old bare `page.getByTestId('reveal')` throws a strict-mode
// violation (it must resolve to exactly one element). Every locator below is
// scoped with `.last()` instead — the CtaBanner Reveal, the final one on the
// page, hundreds of pixels past the fold on any viewport this page is
// designed for. `.last()` is deliberately used over a hardcoded `.nth(7)`: it
// stays correct if a future task inserts another Reveal earlier in the page,
// since "last" is a property of position, not count. All of the ORDER and
// mid-flight sampling guarantees documented above are unchanged by this — the
// scoping only changes *which* Reveal is inspected, not what is asserted
// about it or when.
//
// SABOTAGE-VERIFIED (Task 8): setting `reducedMotion="never"` on
// MotionProvider does NOT fail the "reduced-motion visitor" test below —
// confirmed by temporarily making that exact edit and re-running this file.
// That's not a hole in the repoint: the `[data-reveal] { transform: none
// !important }` rule in app/globals.css (see its comment block) enforces
// transform:none from the *browser's* prefers-reduced-motion media feature
// directly, completely independent of React/MotionConfig state, and
// `!important` in an author stylesheet beats a non-important inline/WAAPI
// transform regardless of what MotionConfig decides. So MotionConfig's own
// setting is not, in fact, load-bearing for this assertion — the CSS rule
// is. The sabotage that DOES fail this test (also verified by temporarily
// commenting out that CSS rule and re-running: the assertion at line ~132
// failed exactly as expected, then the rule was restored) is deleting the
// CSS rule itself, which is precisely what globals.css's own comment already
// says ("deleting this rule fails it"). Repointing this file's locator
// doesn't change any of that; it was true before the repoint too.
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
//
// Takes the already-scoped `reveal` locator rather than re-deriving it from
// `page` internally, so there is exactly one place (the call site) that
// decides which of the eight Reveals on Home is under test.
async function sampleTransform(
  page: Page,
  reveal: Locator,
  { timeoutMs = 450, intervalMs = 20 }: { timeoutMs?: number; intervalMs?: number } = {}
): Promise<string[]> {
  const samples: string[] = [];
  const deadline = Date.now() + timeoutMs;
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

    // Scoped to the last of Home's eight Reveals (the CtaBanner) — see the
    // REPOINT NOTE at the top of this file. It's the final section on the
    // page, so it's reliably below the fold at load, same as the swatch
    // page's single Reveal was.
    const reveal = page.getByTestId('reveal').last();
    await expect(reveal).toBeAttached();

    // Off-screen at load (Home is much taller than the viewport, and this is
    // its last section), so it should still be sitting at its pre-animation
    // opacity.
    await expect(reveal).toHaveCSS('opacity', '0');

    await reveal.scrollIntoViewIfNeeded();

    // Sample FIRST, while the transition would still be in flight. Waiting on
    // opacity:1 before sampling would defeat this assertion entirely: the y
    // tween finishes alongside the fade, settling to y:0 — which serialises as
    // "none" — so every sample would read "none" whether or not the transform
    // had animated. Sampling mid-flight is what gives this teeth against the
    // no-preference case in the sibling test below.
    const samples = await sampleTransform(page, reveal);

    // The transform is "none" for the whole entrance. The authoritative
    // mechanism here is the CSS rule `[data-reveal] { transform: none
    // !important }` inside the prefers-reduced-motion media query in
    // globals.css — Playwright's reducedMotion:'reduce' context makes that
    // query match, and !important beats framer-motion's inline transform.
    //
    // It is specifically NOT MotionConfig that carries this. MotionConfig
    // reducedMotion="user" stops the y value being *tweened*, but it does not
    // stop `initial={{ y: 16 }}` from applying a static 16px offset — so with
    // the CSS rule removed this assertion FAILS even while MotionConfig is
    // untouched (verified by sabotage). The corollary: flipping MotionConfig
    // to reducedMotion="never" does NOT fail this test, because the CSS rule
    // still forces none — that flip is not the regression this guards. The
    // regression this guards is the CSS rule being weakened or deleted, and
    // the initial-offset snap that Reveal shipped once (see Reveal.tsx history)
    // coming back for reduced-motion visitors.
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

    // Scoped to the last of Home's eight Reveals (the CtaBanner) — see the
    // REPOINT NOTE at the top of this file.
    const reveal = page.getByTestId('reveal').last();
    await expect(reveal).toBeAttached();
    await expect(reveal).toHaveCSS('opacity', '0');

    await reveal.scrollIntoViewIfNeeded();

    // Prove an actual transform animation happens (not just an eventual
    // opacity flip) — otherwise a future "fix" that disables motion globally
    // would pass this test undetected. Sample mid-transition and require at
    // least one non-settled transform value.
    const samples = await sampleTransform(page, reveal);
    expect(samples.some((t) => t !== 'none')).toBe(true);

    await expect(reveal).toHaveCSS('opacity', '1', { timeout: 2000 });
    await expect(reveal).toHaveCSS('transform', 'none', { timeout: 2000 });
  });
});
