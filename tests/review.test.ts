import { describe, it, expect } from 'vitest';
import { recordRecall, reviewCards } from '@/lib/review';
import { starter } from '@/lib/starter';
import { meaning } from '@/lib/topics';
import { picture } from '@/lib/pictures';

const items = starter().items;
const day = 86400000;
describe('short review', () => {
  it('spaces successful recalls and resets the interval on a miss', () => {
    let progress = recordRecall([], items[0].id, true, 100);
    expect(progress[0].due).toBe(day + 100);
    progress = recordRecall(progress, items[0].id, true, day + 100);
    expect(progress[0].due).toBe(4 * day + 100);
    progress = recordRecall(progress, items[0].id, false, 4 * day + 100);
    expect(progress).toEqual([
      expect.objectContaining({ run: 0, correct: 2, attempts: 3, due: 4 * day + 100 }),
    ]);
  });
  it('prioritizes missed and due cards and skips duplicate readings', () => {
    let progress = recordRecall([], items[0].id, true, 0);
    progress = recordRecall(progress, items[1].id, false, 1);
    progress = recordRecall(progress, items[2].id, true, 2);
    const cards = reviewCards(items, progress, day);
    expect(cards).toHaveLength(5);
    expect(cards.slice(0, 2)).toEqual([items[1], items[0]]);
    expect(cards).not.toContain(items[2]);
    expect(
      reviewCards([items[0], { ...items[0], korean: items[0].korean + '.' }], [], 1),
    ).toHaveLength(1);
  });
  it('clarifies first-person references while preserving the original question', () => {
    expect(meaning({ korean: '저는 형이 있어요.', english: 'I have an older brother.' })).toContain(
      'Male speaker',
    );
    expect(
      meaning({ korean: '저는 언니가 있어요.', english: 'I have an older sister.' }),
    ).toContain('Female speaker');
    expect(meaning({ korean: '형이 있어요?', english: 'Do you have an older brother?' })).toBe(
      'Do you have an older brother?',
    );
    expect(picture({ korean: '여동생', english: 'Younger sister' }, 'Family')).toBe('girl');
    expect(picture({ korean: '언니', english: 'Older sister' }, 'Family')).toBe('sister');
  });
});
