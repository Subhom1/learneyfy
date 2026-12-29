import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compactTopicItems } from '@/lib/compact';
import { readWorkbook } from '@/lib/workbook';
import { lessonAdditions } from '@/lib/lesson-additions';

const asItems = (raw: string) =>
  readWorkbook(raw).map((item, index) => ({
    ...item,
    id: String(index),
    noteId: 'class-workbook',
    bookmarked: false,
  }));

describe('study card compaction', () => {
  it('keeps the original source while showing repeated practice lines once', () => {
    const source = asItems(lessonAdditions);
    const days = compactTopicItems(source.filter((item) => item.chapter === 'Days of the week and time'));
    const age = compactTopicItems(source.filter((item) => item.chapter === 'Numbers and age'));
    expect(source).toHaveLength(85);
    expect(days).toHaveLength(36);
    expect(age).toHaveLength(35);
    expect(days.filter((item) => item.korean === '좋았어요.')).toHaveLength(1);
    expect(days.some((item) => item.section === 'Speaking practice: days and activities')).toBe(false);
    expect(age.some((item) => item.section === 'Speaking practice: age')).toBe(false);
  });

  it('keeps a unique grammar explanation beside the earlier example', () => {
    const items = asItems(`1. Family and relationships (가족과 인간관계)
Sentences
저는 여동생이 한 명 있어요.
Jeo-neun yeo-dong-saeng-i han myeong i-sseo-yo.
I have one younger sister.
Grammar
저는 + Family member + 이/가 + Number of people + 있어요.
Example:
저는 여동생이 한 명 있어요.
I + Younger sister + One person + Have.`);
    const compact = compactTopicItems(items);
    expect(compact).toHaveLength(1);
    expect(compact[0].explanation).toContain('Number of people');
    expect(compact[0].explanation).toContain('Younger sister');
    const personal = {
      ...items[0],
      id: 'personal',
      noteId: 'homework',
      chapterPosition: undefined,
      section: undefined,
      korean: '삼촌',
      english: 'Uncle',
    };
    expect(compactTopicItems([...items, personal]).at(-1)?.section).toBeUndefined();
  });

  it('keeps distinct meanings of a homonym', () => {
    const items = asItems(`1. Words (단어)
Vocabulary
배 — Bae — Boat
배 — Bae — Pear`);
    expect(compactTopicItems(items)).toHaveLength(2);
  });

  it.skipIf(!existsSync('class-lessons.txt'))('removes all redundant cards in the complete workbook', () => {
    const all = asItems(readFileSync('class-lessons.txt', 'utf8') + '\n' + lessonAdditions);
    const chapters = Object.groupBy(all, (item) => item.chapter);
    const visible = Object.values(chapters).flatMap((items) => compactTopicItems(items ?? []));
    expect(all).toHaveLength(599);
    expect(visible).toHaveLength(575);
  });
});
