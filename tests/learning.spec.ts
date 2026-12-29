import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Add notes' })).toBeEnabled();
});

test('opens focused topic sections with every new lesson area', async ({ page }) => {
  await expect(page.locator('.topic-detail')).toHaveCount(0);
  await expect(page.locator('.topics-grid .topic-card')).toHaveCount(19);
  await page.getByRole('button', { name: 'Open Days & time' }).click();
  await expect(page.getByRole('heading', { name: 'Days & time' })).toBeVisible();
  const tabs = page.getByRole('tab');
  await expect(tabs.filter({ hasText: 'How was your day?' })).toBeVisible();
  await tabs.filter({ hasText: 'Weekend homework' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('친구야, 주말에 뭐 해?');
  await page.getByRole('button', { name: 'All topics' }).click();
  await page.getByRole('button', { name: 'Open Celebrations' }).click();
  await page.getByRole('tab', { name: /^New Year's Eve / }).click();
  await expect(page.getByRole('tabpanel')).toContainText('보신각에서 종을 칩니다.');
  await page.getByRole('button', { name: 'All topics' }).click();
  await page.getByRole('button', { name: 'Open Numbers & age' }).click();
  await expect(page.getByRole('tab')).toHaveCount(4);
  await expect(page.getByRole('tab', { name: /Speaking practice: age/ })).toHaveCount(0);
  await page.getByRole('tab').filter({ hasText: "Asking someone's age" }).click();
  await expect(page.getByRole('tabpanel')).toContainText('저는 스무 살입니다.');
  await page.getByRole('button', { name: 'All topics' }).click();
  await page.getByRole('button', { name: 'Open Grammar' }).click();
  await page.getByRole('tab', { name: 'Pronouns 5' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('그녀는');
});

test('search, learn, resume and add notes inside a topic', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Find a topic or phrase' });
  await search.fill('bus');
  await expect(page.getByRole('button', { name: 'Open Transportation' })).toBeVisible();
  await search.fill('스무 살');
  await page.getByRole('button', { name: 'Open Numbers & age' }).click();
  await expect(page.getByRole('tab', { name: /Asking someone's age/ })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'All topics' }).click();
  await search.fill('가족');
  await page.getByRole('button', { name: 'Open Family' }).click();
  const detail = page.locator('.topic-detail');
  await detail.getByRole('button', { name: 'Start learning' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Next' }).click();
  await expect(dialog.locator('.progress')).toContainText('2 / 37');
  await dialog.getByRole('button', { name: 'Back to topic' }).click();
  await expect(detail.getByRole('button', { name: 'Continue learning' })).toBeVisible();
  await detail.getByRole('button', { name: 'Add notes' }).click();
  await dialog.getByRole('textbox', { name: /Paste your/ }).fill('삼촌 — Uncle');
  await dialog.getByRole('button', { name: 'Add to lessons' }).click();
  await expect(page.getByRole('tab', { name: 'My notes 1' })).toHaveAttribute('aria-selected', 'true');
  await expect(detail).toContainText('Uncle');
  await page.reload();
  await page.getByRole('button', { name: 'Open Family' }).click();
  await page.getByRole('tab', { name: 'My notes 1' }).click();
  await expect(page.locator('.topic-detail')).toContainText('Uncle');
});

test('mobile and tablet cards stay within the viewport', async ({ page }) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 760 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    expect(overflow).toBe(false);
    const cards = page.locator('.topics-grid .topic-card');
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(width < 700 ? second!.y > first!.y : second!.y === first!.y).toBe(true);
  }
  await page.getByRole('button', { name: 'Open Numbers & age' }).click();
  await expect(page.getByRole('tab')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
});

test('dark mode and bedtime review remain available', async ({ page }) => {
  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Bedtime review' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
