import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Add notes' })).toBeEnabled();
});

test('browse topics, read a full lesson and finish back at the list', async ({ page }) => {
  const family = page.getByRole('button', { name: /^Family/ });
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await family.click();
  await expect(family).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Eom-ma', { exact: true })).toBeVisible();
  const entries = await page.locator('.entries .entry').evaluateAll((rows) =>
    rows.map((row) =>
      Array.from(row.children)
        .slice(1)
        .map((cell) => cell.textContent!),
    ),
  );
  expect(entries.length).toBeGreaterThanOrEqual(4);
  await family.click();
  await expect(page.getByText('Eom-ma')).not.toBeVisible();
  await page.getByRole('button', { name: /^Transportation/ }).click();
  await expect(page.getByText('지하철', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Learn Family' }).click();
  const lesson = page.getByRole('dialog');
  for (const value of entries[0]) await expect(lesson).toContainText(value);
  await lesson.getByRole('button', { name: 'Next' }).click();
  await expect(lesson).toContainText(entries[1][0]);
  await lesson.getByRole('button', { name: 'Previous' }).click();
  await expect(lesson).toContainText(entries[0][0]);
  for (const [word] of entries.slice(1)) {
    await lesson.getByRole('button', { name: 'Next' }).click();
    await expect(lesson).toContainText(word);
  }
  await lesson.getByRole('button', { name: 'Finish' }).click();
  await expect(lesson).not.toBeVisible();
  await expect(page.getByText('지하철', { exact: true })).toBeVisible();
});

test('paste, categorize, correct and persist across reloads', async ({ page }) => {
  const add = page.getByRole('button', { name: 'Add notes' });
  await add.click();
  const notes = page.getByRole('textbox', { name: /Paste your/ });
  const submit = page.getByRole('button', { name: 'Add to lessons' });
  await notes.fill('감사합니다 — Thank you\n강아지');
  await expect(submit).toBeDisabled();
  await expect(page.getByText(/1 duplicate/)).toBeVisible();
  await expect(page.getByText(/missing meanings/)).toBeVisible();
  await notes.fill(
    '삼촌 (Sam-chon) — Uncle\n고양이 = Cat\n강아지 — Puppy\n# Weekend\n축구 — Soccer',
  );
  await expect(page.getByLabel('Topic for 삼촌')).toHaveValue('Family');
  await expect(page.getByLabel('Topic for 고양이')).toHaveValue('Animals');
  await page.getByLabel('Topic for 축구').fill('Sports');
  await submit.click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  const family = page.getByRole('region', { name: 'Family' });
  await family.getByRole('button', { name: /^Family/ }).click();
  await expect(family.getByText('Uncle')).toBeVisible();
  await expect(family.getByText('Sam-chon')).toBeVisible();
  await page.reload();
  await expect(add).toBeEnabled();
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await family.getByRole('button', { name: /^Family/ }).click();
  await expect(page.getByText('Uncle')).toBeVisible();
  await page.getByRole('button', { name: /^Animals/ }).click();
  await expect(page.getByText('Puppy')).toBeVisible();
  await expect(page.getByText('goyangi', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Learn Sports' }).click();
  await expect(page.getByRole('dialog')).toContainText('Soccer');
  await page.getByRole('button', { name: 'Finish' }).click();
  await family.getByRole('button', { name: /^Family/ }).click();
  await add.click();
  await notes.fill('# animals\n호랑이 - Tiger');
  await submit.click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(family.getByText('Uncle')).toBeVisible();
  await page.getByRole('button', { name: /^Animals/ }).click();
  await expect(page.getByText('Tiger')).toBeVisible();
  await expect(page.getByText('Puppy')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Animals/ })).toHaveCount(1);
});

test('long text, touch targets and narrow displays', async ({ page }) => {
  const fits = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('html,dialog,.entry,.row,.toggle')).every(
        (el) => el.scrollWidth <= el.clientWidth + 1,
      ),
    );
  await page.getByRole('button', { name: /^Daily life/ }).click();
  await expect(page.locator('.entries .phrase').first()).toBeVisible();
  const second = await page.locator('.entries .meaning').nth(1).innerText();
  expect(await fits()).toBe(true);
  await page.getByRole('button', { name: 'Learn Daily life' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('dialog')).toContainText(second);
  expect(await fits()).toBe(true);
  await page.getByRole('button', { name: 'Close' }).click();
  await page.setViewportSize({ width: 320, height: 568 });
  for (const row of await page.locator('.row').all()) {
    const label = await row.locator('.topic-title').boundingBox();
    const button = await row.locator('.learn').boundingBox();
    expect(label!.x + label!.width).toBeLessThan(button!.x);
  }
  expect(await fits()).toBe(true);
});
