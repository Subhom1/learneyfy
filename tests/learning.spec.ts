import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Add notes' })).toBeEnabled();
});

test('switches between light and dark across lessons, dialogs, and reloads', async ({ page }) => {
  const darkButton = page.getByRole('button', { name: 'Dark mode' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await darkButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Light mode' })).toBeVisible();
  await page.getByRole('button', { name: /^Family/ }).click();
  await page.getByRole('button', { name: 'Learn Family' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
    'rgb(36, 33, 53)',
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Light mode' })).toBeVisible();
  await page.getByRole('button', { name: 'Light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('browse topics, read a full lesson and finish back at the list', async ({ page }) => {
  const family = page.getByRole('button', { name: /^Family/ });
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await family.click();
  await expect(family).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Eom-ma', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'List', exact: true }).click();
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
  await expect(page.getByRole('button', { name: 'Learn Family' })).toBeVisible();
  await expect(page.getByText('지하철', { exact: true })).toBeVisible();
});

test('jump between sections in a long topic', async ({ page }) => {
  const grammar = page.getByRole('region', { name: 'Grammar' });
  await grammar.getByRole('button', { name: /^Grammar/ }).click();
  const jump = grammar.getByRole('combobox', { name: 'Jump to section in Grammar' });
  const subject = jump.locator('option', { hasText: 'Subject Markers' });
  const subjectIndex = Number(await subject.getAttribute('value'));
  await jump.selectOption({ label: 'Subject Markers' });
  await expect(grammar.locator('.tiles .tile').nth(subjectIndex)).toBeInViewport();
  await grammar.getByRole('button', { name: 'List', exact: true }).click();
  const object = jump.locator('option', { hasText: 'Object Markers' });
  const objectIndex = Number(await object.getAttribute('value'));
  await jump.selectOption({ label: 'Object Markers' });
  await expect(grammar.locator('.entries .entry').nth(objectIndex)).toBeInViewport();
});

test('resume a lesson, keep controls visible, and return to its topic', async ({ page }) => {
  const family = page.getByRole('region', { name: 'Family' });
  await page.setViewportSize({ width: 320, height: 568 });
  await family.getByRole('button', { name: 'Learn Family' }).click();
  const lesson = page.getByRole('dialog');
  await lesson.getByRole('button', { name: 'Next' }).click();
  await lesson.getByRole('button', { name: 'Next' }).click();
  await expect(lesson.locator('.progress')).toContainText('3 / 38');
  const dialogBox = await lesson.boundingBox();
  const footerBox = await lesson.locator('.lesson-footer').boundingBox();
  expect(footerBox!.y + footerBox!.height).toBeLessThanOrEqual(dialogBox!.y + dialogBox!.height + 1);
  await lesson.getByRole('button', { name: 'Back to topic' }).click();
  await expect(lesson).not.toBeVisible();
  await expect(family.getByRole('button', { name: /^Family/ })).toHaveAttribute('aria-expanded', 'true');
  await expect(family.getByRole('button', { name: 'Continue Family at 3 of 38' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await family.getByRole('button', { name: 'Continue Family at 3 of 38' }).click();
  await expect(lesson.locator('.progress')).toContainText('3 / 38');
  await lesson.getByRole('button', { name: 'Start over' }).click();
  await expect(lesson.locator('.progress')).toContainText('1 / 38');
  await lesson.getByRole('button', { name: 'Back to topic' }).click();
  await expect(family.getByRole('button', { name: 'Learn Family' })).toBeVisible();
});

test('find topics and phrases without opening rows automatically', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Find a topic or phrase' });
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await search.fill('bus');
  await expect(page.getByRole('region', { name: 'Transportation' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Greetings' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Work' })).toHaveCount(0);
  await expect(page.locator('.topic-match').first()).toContainText('Bus');
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await search.fill('가족');
  await expect(page.getByRole('region', { name: 'Family' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Transportation' })).toHaveCount(0);
  await search.fill('Eom-ma');
  await expect(page.getByRole('region', { name: 'Family' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.locator('.topics-grid .topic')).toHaveCount(18);
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await page.setViewportSize({ width: 768, height: 900 });
  const grid = page.locator('.topics-grid');
  const [first, second] = await Promise.all([
    grid.locator('.topic').nth(0).boundingBox(),
    grid.locator('.topic').nth(1).boundingBox(),
  ]);
  expect(first!.y).toBe(second!.y);
  await page.setViewportSize({ width: 390, height: 844 });
  const [mobileFirst, mobileSecond] = await Promise.all([
    grid.locator('.topic').nth(0).boundingBox(),
    grid.locator('.topic').nth(1).boundingBox(),
  ]);
  expect(mobileSecond!.y).toBeGreaterThan(mobileFirst!.y);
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

test('related headings join existing topics', async ({ page }) => {
  await page.getByRole('button', { name: 'Add notes' }).click();
  await page.getByRole('textbox', { name: /Paste your/ }).fill(
    '# My Hobby\n저의 취미는 하이킹이에요. — My hobby is hiking.\n# Compliment\n참 잘했어요! — Very good! / You did a great job!',
  );
  await expect(page.getByLabel('Topic for 저의 취미는 하이킹이에요.')).toHaveValue('Hobbies');
  await expect(page.getByLabel('Topic for 참 잘했어요!')).toHaveValue('Greetings');
  await page.getByRole('button', { name: 'Add to lessons' }).click();
  await expect(page.getByRole('region', { name: 'My Hobby' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Compliment' })).toHaveCount(0);
  await page.getByRole('button', { name: /^Hobbies/ }).click();
  await expect(page.getByText('My hobby is hiking.')).toBeVisible();
  await page.getByRole('button', { name: /^Greetings/ }).click();
  await expect(page.getByText('Very good! / You did a great job!')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'My Hobby' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Compliment' })).toHaveCount(0);
});

test('add notes directly to an opened topic', async ({ page }) => {
  const family = page.getByRole('region', { name: 'Family' });
  await family.getByRole('button', { name: /^Family/ }).click();
  await page.setViewportSize({ width: 320, height: 568 });
  expect(
    await family.locator('.sheet-tools').evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
  ).toBe(true);
  await family.getByRole('button', { name: 'Add to Family' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Add to Family' })).toBeVisible();
  await dialog.getByRole('textbox', { name: /Paste your/ }).fill('# Weather\n비 — Rain');
  await expect(dialog.getByText('1 new item for Family')).toBeVisible();
  await expect(dialog.getByLabel('Topic for 비')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Add to lessons' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('region', { name: 'Weather' })).toHaveCount(0);
  await expect(family.getByText('Rain')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Weather' })).toHaveCount(0);
  await family.getByRole('button', { name: /^Family/ }).click();
  await expect(family.getByText('Rain')).toBeVisible();
});

test('long text, touch targets and narrow displays', async ({ page }) => {
  const fits = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('html,dialog,.entry,.row,.toggle')).every(
        (el) => el.scrollWidth <= el.clientWidth + 1,
      ),
    );
  await page.getByRole('button', { name: /^Daily life/ }).click();
  await page.getByRole('button', { name: 'List', exact: true }).click();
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

test('each topic has a complete illustrated sheet, including a playable sibling comparison', async ({
  page,
}) => {
  const topics = page.locator('.topic');
  for (const topic of await topics.all()) {
    await topic.locator('.toggle').click();
    const expected = parseInt(await topic.locator('.topic-title small').innerText());
    await expect(topic.locator('.tile')).toHaveCount(expected);
    for (const selector of ['.picture', 'strong[lang=ko]', '.roman', '.meaning']) {
      await expect(topic.locator('.tile ' + selector)).toHaveCount(expected);
    }
    expect(await topic.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await topic.locator('.toggle').click();
  }
  await page.getByRole('button', { name: /^Family/ }).click();
  const table = page.getByRole('table', { name: 'Older siblings by speaker' });
  await expect(table.getByRole('columnheader')).toHaveText(['Male speaker', 'Female speaker']);
  await expect(table.locator('tbody strong')).toHaveText(['형', '오빠', '누나', '언니']);
  await table.getByRole('button', { name: /형/ }).click();
  await expect(table.getByRole('status')).toHaveText('Recording');
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(table).toBeHidden();
  await page.getByRole('button', { name: 'Cheat sheet' }).click();
  await expect(table).toBeVisible();
});

test('bedtime review hides answers and revisits a miss once, then remembers it', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Bedtime review' }).click();
  const dialog = page.getByRole('dialog');
  const reveal = dialog.getByRole('button', { name: 'Show answer' });
  const answer = dialog.locator('.answer strong');
  let first = '';
  for (let i = 0; i < 5; i++) {
    await expect(answer).toHaveCount(0);
    await reveal.click();
    await expect(answer).toBeVisible();
    if (!i) first = await answer.innerText();
    await dialog.getByRole('button', { name: i ? 'Got it' : 'Again' }).click();
  }
  await expect(dialog).toContainText('Retry 1 / 1');
  await reveal.click();
  await expect(answer).toHaveText(first);
  await dialog.getByRole('button', { name: 'Continue' }).click();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Bedtime review' }).click();
  await reveal.click();
  await expect(answer).toHaveText(first);
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0);
  await page.getByRole('button', { name: /^Transportation/ }).click();
  await page.getByRole('button', { name: 'Review 5' }).click();
  await reveal.click();
  expect(await page.locator('.tile strong').allTextContents()).toContain(await answer.innerText());
});
