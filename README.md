# Haru · 하루

A single-page Korean notebook for class materials. Open a topic to read the Korean, pronunciation, and English together. Choose **Learn** to go through the whole topic with **Next** and **Finish**. The speaker uses a Korean voice from your browser or device when available.

## Add homework

Select **+ Add notes**, paste your text, then check the suggested topics and select **Add to lessons**.

```text
Family
삼촌 — Sam-chon — Uncle
이모 — Aunt

Weather
비 — Rain
눈 — Nun — Snow
```

- Headings, including numbered bilingual tutor chapters, keep a group together. Without headings, Haru uses vocabulary clues to suggest topics. If no topic matches, it suggests a new name from the first unmatched meaning.
- Edit a suggested topic name before saving to use another existing topic or create a new one.
- Pronunciation is optional. Haru displays your supplied spelling when provided, otherwise it generates a romanization locally with es-hangul.
- Repeated Korean and English pairs are skipped. Check the skipped lines for missing English meanings before saving.

Lessons stay in IndexedDB for the current browser, device and site address. Clearing site data clears your saved homework. Keep your original notes. No account or automatic sync is required.

## Personal class notebook

The local development app loads the numbered bilingual workbook in `class-lessons.txt` when present. It replaces the example material, keeps your own additions and preserves repeated examples under their original chapters. The file is ignored by Git. Anyone with access to the development site can read its content.

Use `npm run build:personal` for a private offline export. This **includes your class notes in the generated site**. Keep that export private. Run `npm run build` for a shareable site with sample lessons. Both builds write to `out/`. You can also paste the workbook through **Add notes** on another device.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Checks

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

Set CHROMIUM_PATH to an installed Chrome executable to use that instead. The browser tests cover phone, tablet and desktop layouts in Chromium.

Deploy the generated out/ folder at the root of an HTTPS site. The production service worker caches the app after the first complete online load.
