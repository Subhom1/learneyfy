import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { backupSchema } from '@/lib/model';
import { starter } from '@/lib/starter';
import { readWorkbook, withWorkbook } from '@/lib/workbook';
import { inferTopic, pronunciation, topicInfo } from '@/lib/topics';
import { prepareNotes } from '@/lib/intake';
import { importNotes } from '@/lib/storage';
import { lessonAdditions } from '@/lib/lesson-additions';
import lessonAudio from '@/lib/lesson-audio.json';

const short = `1. First (첫째)
Vocabulary
물 — Mul — Water
2. Second (둘째)
Speaking Practice
1. 물 주세요.
Mul ju-se-yo.
Water, please.
물 — Mul — Water
Note: Keep this reminder.`;

describe('numbered class lessons', () => {
  it('places every new class entry into the intended topic', () => {
    const items = readWorkbook(lessonAdditions);
    expect(items).toHaveLength(85);
    expect(Object.entries(Object.groupBy(items, (item) => item.chapter)).map(([chapter, entries]) => [chapter, entries?.length ?? 0])).toEqual([
      ['Days of the week and time', 43],
      ['Festivals and special occasions', 5],
      ['Numbers and age', 37],
    ]);
    for (const day of ['월', '화', '수', '목', '금', '토', '일']) {
      expect(items.some((item) => item.korean.startsWith(day + '요일에 어땠어요?'))).toBe(true);
      expect(items.some((item) => item.korean.startsWith(day + '요일에 뭐 해요?'))).toBe(true);
      expect(items.some((item) => item.korean.startsWith('저는 ' + day + '요일을 좋아해요.'))).toBe(true);
    }
    expect(items.filter((item) => /^\d+,/.test(item.english))).toHaveLength(30);
    expect(items.find((item) => item.korean === '저는 스물 살입니다.')?.explanation).toContain('스무 살');
    expect(items.some((item) => item.korean === '친구야, 주말에 뭐 해?')).toBe(true);
    expect(items.some((item) => item.korean === '안녕, 친구야. 주말에 뭐 해?')).toBe(true);
    expect(items.some((item) => item.korean === '보신각에서 종을 칩니다.')).toBe(true);
    expect(items.filter((item) => !Object.hasOwn(lessonAudio, item.korean))).toEqual([]);
  });

  it('categorizes later notes about age, weekends, and New Year correctly', () => {
    expect(inferTopic('몇 살이에요?', 'How old are you?')).toBe('Numbers and age');
    expect(inferTopic('주말에 뭐 해요?', 'What do you do on the weekend?')).toBe('Days of the week and time');
    expect(inferTopic('새해 전날', "New Year's Eve")).toBe('Festivals and special occasions');
    expect(topicInfo('Shopping').label).toBe('Shopping & clothes');
    expect(topicInfo('Cooking').label).toBe('Cooking & making');
  });

  it('keeps repeated examples in each lesson with the supplied guide and note', () => {
    const items = readWorkbook(short);
    expect(items.map((i) => i.chapter)).toEqual(['First', 'Second', 'Second']);
    expect(items[1]).toMatchObject({ romanization: 'Mul ju-se-yo.', section: 'Speaking Practice' });
    expect(items[2].explanation).toBe('Note: Keep this reminder.');
  });

  it('updates existing sample libraries once and retains personal material on reload', () => {
    const previous = starter();
    const personal = { ...previous.items[0], noteId: 'homework', id: 'mine', bookmarked: true };
    previous.items.push(personal);
    previous.notes.push({
      id: 'homework',
      raw: 'original notes',
      title: 'Mine',
      warnings: [],
      date: '',
    });
    const loaded = backupSchema.parse(withWorkbook(previous, short));
    expect(loaded.items).toHaveLength(4);
    expect(loaded.items.at(-1)).toEqual(personal);
    expect(loaded.notes.at(-1)?.raw).toBe('original notes');
    expect(withWorkbook(loaded, short)).toBe(loaded);
    expect(withWorkbook(loaded, '')).toBe(loaded);
  });

  it.skipIf(!existsSync('class-lessons.txt'))(
    'accounts for every supplied line and teacher pronunciation',
    () => {
      const raw = readFileSync('class-lessons.txt', 'utf8');
      const data = backupSchema.parse(withWorkbook(starter(), raw));
      const { items, chapters } = data;
      expect(items.map((item) => item.excerpt).join('\n')).toEqual(raw.trim());
      expect(chapters.map((c) => items.filter((i) => i.chapter === c.title).length)).toEqual([
        27, 38, 48, 25, 31, 17, 60, 23, 24, 15, 17, 15, 5, 11, 10, 41, 92, 15,
      ]);
      expect(items).toHaveLength(514);
      expect(items.filter((item) => item.romanization)).toHaveLength(494);
      const paste = prepareNotes(raw, []);
      expect(paste.warnings).toEqual([]);
      expect([...paste.groups.values()].flat()).toHaveLength(514);
      const imported = importNotes(
        { ...starter(), items: [] },
        [...paste.groups.values()].flat(),
        raw,
        [],
      );
      expect(imported.items).toHaveLength(514);
      expect(prepareNotes(raw, imported.items).groups.size).toBe(0);
      expect(
        items.filter((i) => i.explanation.includes('note:') || i.explanation.startsWith('Note:')),
      ).toHaveLength(3);
      for (const item of items) {
        expect(pronunciation(item)).toBeTruthy();
        const fields = [
          item.chapterHeading,
          item.section,
          item.korean,
          item.romanization,
          item.english,
          item.explanation,
        ]
          .filter(Boolean)
          .join('\n');
        const normalize = (s: string) =>
          s
            .replace(/^\d+\. /gm, '')
            .replaceAll(' — ', '\n')
            .split('\n')
            .sort();
        expect(normalize(fields)).toEqual(normalize(item.excerpt));
      }
    },
  );
});
