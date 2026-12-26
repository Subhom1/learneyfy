'use client';
import Dexie, { type Table } from 'dexie';
import { create } from 'zustand';
import { backupSchema, importKeyFor, type Data, type Draft } from './model';
import { starter } from './starter';
import { withWorkbook } from './workbook';
export class StudyDB extends Dexie {
  state!: Table<{ id: 'study'; value: Data }, 'study'>;
  constructor(name = 'haru-korean') {
    super(name);
    this.version(1).stores({ state: 'id' });
  }
}
const db = new StudyDB();
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now();
interface Store {
  data: Data;
  ready: boolean;
  error: string;
  load: (workbook: string) => Promise<void>;
  save: (updater: (previous: Data) => Data) => Promise<boolean>;
}
let queue: Promise<unknown> = Promise.resolve();
export const useStudy = create<Store>((set, get) => ({
  data: starter(),
  ready: false,
  error: '',
  async load(workbook) {
    if (get().ready && (!workbook || get().data.notes.some((n) => n.raw === workbook))) return;
    try {
      const data = await db.transaction('rw', db.state, async () => {
        const row = await db.state.get('study');
        const previous = row ? backupSchema.parse(row.value) : get().data;
        const updated = withWorkbook(previous, workbook);
        if (!row || updated !== previous) await db.state.put({ id: 'study', value: updated });
        return updated;
      });
      set({ data, ready: true });
    } catch {
      set({
        data: withWorkbook(get().data, workbook),
        ready: true,
        error: 'Local storage could not open. Changes will not be saved in this browser.',
      });
    }
  },
  async save(updater) {
    const task = queue.then(async () => {
      try {
        let next: Data | undefined;
        await db.transaction('rw', db.state, async () => {
          const prev = await db.state.get('study');
          next = backupSchema.parse(updater(backupSchema.parse(prev?.value ?? get().data)));
          await db.state.put({ id: 'study', value: next });
        });
        if (next) set({ data: next, error: '' });
        return true;
      } catch {
        set({ error: 'That change was not saved. Check local storage access and try again.' });
        return false;
      }
    });
    queue = task;
    return task;
  },
}));
export function importNotes(data: Data, drafts: Draft[], raw: string, warnings: string[]): Data {
  const noteId = uid();
  const itemKey = importKeyFor(drafts);
  const keys = new Set(data.items.map(itemKey));
  const chapters = [...data.chapters];
  const items = [...data.items];
  for (const draft of drafts) {
    const key = itemKey(draft);
    if (keys.has(key)) continue;
    keys.add(key);
    const chapter =
      chapters.find((c) => c.title.toLowerCase() === draft.chapter.toLowerCase())?.title ??
      draft.chapter;
    items.push({ ...draft, chapter, id: uid(), noteId, bookmarked: false });
    if (!chapters.some((c) => c.title === chapter))
      chapters.push({ title: chapter, ko: '', icon: '' });
  }
  if (items.length === data.items.length) return data;
  const note = { id: noteId, title: 'Class notes', date: new Date().toISOString(), raw, warnings };
  return { ...data, items, chapters, notes: [...data.notes, note] };
}
