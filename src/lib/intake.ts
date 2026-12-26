import { clean, importKeyFor, type Draft } from './model';
import { pastedWorkbook } from './workbook';
import { parseNotes } from './parser';
import { inferTopic, topicInfo } from './topics';

const hangul = /[가-힣ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/u;
const latin = /[A-Za-z]/;
const separator = /\s*(?:[—–|→:=＝]|\s-\s|\t+)\s*/;

function normalizeLine(raw: string, index: number, lines: string[], numbered: boolean) {
  const line = raw
    .trim()
    .replace(/^\|+|\|+$/g, '')
    .trim()
    .replace(/\*\*/g, '');
  if (/^[-:| ]+$/.test(line) || /^korean\s*\|.*english/i.test(line)) return '';
  if (!line || /^\d+\.\d+\./.test(line)) return line;
  const heading = line
    .replace(/^(?:#+\s*|\d+[.)]\s*)/, '')
    .replace(/:$/, '')
    .trim();
  const bilingual = heading.match(/^([A-Za-z][^()]+?)\s+\(([가-힣][^)]*)\)$/u);
  if (bilingual) return '# ' + bilingual[1];
  if (
    /^(?:chapter|lesson|unit)\s+\d+|^(?:sentences?|questions?|vocabulary|grammar rules|examples?|note|study notes|sentence structure|pronunciation note|past tense|present tense|speaking practice)\s*(:|$)/i.test(
      heading,
    )
  )
    return line;
  if (line.startsWith('#') || /^\[.+\]$/.test(line)) return '# ' + heading.replace(/^\[|\]$/g, '');
  const next = lines[index + 1]?.trim() ?? '';
  if (
    !numbered &&
    (/^[A-Za-z][\w &'/,-]{0,60}$/.test(heading) || /^[가-힣 ]+$/.test(heading)) &&
    (line.endsWith(':') ||
      (!latin.test(heading) && topicInfo(heading).korean === heading && hangul.test(next)) ||
      (latin.test(heading) &&
        hangul.test(next) &&
        (!index || !lines[index - 1].trim() || separator.test(lines[index - 1]))))
  )
    return '# ' + heading;
  if (!hangul.test(line)) return line;
  const entry = line.replace(/^(?:[-*•]\s+|\d+[.)]\s*)/, '');
  const parenthetical = entry.match(
    /^(.+?)\s*[(\[]([A-Za-z][^\])]+)[)\]]\s*(?:[-—–:=→]|\s)\s*(.+)$/,
  );
  if (parenthetical && hangul.test(parenthetical[1])) return parenthetical.slice(1).join(' — ');
  const parts = entry.split(separator);
  if (parts.length === 1 && /^[가-힣 !?.]+\s*\/\s*[A-Za-z]/.test(entry))
    return entry.split(/\s*\/\s*/, 3).join(' — ');
  if (parts.length === 1 && /^[가-힣 ]+\s*,\s*[A-Za-z]/.test(entry))
    return entry.split(/\s*,\s*/, 3).join(' — ');
  if (parts.length > 1 && !hangul.test(parts[0]) && hangul.test(parts.at(-1)!))
    return parts.reverse().join(' — ');
  return parts.join(' — ');
}

export function organizeNotes(raw: string, lessonTitle: string, chosenChapter = '') {
  const workbook = pastedWorkbook(raw);
  if (workbook)
    return {
      items: chosenChapter
        ? workbook.map((item) => ({ ...item, chapter: chosenChapter }))
        : workbook,
      duplicates: 0,
      warnings: [],
    };
  const fallback = lessonTitle.trim() || 'Imported notes';
  const lines = raw.normalize('NFC').split(/\r?\n/);
  // Plain labels inside numbered chapters are subheadings, not new topics.
  const numbered = lines.some((line) => /^\s*\d+\.\s+[A-Za-z].*\([가-힣]/.test(line));
  const text = lines.map((line, i) => normalizeLine(line, i, lines, numbered)).join('\n');
  const parsed = parseNotes(text, fallback);
  const items = parsed.items.map((item) => ({
    ...item,
    chapter:
      chosenChapter ||
      (item.chapter === fallback
        ? (inferTopic(item.korean, item.english) ?? fallback)
        : topicInfo(item.chapter).chapter),
  }));
  const already = new Set(items.map((i) => clean(i.korean)));
  const needsMeaning = parsed.warnings.flatMap<Draft>((w) => {
    const excerpt = w.startsWith('Needs a translation: ')
      ? w.slice('Needs a translation: '.length).trim()
      : '';
    if (
      !excerpt ||
      !hangul.test(excerpt) ||
      latin.test(excerpt) ||
      !/^[\p{Script=Hangul}\p{P}\s]+$/u.test(excerpt) ||
      already.has(clean(excerpt))
    )
      return [];
    already.add(clean(excerpt));
    const chapter = chosenChapter || inferTopic(excerpt, '') || fallback;
    const type = excerpt.endsWith('?')
      ? 'question'
      : /[.!]$/.test(excerpt) || excerpt.trim().split(/\s+/).length > 2
        ? 'sentence'
        : 'vocabulary';
    return [
      {
        type,
        korean: excerpt,
        chapter,
        romanization: '',
        english: '',
        explanation: '',
        alternatives: [],
        excerpt,
      },
    ];
  });
  return { ...parsed, items: [...items, ...needsMeaning] };
}

export function prepareNotes(raw: string, existing: Draft[], chosenChapter = '') {
  const fallback = 'New topic';
  const parsed = organizeNotes(raw, fallback, chosenChapter);
  const itemKey = importKeyFor(parsed.items);
  const seen = new Set(existing.map(itemKey));
  const groups = new Map<string, Draft[]>();
  let duplicates = parsed.duplicates;
  const unnamed = parsed.items
    .find((i) => i.chapter === fallback && i.english)
    ?.english.split(/[.!?]/)[0]
    .slice(0, 40)
    .trim();
  for (const item of parsed.items) {
    if (!item.english) continue;
    const key = itemKey(item);
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    const name = item.chapter === fallback && unnamed ? unnamed : topicInfo(item.chapter).label;
    const group = groups.get(name) ?? [];
    group.push(item);
    groups.set(name, group);
  }
  return { groups, duplicates, warnings: parsed.warnings };
}
