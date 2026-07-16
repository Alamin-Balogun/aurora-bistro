import { test, expect } from '@playwright/test';

test('favorite persists across reload', async ({ page }) => {
  await page.goto('/menu');
  const heart = page.getByRole('button', { name: /add truffle pasta to favorites/i });
  await heart.click();
  await expect(page.getByRole('button', { name: /remove truffle pasta from favorites/i })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /remove truffle pasta from favorites/i })).toBeVisible();
});

test('menu is keyboard navigable', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('tab', { name: /starters/i }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /main courses/i })).toBeFocused();
});

// SHOULD (Task 7 carry-forward): tests/unit/favorites-hydration.test.tsx can
// only class-assert the filled heart's colour role (`fill-accent text-accent`)
// because no route rendered a DishCard before this task. Now /menu does. This
// closes the loop with a real computed-style read: the filled heart must
// resolve to accent-text (#8A6D2F in light mode), never the raw accent-fill
// (#C8A96A) — that pairing is 2.10:1 on ivory, under the 3:1 WCAG 1.4.11 bar
// for a graphical control (see lib/contrast.ts, tests/unit/contrast.test.ts).
// Forced to `colorScheme: 'light'` (no stored theme) so the accent-text token
// deterministically resolves to its darkened light-mode value, the same
// mechanism tests/e2e/theme.spec.ts relies on.
test.describe('favorite heart colour (light mode)', () => {
  test.use({ colorScheme: 'light' });

  test('filled heart resolves to accent-text, not raw accent-fill', async ({ page }) => {
    await page.goto('/menu');
    await page.getByRole('button', { name: /add truffle pasta to favorites/i }).click();

    const heartIcon = page
      .getByRole('button', { name: /remove truffle pasta from favorites/i })
      .locator('svg');

    // The icon carries `transition-all` (a 150ms CSS colour transition from
    // the unfilled text-muted state to the filled text-accent state), so a
    // read immediately after the click can land mid-interpolation. Poll
    // until it settles rather than sampling once.
    await expect
      .poll(() => heartIcon.evaluate((el) => getComputedStyle(el).color))
      .toBe('rgb(138, 109, 47)'); // accent-text #8A6D2F, not raw accent-fill #C8A96A (Task 7 Critical)
  });
});
