import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const files = await readdir('out', { recursive: true, withFileTypes: true });
const urls = files
  .filter((f) => f.isFile() && !f.name.endsWith('.map') && !f.name.endsWith('.html'))
  .map(
    (f) => '/' + f.parentPath.replace(/^out\/?/, '') + (f.parentPath === 'out' ? '' : '/') + f.name,
  )
  .filter((u) => u !== '/sw.js');
const routes = ['/', '/credits.html'];
const hash = createHash('sha256');
for (const url of [...urls, ...routes].sort())
  hash.update(await readFile('out' + (url.endsWith('/') ? url + 'index.html' : url)));
const cache = 'haru-' + hash.digest('hex').slice(0, 12);
await writeFile(
  'out/sw.js',
  `
const CACHE=${JSON.stringify(cache)},URLS=${JSON.stringify([...routes, ...urls])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('haru-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const u=new URL(e.request.url);
 if(!URLS.includes(u.pathname))return;
 e.respondWith(fetch(e.request).catch(async()=>await caches.open(CACHE).then(c=>c.match(u.pathname))||Response.error()));
});
`,
);
