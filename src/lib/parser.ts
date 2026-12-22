import { clean, draftSchema, itemKey, type Draft } from './model';
const hangul = /[가-힣ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/u;
const sections: Record<string, Draft['type']> = {
  vocabulary: 'vocabulary',
  words: 'vocabulary',
  vocab: 'vocabulary',
  sentences: 'sentence',
  phrases: 'sentence',
  questions: 'question',
  'speaking practice': 'question',
  grammar: 'grammar',
  'grammar rules': 'grammar',
};
const strip = (line: string) =>
  line
    .trim()
    .replace(/^(?:[-*•]\s+|\d+[.)]\s*)/, '')
    .replace(/\*\*/g, '')
    .replace(/\\$/, '')
    .trim();
const chapterMatch = (s: string) => /^(?:chapter|lesson|unit)\s+\d+\b/i.test(s);
function category(label: string) {
  return sections[label.toLowerCase().split(':')[0].trim()];
}
const numberedChapter = /^\d+\.\s+([A-Za-z][^()]+?)\s+\(([가-힣][^)]*)\)\s*$/u;
const subsection = /^\d+\.\d+\.\s+(.+)$/;
const romanPattern =
  /^(?=.*[a-z])(?:[A-Za-z]+(?:-[A-Za-z]+)+|[A-Za-z]{1,14})(?:[ ,]+(?:[A-Za-z]+(?:-[A-Za-z]+)+|[A-Za-z]{1,14}))*[.!?]?$/;
export function parseNotes(raw: string, defaultChapter = 'Daily life and activities') {
  const lines = raw.normalize('NFC').split(/\r?\n/);
  const warnings: string[] = [];
  const items: Draft[] = [];
  const seen = new Set<string>();
  let duplicates = 0;
  let chapter = defaultChapter,
    type: Draft['type'] | undefined;
  const isBoundary = (s: string) =>
    /^#{1,6}\s/.test(s) ||
    Boolean(category(strip(s))) ||
    chapterMatch(strip(s)) ||
    numberedChapter.test(s.trim()) ||
    subsection.test(s.trim()) ||
    /^[A-Za-z ]+:/.test(s);
  for (let n = 0; n < lines.length; n++) {
    const rawLine = lines[n].trim();
    const line = strip(rawLine);
    if (!line) continue;
    const numbered = rawLine.match(numberedChapter);
    if (numbered) {
      chapter = numbered[1].trim();
      type = undefined;
      continue;
    }
    const grammar = rawLine.match(subsection);
    if (grammar) {
      type = 'grammar';
      const lead = strip(lines[n + 1] ?? '');
      if (lead && !isBoundary(lead) && !hangul.test(lead)) {
        items.push({
          type: 'grammar',
          korean: grammar[1].split(' — ').at(-1)!,
          romanization: '',
          english: grammar[1].split(' — ')[0],
          chapter,
          explanation: lead,
          alternatives: [],
          excerpt: rawLine + '\n' + lead,
        });
        n++;
      }
      continue;
    }
    if (/^(note|pronunciation note|study notes|sentence structure)\s*:/i.test(line)) {
      warnings.push(`Source note: ${line}`);
      continue;
    }
    if (/^(examples?|present tense|past tense|sentence)\s*:/i.test(line)) {
      type = /^(present|past)/i.test(line) ? 'vocabulary' : undefined;
      continue;
    }

    const heading = line.match(/^#{1,6}\s+(.+)$/);
    const title = (heading?.[1] ?? line).replace(/:$/, '').trim();
    if (category(title)) {
      type = category(title);
      continue;
    }
    if (
      heading ||
      chapterMatch(title) ||
      (/^[A-Z][A-Za-z &/'-]{4,}:$/.test(line) && !hangul.test(line))
    ) {
      chapter = title.replace(/^(chapter|lesson|unit)\s+\d+\s*[:–—.\-]?\s*/i, '') || title;
      type = undefined;
      continue;
    }
    if (!hangul.test(line)) {
      warnings.push(`Line ${n + 1}: ${line}`);
      continue;
    }
    const source = [line];
    const parts = line.split(/\s+(?:[—–]|-\s|\|)\s*|\t+/).map((x) => x.trim());
    let ko = parts[0],
      ro = '',
      en = '',
      explanation = '';
    if (parts.length < 2) {
      const simple = line.match(/^([가-힣ㄱ-ㅎㅏ-ㅣ ]+[?.!]?)\s+([A-Za-z].+)$/u);
      if (simple) {
        ko = simple[1];
        const m = simple[2].match(/^(.+?)\s*\(([^)]+)\)$/);
        if (m) {
          ro = m[1];
          en = m[2];
        } else en = simple[2];
      } else {
        const take = () => {
          let j = n + 1;
          while (j < lines.length && !strip(lines[j])) j++;
          const x = strip(lines[j] ?? '');
          if (!x || hangul.test(x) || isBoundary(x)) return '';
          n = j;
          source.push(x);
          return x;
        };
        const first = take();
        const second = first && romanPattern.test(first) ? take() : '';
        if (second) {
          ro = first;
          en = second;
        } else en = first;
      }
    } else if (parts.length === 2) en = parts[1];
    else {
      ro = parts[1];
      en = parts[2];
      explanation = parts.slice(3).join(' — ');
    }
    const effective =
      type === 'grammar'
        ? 'grammar'
        : ko.endsWith('?')
          ? 'question'
          : (type ??
            (ko.trim().split(/\s+/).length > 2 || /[.!]$/.test(ko) ? 'sentence' : 'vocabulary'));
    const result = draftSchema.safeParse({
      type: effective,
      korean: ko,
      romanization: ro,
      english: en,
      chapter,
      explanation: effective === 'grammar' ? explanation || en : explanation,
      alternatives: [],
      excerpt: source.join('\n'),
    });
    if (!result.success || !clean(ko)) {
      warnings.push(`Needs a translation: ${source.join(' / ')}`);
      continue;
    }
    const key = itemKey(result.data);
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    items.push(result.data);
  }
  return { items, warnings, duplicates };
}
