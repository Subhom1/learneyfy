import { type Data, type Draft } from './model';
import { topicInfo } from './topics';

const chapterHeading = /^\d+\.\s+([A-Za-z].+?)\s+\(([가-힣].*)\)$/;
const grammarRule = /^(\d+\.\d+\. .+?) — (.+)$/;
const hangul = /[가-힣]/;
const annotation = /^(?:Note|Pronunciation note):/;

// In a numbered workbook, repeated examples are intentional. Keep their order
// within each lesson, including in the closing speaking practice.
export function readWorkbook(raw: string): Draft[] {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^\* /, ''))
    .filter(Boolean);
  const items: Draft[] = [];
  let chapter = '';
  let position = 0;
  let heading = '';
  let section: string[] = [];
  let start = 0;
  let grammar = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const title = line.match(chapterHeading);
    if (title) {
      chapter = topicInfo(title[1]).chapter;
      position = 0;
      heading = line;
      grammar = false;
      continue;
    }
    const rule = line.match(grammarRule);
    const next = lines[i + 1] ?? '';
    const pattern = line.includes(' + ');
    const translatedPattern = pattern && next.includes(' + ') && !hangul.test(next);
    if (!hangul.test(line) || (pattern && !translatedPattern)) {
      section.push(line);
      if (line === 'Grammar') grammar = true;
      continue;
    }

    let korean = line.replace(/^\d+\.\s+/, '');
    let english = '';
    let romanization = '';
    let explanation = '';
    let type: Draft['type'] = 'vocabulary';
    if (rule) {
      type = 'grammar';
      korean = rule[2];
      english = rule[1];
      if (next.startsWith('Used to ') || next.includes(' + ')) explanation = lines[++i];
    } else if (line.includes(' — ')) {
      const fields = line.split(' — ');
      korean = fields[0];
      if (fields.length === 3) romanization = fields[1];
      english = fields.at(-1)!;
      type = korean.endsWith('?') ? 'question' : /[.!]$/.test(korean) ? 'sentence' : 'vocabulary';
    } else {
      type = grammar ? 'grammar' : korean.endsWith('?') ? 'question' : 'sentence';
      if (!next.includes(' + ')) romanization = lines[++i];
      english = lines[++i];
    }
    if (!chapter || !english || hangul.test(english) || hangul.test(romanization)) {
      throw new Error('Incomplete workbook entry near line ' + (start + 1));
    }
    if (annotation.test(lines[i + 1] ?? '')) explanation = lines[++i];
    items.push({
      chapter,
      type,
      korean,
      romanization,
      english,
      explanation,
      alternatives: [],
      chapterPosition: ++position,
      chapterHeading: heading || undefined,
      section: section.join('\n') || undefined,
      excerpt: lines.slice(start, i + 1).join('\n'),
    });
    start = i + 1;
    heading = '';
    section = [];
  }
  if (start !== lines.length || !items.length) throw new Error('Incomplete workbook ending');
  return items;
}

const notebookId = 'class-workbook';

export function pastedWorkbook(raw: string) {
  if (!chapterHeading.test(raw.trimStart().split(/\r?\n/, 1)[0])) return;
  try {
    return readWorkbook(raw);
  } catch {
    // Incomplete pastes and other formats go through the general note parser.
    return;
  }
}

export function withWorkbook(previous: Data, raw: string): Data {
  if (!raw || previous.notes.some((note) => note.id === notebookId && note.raw === raw))
    return previous;
  const items = readWorkbook(raw).map((entry, index) => ({
    ...entry,
    id: notebookId + '-' + index,
    noteId: notebookId,
    bookmarked: false,
  }));
  const chapters = Array.from(new Set(items.map((item) => item.chapter)), (title) => ({
    title,
    ko: topicInfo(title).korean,
    icon: '',
  }));
  const replace = new Set(['starter', notebookId]);
  const personal = previous.items.filter((item) => !replace.has(item.noteId));
  const note = { id: notebookId, title: 'Class lessons', date: '', raw, warnings: [] };
  return {
    ...previous,
    items: [...items, ...personal],
    chapters: [
      ...chapters,
      ...previous.chapters.filter((c) => !chapters.some((other) => other.title === c.title)),
    ],
    notes: [note, ...previous.notes.filter((n) => !replace.has(n.id))],
  };
}
