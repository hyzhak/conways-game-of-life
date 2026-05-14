import { test, expect } from '@playwright/test';

test('has title and UI elements', async ({ page }) => {
  await page.goto('http://localhost:5173');

  // Check title
  await expect(page.locator('h1')).toContainText('Biological Life Planet');

  // Check for the play/pause button
  const playButton = page.locator('button').filter({ hasText: '' }).nth(1); // The one with icons
  await expect(playButton).toBeVisible();

  // Check for the canvas
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
});

test('mobile view has UI elements', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:5173');

  await expect(page.locator('h1')).toContainText('Biological Life Planet');
  await expect(page.locator('input[type="range"]')).toBeVisible();
});
