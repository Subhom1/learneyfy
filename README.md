# Haru · 하루

A single-page Korean notebook for class materials. Open a topic to read the Korean, pronunciation, and English together. Choose **Learn** to go through the whole topic with **Next** and **Finish**. Tap a speaker to hear a recorded, generated or device pronunciation.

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

Use `npm run build:personal` for a private offline export. This **includes your class notes in the generated site**. Keep that export private. Run `npm run build` for a shareable site with the tracked lesson additions and sample lessons. Both builds write to `out/`. You can also paste the workbook through **Add notes** on another device.

For a Vercel build, set the project environment variable `HARU_WORKBOOK_BASE64` to the base64 encoding of `class-lessons.txt`. The variable is read during the static build, so each deployment includes the complete original workbook plus the tracked additions in `src/lib/lesson-additions.ts`. The generated website exposes those lessons to its visitors. The variable itself stays out of Git. The generated private narration in `class-audio.json` remains available only in local personal builds.

## Short practice

Choose a compact topic card to open its lesson. Section tabs show one part at a time; switch between the illustrated **Chart** and **List**. Tap any tile to hear it. The Family table compares what male and female speakers call older siblings. A recording demonstrates pronunciation and may be read by any narrator.

When a phrase appears again in a later practice or grammar section, Haru shows one study card for it. Useful grammar details move onto that card. The original workbook text stays intact in the saved class note.

Choose **Bedtime review** for five cards from across the notebook or **Review** inside a topic for up to five from that topic. Try the Korean before revealing the answer. **Again** gives one extra attempt at the end and prioritizes the item next session. **Got it** schedules it for 1, 3, 7, then 14 days. Short decks reuse upcoming cards when there is nothing new or due. The schedule stays in this browser.

## Pronunciation and illustrations

**Recording** plays a human reading from Wikimedia Commons. **AI voice** plays a locally generated Supertonic 3 clip. The latest class additions have generated clips in `src/lib/lesson-audio.json`. New text with neither clip uses the best available Korean **Device voice**, which may require connectivity. Source links and licenses are in [credits](public/credits.html). To regenerate the offline Twemoji sprite after editing the picture cues, run `node scripts/pictures.mjs`.

To prepare private narration after updating `class-lessons.txt`, run the following from the project with Node 24 and Python 3.11. The first run downloads the model. Inference runs locally. Existing clips are reused.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install supertonic==1.3.1 lameenc numpy
node scripts/voice-lines.mjs | .venv/bin/python scripts/narrate.py
npm run build:personal
```

The generated `class-audio.json` contains private text and voice clips. Keep it alongside the workbook and out of Git. The normal shareable build uses public sample narration plus clips for the tracked lesson additions. Pasting notes in the app does not run this generator.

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
