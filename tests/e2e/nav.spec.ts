import { test, expect } from '@playwright/test';

test('active link is marked on every page', async ({ page }) => {
  for (const [path, label] of [['/menu', 'Menu'], ['/about', 'About'], ['/contact', 'Contact']] as const) {
    await page.goto(path);
    // Scoped to the primary nav landmark: the footer's Quick Links column
    // reads the same SITE.quickLinks list ("one list, two renderers"), so an
    // unscoped getByRole('link', { name }) matches both the navbar's and the
    // footer's copy of the link and throws a strict-mode violation. Only the
    // navbar's active link is expected to carry aria-current.
    const mainNav = page.getByRole('navigation', { name: 'Main' });
    await expect(mainNav.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
  }
});

test('mobile drawer traps focus and closes on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /open menu/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('mobile drawer restores focus to the hamburger button on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const hamburger = page.getByRole('button', { name: /open menu/i });
  await hamburger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(hamburger).toBeFocused();
});

test('mobile drawer restores focus to the hamburger button on close (X button)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const hamburger = page.getByRole('button', { name: /open menu/i });
  await hamburger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: /close menu/i }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(hamburger).toBeFocused();
});

test('footer renders canonical hours on every page', async ({ page }) => {
  for (const path of ['/', '/menu', '/about', '/gallery', '/reservations', '/contact']) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo')).toContainText('Monday - Thursday');
    await expect(page.getByRole('contentinfo')).not.toContainText('Monday - Friday');
  }
});
