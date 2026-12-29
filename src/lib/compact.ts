import { clean, type Item } from './model';

const practice = (section: string) => /speaking practice|^grammar$/i.test(section);
const meaningKey = (english: string) =>
  clean(english.replace(/^[AB]:\s*/, '').replace(/\s*\([^)]*\)\.?$/, ''));

// The workbook stays complete in storage. The browse and study views show a
// repeated Korean phrase once, with any distinct grammar note on that card.
export function compactTopicItems(items: Item[]): Item[] {
  let section = '';
  let source = '';
  const entries = items.map((item) => {
    if (item.noteId !== source) {
      section = '';
      source = item.noteId;
    }
    if (item.section) section = item.section.split('\n')[0];
    return { item, section };
  });
  const groups = new Map<string, typeof entries>();
  for (const entry of entries) {
    const key = clean(entry.item.korean);
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  const preferred = new Map<string, Item>();
  for (const [key, group] of groups) {
    preferred.set(key, group.find((entry) => !practice(entry.section))?.item ?? group[0].item);
  }

  const result: Item[] = [];
  const displayed = new Map<string, number>();
  let pendingSection = '';
  let noteId = '';
  for (const { item, section: currentSection } of entries) {
    if (item.noteId !== noteId) {
      pendingSection = '';
      noteId = item.noteId;
    }
    if (item.section) pendingSection = item.section;
    const key = clean(item.korean);
    const canonical = preferred.get(key)!;
    const equivalent =
      meaningKey(item.english) === meaningKey(canonical.english) ||
      practice(currentSection) ||
      practice(entries.find((entry) => entry.item === canonical)?.section ?? '');
    if (item !== canonical && equivalent) {
      const target = displayed.get(key);
      if (target !== undefined) {
        const existing = result[target];
        const details = [
          practice(currentSection) && /^grammar$/i.test(currentSection)
            ? item.section?.replace(/^Grammar\n?/, '')
            : '',
          /^grammar$/i.test(currentSection) && meaningKey(item.english) !== meaningKey(existing.english)
            ? item.english
            : '',
          item.explanation,
        ].filter(Boolean);
        if (details.length)
          result[target] = {
            ...existing,
            explanation: [existing.explanation, ...details]
              .filter(Boolean)
              .filter((value, index, all) => all.indexOf(value) === index)
              .join('\n'),
          };
      }
      continue;
    }
    const copy = { ...item, section: pendingSection || item.section };
    result.push(copy);
    if (!displayed.has(key)) displayed.set(key, result.length - 1);
    pendingSection = '';
  }
  return result;
}
