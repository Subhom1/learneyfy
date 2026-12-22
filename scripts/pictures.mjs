import { readFile, writeFile } from 'node:fs/promises';

// Bundle just the illustrations used by the notebook for offline playback.
const source = await readFile('src/lib/pictures.ts', 'utf8');
const icons = new Set(
  source.match(
    /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u200D]+/gu,
  ),
);
const symbols = [];
for (const icon of icons) {
  const code = [...icon]
    .map((c) => c.codePointAt(0).toString(16))
    .filter((hex) => hex !== 'fe0f')
    .join('-');
  const svg = await readFile('node_modules/@twemoji/svg/' + code + '.svg', 'utf8');
  symbols.push(
    svg
      .replace(/^<svg [^>]+>/, '<symbol id="i' + code + '" viewBox="0 0 36 36">')
      .replace('</svg>', '</symbol>'),
  );
}
await writeFile(
  'public/pictures.svg',
  '<svg xmlns="http://www.w3.org/2000/svg">\n' + symbols.join('\n') + '\n</svg>\n',
);
