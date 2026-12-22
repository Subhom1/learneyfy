import { readFile } from 'node:fs/promises';
import { Haru } from '@/features/haru';

async function localLessons() {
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
  return <Haru workbook={await localLessons()} />;
}
