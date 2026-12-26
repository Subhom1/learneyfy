import { z } from 'zod';
export const kinds = ['vocabulary', 'sentence', 'question', 'grammar'] as const;
export type Kind = (typeof kinds)[number];
export const draftSchema = z.object({
  type: z.enum(kinds),
  korean: z.string().trim().min(1),
  romanization: z.string(),
  english: z.string().trim().min(1),
  chapter: z.string().trim().min(1),
  chapterHeading: z.string().optional(),
  chapterPosition: z.number().int().positive().optional(),
  section: z.string().optional(),
  explanation: z.string(),
  alternatives: z.array(z.string()),
  excerpt: z.string(),
  blank: z.string().optional(),
  options: z.array(z.string()).optional(),
  answer: z.string().optional(),
});
export type Draft = z.infer<typeof draftSchema>;
export const itemSchema = draftSchema.extend({
  id: z.string(),
  noteId: z.string(),
  bookmarked: z.boolean(),
});
export type Item = z.infer<typeof itemSchema>;
const progressSchema = z.object({
  itemId: z.string(),
  attempts: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  level: z.number().int().min(0).max(4),
  run: z.number().int().nonnegative(),
  due: z.number(),
  last: z.number(),
  interval: z.number().nonnegative(),
});
export type Progress = z.infer<typeof progressSchema>;
export const modes = [
  'Flashcards',
  'Korean → English',
  'English → Korean',
  'Sentence builder',
  'Writing',
  'Listening',
  'Speaking',
  'Matching',
  'Grammar',
  'Conversation',
  'Mixed',
] as const;
export type Mode = (typeof modes)[number];
export const settingsSchema = z.object({
  goal: z.union([z.literal(5), z.literal(10), z.literal(15), z.literal(30)]),
  rate: z.number().min(0.5).max(1.5),
  voice: z.string(),
  roman: z.boolean(),
  theme: z.enum(['system', 'light', 'dark']),
  motion: z.boolean(),
  sound: z.boolean(),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Challenge']),
});
export const defaults: z.infer<typeof settingsSchema> = {
  goal: 10,
  rate: 1,
  voice: '',
  roman: true,
  theme: 'system',
  motion: true,
  sound: false,
  difficulty: 'Beginner',
};
export const backupSchema = z.object({
  version: z.literal(1),
  items: z.array(itemSchema),
  notes: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      date: z.string(),
      raw: z.string(),
      warnings: z.array(z.string()),
    }),
  ),
  chapters: z.array(
    z.object({
      title: z.string(),
      ko: z.string(),
      icon: z.string(),
      description: z.string().optional(),
    }),
  ),
  lessons: z.array(
    z.object({
      id: z.string(),
      chapter: z.string(),
      title: z.string(),
      date: z.string(),
      noteId: z.string(),
      itemIds: z.array(z.string()),
    }),
  ),
  progress: z.array(progressSchema),
  lessonCursors: z.record(z.string(), z.string()).default({}),
  sessions: z.array(
    z.object({
      id: z.string(),
      mode: z.enum(modes),
      at: z.number(),
      seconds: z.number().nonnegative(),
      answers: z.array(
        z.object({
          itemId: z.string(),
          ok: z.boolean(),
          xp: z.number().nonnegative(),
          score: z.number().min(0).max(100).optional(),
          mode: z.enum(modes).optional(),
        }),
      ),
    }),
  ),
  settings: settingsSchema,
});
export type Data = z.infer<typeof backupSchema>;
export const clean = (s: string) =>
  s
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\s]/gu, '');
export const itemKey = (i: Draft) => [clean(i.korean), clean(i.english)].join(':');

// Repeated examples have distinct places in a workbook. For ordinary homework
// keep checking the Korean/English pair against all saved lessons.
export function importKeyFor(drafts: Draft[]) {
  if (!drafts.some((item) => item.chapterPosition !== undefined)) return itemKey;
  return (item: Draft) => JSON.stringify([item.chapter, item.chapterPosition, itemKey(item)]);
}
