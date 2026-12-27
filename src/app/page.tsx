import { readFile } from 'node:fs/promises';
import { Haru } from '@/features/haru';
import { lessonAdditions } from '@/lib/lesson-additions';

async function localLessons() {
  // Vercel builds do not receive the ignored local workbook file. Supply it
  // through a build environment variable to include it in the static site.
  if (process.env.HARU_WORKBOOK_BASE64) {
    return Buffer.from(process.env.HARU_WORKBOOK_BASE64, 'base64').toString('utf8');
  }
  if (process.env.NODE_ENV !== 'development' && process.env.HARU_INCLUDE_LOCAL_NOTES !== '1') {
    return '';
  }
  try {
    return await readFile('class-lessons.txt', 'utf8');
  } catch (error) {
    if (
      (error as NodeJS.ErrnoException).code === 'ENOENT' &&
      process.env.NODE_ENV === 'development'
    )
      return '';
    throw error;
  }
}

export default async function Page() {
  return <Haru workbook={[await localLessons(), lessonAdditions].filter(Boolean).join('\n')} />;
}
