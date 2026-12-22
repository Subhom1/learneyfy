import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
// Resolve local TypeScript modules the same way as the app in Node 24.
registerHooks({
  resolve(s, c, next) {
    return next(c.parentURL?.includes('/src/lib/') && /^\.\/\w+$/.test(s) ? s + '.ts' : s, c);
  },
});
const { readWorkbook } = await import('../src/lib/workbook.ts');
const { starter } = await import('../src/lib/starter.ts');
const items = readWorkbook(readFileSync('class-lessons.txt', 'utf8')).concat(starter().items);
console.log(JSON.stringify([...new Set(items.map((i) => i.korean))]));
