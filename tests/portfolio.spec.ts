import { test, expect } from '@playwright/test';

test.describe('Suraj Singh Portfolio — Automated QA Smoke Suite', () => {
  test('loads cleanly with zero console errors, valid images, and no leaked phone number', async ({ page }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText})`);
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Suraj Singh/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Suraj Singh');

    // Privacy check: phone numbers and WhatsApp links must stay hidden
    const html = await page.content();
    expect(html).not.toMatch(/tel:\+?\d{7,}/i);
    expect(html).not.toMatch(/"telephone"\s*:/i);
    expect(html.toLowerCase()).not.toContain('wa.me/');

    // Ensure all visible images load properly
    const imgCount = await page.locator('img').count();
    expect(imgCount).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < imgCount; i++) {
      const img = page.locator('img').nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBeTruthy();
    }

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('toggles dark/light theme and persists across reload', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.locator('#themeToggle').click();
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.locator('#themeToggle').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('switches About tabs cleanly', async ({ page }) => {
    await page.goto('/#about');
    await page.getByRole('tab', { name: 'Achievements' }).click();
    await expect(page.locator('#panel-achievements')).toBeVisible();

    await page.getByRole('tab', { name: 'Education' }).click();
    await expect(page.locator('#panel-education')).toBeVisible();
    await expect(page.locator('#panel-education')).toContainText('Playwright JS/TS');

    await page.getByRole('tab', { name: 'Overview' }).click();
    await expect(page.locator('#panel-overview')).toBeVisible();
  });

  test('inspects QA Pipeline stages and filters capabilities', async ({ page }) => {
    await page.goto('/#about');
    await page.locator('.pipe-step[data-stage="payment"]').click();
    await expect(page.locator('#pipeStageTitle')).toContainText('Payment Routing');
    await expect(page.locator('#pipeStageTools')).toContainText('Juspay');

    await page.goto('/#services');
    await page.locator('.filter-btn[data-filter="payments"]').click();
    const visibleCaps = page.locator('.cap-card:not(.is-hidden)');
    await expect(visibleCaps).toHaveCount(2);

    await page.locator('.filter-btn[data-filter="all"]').click();
    await expect(page.locator('.cap-card:not(.is-hidden)')).toHaveCount(6);
  });

  test('opens Case Study modal and closes cleanly with Escape', async ({ page }) => {
    await page.goto('/#projects');
    const firstCard = page.locator('.project-card[data-project="vijaysales"]');
    await firstCard.click();

    const modal = page.locator('#caseModal');
    await expect(modal).toBeVisible();
    await expect(page.locator('#modalTitle')).toContainText('Omni-Channel E-Commerce');

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('validates empty Contact form submission and toggles Auto Scroll', async ({ page }) => {
    await page.goto('/#contact');
    await page.locator('#contactForm button[type="submit"]').click();
    await expect(page.locator('#formError')).toBeVisible();

    const autoBtn = page.locator('#autoScrollBtn');
    await expect(autoBtn).toHaveAttribute('aria-pressed', 'false');
    await autoBtn.click();
    await expect(autoBtn).toHaveAttribute('aria-pressed', 'true');
    await autoBtn.click();
    await expect(autoBtn).toHaveAttribute('aria-pressed', 'false');
  });

  test('has no horizontal overflow across desktop and mobile viewports', async ({ page }) => {
    await page.goto('/');
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
  });
});
