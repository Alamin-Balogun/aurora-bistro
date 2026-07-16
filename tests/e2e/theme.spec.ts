import { test, expect } from '@playwright/test';

test.describe('known baseline: dark OS preference', () => {
  test.use({ colorScheme: 'dark' });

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
});

test.describe('light OS preference', () => {
  test.use({ colorScheme: 'light' });

  test('falls back to OS preference when nothing is stored', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('stored theme wins over OS preference', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('aurora-theme', 'dark'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
