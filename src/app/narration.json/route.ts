import { readFile } from 'node:fs/promises';

export const dynamic = 'force-static';

export async function GET() {
  const sample = JSON.parse(await readFile('src/lib/sample-audio.json', 'utf8'));
  const additions = JSON.parse(await readFile('src/lib/lesson-audio.json', 'utf8'));
  let local = {};
  if (process.env.NODE_ENV === 'development' || process.env.HARU_INCLUDE_LOCAL_NOTES === '1') {
    try {
      local = JSON.parse(await readFile('class-audio.json', 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
  return new Response(JSON.stringify({ ...sample, ...additions, ...local }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
