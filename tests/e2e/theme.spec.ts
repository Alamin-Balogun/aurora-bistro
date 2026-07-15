import { test, expect } from '@playwright/test';

test('theme persists across reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /switch to light theme/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('no dark flash for a light-mode visitor', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aurora-theme', 'light'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
