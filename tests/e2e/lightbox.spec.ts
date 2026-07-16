import { test, expect } from '@playwright/test';

test('lightbox opens, navigates by keyboard, and restores focus', async ({ page }) => {
  await page.goto('/gallery');
  const first = page.getByRole('button', { name: /view /i }).first();
  await first.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test('filter narrows the grid', async ({ page }) => {
  await page.goto('/gallery');
  const all = await page.getByRole('button', { name: /view /i }).count();
  await page.getByRole('button', { name: /^drinks$/i }).click();
  await expect
    .poll(() => page.getByRole('button', { name: /view /i }).count())
    .toBeLessThan(all);
});
