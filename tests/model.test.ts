import 'fake-indexeddb/auto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { backupSchema, clean, itemKey } from '@/lib/model';
import { parseNotes } from '@/lib/parser';
import { starter } from '@/lib/starter';
import { importNotes, StudyDB } from '@/lib/storage';
describe('note ingestion', () => {
  it('handles numbered bilingual headings, subsections, markdown, inline and multiline notes', () => {
    const p = parseNotes(
      '1. Greetings and Introductions (인사와 자기소개)\nVocabulary\n* 엄마 — Eom-ma — Mum\nSentences: Greetings\n1. 안녕하세요.\nAn-nyeong-ha-se-yo.\nHello.\n# Family\nQuestions\n엄마가 있어요?\nEom-ma-ga i-sseo-yo?\nDo you have a mother?',
    );
    expect(p.items.map((i) => [i.type, i.english, i.chapter])).toEqual([
      ['vocabulary', 'Mum', 'Greetings and Introductions'],
      ['sentence', 'Hello.', 'Greetings and Introductions'],
      ['question', 'Do you have a mother?', 'Family'],
    ]);
  });
  it('surfaces unrecognized lines, flags duplicates, preserves distinct meanings', () => {
    const p = parseNotes(
      'Vocabulary\n눈 — Nun — Eye\n눈 — Nun — Snow\n눈 — Noon — Eye\nNeeds review',
    );
    expect(p.items).toHaveLength(2);
    expect(p.duplicates).toBe(1);
    expect(p.warnings).toHaveLength(1);
  });
  it.skipIf(!existsSync('initial-korean-notes.txt'))(
    'parses the supplied tutor file with all 18 chapters',
    () => {
      const p = parseNotes(readFileSync('initial-korean-notes.txt', 'utf8'), 'Tutor notes');
      const chapters = new Set(p.items.map((x) => x.chapter));
      expect(p.items.length).toBeGreaterThan(220);
      expect(chapters.size).toBe(18);
      expect(
        p.items.some((x) => x.english === 'I am Subhom.' && x.korean === '저는 슈밤이에요.'),
      ).toBe(true);
      expect(p.items.some((x) => x.english === 'I add blueberry syrup to my matcha.')).toBe(true);
    },
  );
});
describe('lesson storage', () => {
  it('opens older saved notebooks with an empty lesson position', () => {
    const old = starter();
    delete (old as Partial<typeof old>).lessonCursors;
    expect(backupSchema.parse(old).lessonCursors).toEqual({});
  });
  it('ignores repeated pairs and preserves different meanings and prior notes', () => {
    const base = starter();
    expect(clean(' 안녕하세요! '.normalize('NFD'))).toBe('안녕하세요');
    const drafts = parseNotes('엄마 — Mom\n눈 — Eye\n눈 — Snow', '# Weekend').items;
    const first = importNotes(base, drafts, 'source', []);
    expect(first.items).toHaveLength(base.items.length + 2);
    expect(itemKey(first.items[0])).toBe(itemKey(base.items[0]));
    expect(first.notes.at(-1)?.raw).toBe('source');
    expect(importNotes(first, drafts, 'source', [])).toEqual(first);
  });
  it('can read a version one notebook and retain older records after an import', async () => {
    const base = starter();
    base.sessions = [{ id: 'one', mode: 'Speaking', at: 10, seconds: 20, answers: [] }];
    base.items[0].bookmarked = true;
    const db = new StudyDB('haru-test');
    await db.state.put({ id: 'study', value: base });
    db.close();
    const reopened = new StudyDB('haru-test');
    const previous = backupSchema.parse((await reopened.state.get('study'))?.value);
    const saved = importNotes(previous, parseNotes('삼촌 — Uncle').items, '삼촌 — Uncle', []);
    expect(saved.sessions).toEqual(base.sessions);
    expect(saved.items[0].bookmarked).toBe(true);
    await reopened.delete();
  });
});
