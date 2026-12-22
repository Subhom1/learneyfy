import { readFile } from 'node:fs/promises';

export const dynamic = 'force-static';

// Keep generated personal speech out of shareable builds, just like the workbook.
export async function GET() {
  if (process.env.NODE_ENV === 'development' || process.env.HARU_INCLUDE_LOCAL_NOTES === '1') {
    try {
      return new Response(await readFile('class-audio.json', 'utf8'), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
  return new Response(await readFile('src/lib/sample-audio.json', 'utf8'), {
    headers: { 'Content-Type': 'application/json' },
  });
}
