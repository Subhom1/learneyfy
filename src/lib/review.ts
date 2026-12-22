import { clean, type Item, type Progress } from './model';

import { meaning } from './topics';

const particles = new Map([
  ['은', 'Topic marker'],
  ['는', 'Topic marker'],
  ['이', 'Subject marker'],
  ['가', 'Subject marker'],
  ['을', 'Object marker'],
  ['를', 'Object marker'],
  ['과', '“With”'],
  ['와', '“With”'],
  ['랑', '“With”'],
  ['이랑', '“With”'],
  ['이에요', '“To be”'],
  ['예요', '“To be”'],
]);

export function reviewPrompt(item: Item) {
  const hint = particles.get(item.korean);
  if (hint && /^After a /i.test(item.english)) return hint + ' · ' + item.english;
  return meaning(item);
}

const day = 86_400_000;

// Misses first, then due cards, unseen material, and finally the earliest future reviews.
export function reviewCards(items: Item[], progress: Progress[], now: number) {
  const history = new Map(progress.map((p) => [p.itemId, p]));
  const ranked = items
    .map((item) => {
      const p = history.get(item.id);
      const priority = !p ? 2 : p.due > now ? 3 : p.run === 0 ? 0 : 1;
      return { item, priority, due: p?.due ?? 0, shuffle: Math.random() };
    })
    .sort((a, b) => a.priority - b.priority || a.due - b.due || a.shuffle - b.shuffle);
  const seen = new Set<string>();
  const cards: Item[] = [];
  for (const { item } of ranked) {
    const key = clean(item.korean);
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push(item);
    if (cards.length === 5) break;
  }
  return cards;
}

export function recordRecall(progress: Progress[], itemId: string, ok: boolean, now: number) {
  const prev = progress.find((p) => p.itemId === itemId);
  const level = ok ? Math.min(4, (prev?.level ?? 0) + 1) : 0;
  const interval = [0, 1, 3, 7, 14][level] * day;
  const entry: Progress = {
    itemId,
    level,
    interval,
    last: now,
    due: now + interval,
    run: ok ? (prev?.run ?? 0) + 1 : 0,
    attempts: (prev?.attempts ?? 0) + 1,
    correct: (prev?.correct ?? 0) + Number(ok),
  };
  return [...progress.filter((p) => p.itemId !== itemId), entry];
}
