import { expect, test } from '@playwright/test';

test('booking can only be dismissed with the close button and restores focus', async ({ page }) => {
  await page.goto('/');
  const opener = page.locator('.hero-cta');
  await opener.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await page.mouse.click(8, 8);
  await expect(dialog).toBeVisible();

  await page.getByRole('button', { name: 'Close booking' }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('service, date, time, and contact details form a connected booking flow', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero-cta').click();

  await page.locator('.booking-service-option').filter({ hasText: 'Soft Glam' }).click();
  await expect(page.locator('.booking-service-detail h4')).toHaveText('Soft Glam');
  await expect(page.locator('.booking-service-includes')).toContainText('Skin preparation');
  await page.getByRole('button', { name: 'Continue' }).click();

  const availableDate = page.locator('.booking-calendar-day:not(:disabled)').first();
  await expect(availableDate).toBeVisible();
  await availableDate.click();
  const firstTime = page.locator('.booking-time-list button').first();
  await expect(firstTime).toBeVisible();
  await firstTime.click();
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Full Name').fill('Jordan Client');
  await page.getByLabel('Email').fill('jordan@example.com');
  await page.getByRole('button', { name: 'Confirm Request' }).click();

  await expect(page.getByText('Your request is with Kris.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close booking' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Done' })).toHaveCount(0);
});

test('mobile booking uses a full-page shell and horizontal time rail', async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto('/');
  await page.locator('.hero-cta').click();

  const dialog = page.getByRole('dialog');
  const box = await dialog.boundingBox();
  expect(box?.x).toBe(0);
  expect(box?.y).toBe(0);
  expect(Math.round(box?.width ?? 0)).toBe(430);
  expect(Math.round(box?.height ?? 0)).toBe(932);

  await dialog.locator('.booking-service-option').filter({ hasText: 'Special Events' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('.booking-calendar-day:not(:disabled)').first().click();
  await expect(page.locator('.booking-time-list button').first()).toBeVisible();
  await expect(page.locator('.booking-time-list')).toHaveCSS('overflow-x', 'auto');
  await expect(page.locator('.booking-time-list')).toHaveCSS('flex-direction', 'row');
  await page.locator('.booking-time-list button').first().click();
  await page.getByRole('button', { name: 'Continue' }).click();

  const bodyBox = await page.locator('.booking-dialog-body').boundingBox();
  const contactBox = await page.locator('.booking-contact-step').boundingBox();
  expect(bodyBox).not.toBeNull();
  expect(contactBox).not.toBeNull();

  const leftGap = (contactBox?.x ?? 0) - (box?.x ?? 0);
  const rightGap = ((box?.x ?? 0) + (box?.width ?? 0))
    - ((contactBox?.x ?? 0) + (contactBox?.width ?? 0));
  expect(Math.round(bodyBox?.width ?? 0)).toBe(430);
  expect(leftGap).toBeGreaterThan(0);
  expect(rightGap).toBeGreaterThan(0);
  expect(Math.abs(leftGap - rightGap)).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(430);

  const summaryCard = page.locator('.booking-summary-card');
  await expect(summaryCard).toHaveCSS(
    'background-image',
    /service-event\.webp/,
  );
  const summaryBox = await summaryCard.boundingBox();
  expect(summaryBox?.height).toBeGreaterThanOrEqual(300);
  await expect(summaryCard.locator('.booking-summary-card-content')).toBeVisible();
  const overlay = await summaryCard.evaluate(
    (element) => getComputedStyle(element, '::before').backgroundImage,
  );
  expect(overlay).toContain('90deg');
  expect(overlay).toContain('rgba(15, 12, 8, 0.92)');
  expect(overlay).toContain('rgba(15, 12, 8, 0.16)');
});

test('reduced motion keeps reveal content visible and untransformed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const reveal = page.locator('[data-reveal]').first();
  await expect(reveal).toBeVisible();
  await expect(reveal).toHaveCSS('transform', 'none');
  await expect(reveal).toHaveCSS('visibility', 'visible');
});

test('hero uses a dark-to-clear vertical overlay only on mobile', async ({ page }) => {
  const overlay = page.locator('.hero-overlay');

  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto('/');
  const mobileBackground = await overlay.evaluate(
    (element) => getComputedStyle(element).backgroundImage,
  );
  const alphaStops = Array.from(mobileBackground.matchAll(/rgba\(15, 10, 7, ([\d.]+)\)/g))
    .map((match) => Number(match[1]));
  expect(alphaStops).toHaveLength(4);
  expect(alphaStops[0]).toBeGreaterThan(alphaStops[1]);
  expect(alphaStops[1]).toBeGreaterThan(alphaStops[2]);
  expect(alphaStops[2]).toBeGreaterThan(alphaStops[3]);
  expect(mobileBackground).not.toContain('), linear-gradient(');

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect
    .poll(() => overlay.evaluate((element) => getComputedStyle(element).backgroundImage))
    .toContain('), linear-gradient(');
});
