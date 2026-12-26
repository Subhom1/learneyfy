import { describe, expect, it } from 'vitest';
import { organizeNotes } from '@/lib/intake';
describe('lesson intake', () => {
  it('figures out topics for copied text without headings', () => {
    const drafts = organizeNotes('커피 — Coffee\n기차: Train\n엄마 → Mother', 'Pasted notes').items;
    expect(drafts.map((x) => [x.korean, x.english, x.chapter])).toEqual([
      ['커피', 'Coffee', 'Drinks, coffee and matcha'],
      ['기차', 'Train', 'Transportation and travel'],
      ['엄마', 'Mother', 'Family and relationships'],
    ]);
  });
  it('keeps source headings and an explicit chapter destination', () => {
    expect(organizeNotes('# Weekend notes\n기차 = Train', 'Untitled').items[0].chapter).toBe(
      'Weekend notes',
    );
    expect(
      organizeNotes('# Weekend notes\n기차 = Train', 'Untitled', 'Travel journal').items[0].chapter,
    ).toBe('Travel journal');
  });
  it('keeps untranslated Hangul for review without inventing meanings', () => {
    const result = organizeNotes('오늘 기분이 어때요?', 'Pasted text');
    expect(result.items[0]).toMatchObject({
      korean: '오늘 기분이 어때요?',
      english: '',
      type: 'question',
    });
    expect(result.warnings).not.toHaveLength(0);
  });
  it('reads a copied Markdown table', () => {
    const result = organizeNotes(
      '| Korean | English |\n| --- | --- |\n| 커피 | Coffee |',
      'Web notes',
    );
    expect(result.items).toMatchObject([{ korean: '커피', english: 'Coffee' }]);
  });
  it('places hobby notes and praise under existing topics', () => {
    const headed = organizeNotes(
      '# My Hobby\n저의 취미는 하이킹이에요. — My hobby is hiking.\n# Compliment\n참 잘했어요! — Very good! / You did a great job!',
      'Pasted text',
    );
    expect(headed.items.map((item) => item.chapter)).toEqual([
      'Hobbies and interests',
      'Greetings and introductions',
    ]);
    expect(organizeNotes('참 잘했어요! — Very good!', 'Pasted text').items[0].chapter).toBe(
      'Greetings and introductions',
    );
  });
});

import { existsSync, readFileSync } from 'node:fs';
import { prepareNotes } from '@/lib/intake';
import { pronunciation, topicInfo } from '@/lib/topics';
import { starter } from '@/lib/starter';

describe('topic suggestions', () => {
  it('merges headings, handles parentheses and fills in missing pronunciations', () => {
    const { groups, duplicates } = prepareNotes(
      'Family:\n아빠 - A-ppa - Dad\n삼촌 (Sam-chon) - Uncle\n# 가족\n이모 — Aunt\n# Library\n책 — Book',
      starter().items,
    );
    expect(duplicates).toBe(1);
    expect([...groups.keys()]).toEqual(['Family', 'Library']);
    expect(groups.get('Family')?.map(pronunciation)).toEqual(['Sam-chon', 'imo']);
    expect(groups.get('Family')?.map((item) => item.english)).toEqual(['Uncle', 'Aunt']);
  });
  it('uses mixed topics, explicit new headings, and unrecognized vocabulary', () => {
    const { groups } = prepareNotes(
      '할아버지 → Grandpa\n트럭: Truck\n고양이 = Cat\n산소 — Oxygen\nPottery:\n점토 — Clay',
      [],
    );
    expect([...groups.keys()]).toEqual([
      'Family',
      'Transportation',
      'Animals',
      'Oxygen',
      'Pottery',
    ]);
    expect(topicInfo('transport').label).toBe('Transportation');
  });
  it('flags untranslated text and leaves it out of saved groups', () => {
    const { groups, warnings } = prepareNotes('강아지\n어머니 — Mother', []);
    expect(warnings).toHaveLength(1);
    expect([...groups.keys()]).toEqual(['Family']);
  });
  it.skipIf(!existsSync('initial-korean-notes.txt'))(
    'groups the complete private notebook by its 18 headings',
    () => {
      const { groups } = prepareNotes(readFileSync('initial-korean-notes.txt', 'utf8'), []);
      expect([...groups.keys()]).toHaveLength(18);
      expect([...groups.values()].flat().length).toBeGreaterThan(220);
      expect(groups.get('Family')?.length).toBeGreaterThan(4);
    },
  );
});
