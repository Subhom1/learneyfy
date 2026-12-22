# Haru Korean · 하루

A local-first Next.js study app. Paste your own Korean lesson notes and turn them into chapters, flashcards and practice. No account or API key is required.

## Run locally

Requires Node.js 22+ (tested with Node.js 24) and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). A starter curriculum is included. To use the full tutor notes, place `initial-korean-notes.txt` next to `package.json`, then open **My Notes → Preview supplied curriculum → Confirm import**. You can also paste or upload the file directly in My Notes. Preview highlights duplicates and lines needing review. Nothing is imported until you confirm.

The file is intentionally ignored by Git. It is not embedded in production builds by default. Import it separately on your phone or transfer a JSON backup. To include it in a **private** static build only, set `HARU_INCLUDE_LOCAL_NOTES=1` before building. That setting exposes the source text to anyone who can access that build, so don't use it for an unrestricted site.

## What’s in the app

- Import numbered bilingual chapters, Markdown headings, plain-text sections, bullets, vocabulary lines and multi-line entries. Preserve the source and edit parsed results before saving.
- Study by chapter or build a custom session: flashcards, quizzes, sentence tiles, writing, listening, speaking, matching, guided conversation and reviewed grammar questions.
- Review items using a local spaced-repetition schedule. Track real XP, streaks, accuracy, study time, mastery and transcript-match scores.
- Review or edit the learning library, bookmark entries, move items, and export notes, CSV flashcards, or a full JSON backup. Preview and merge or replace a backup.
- Use the responsive app in light, dark or system mode. The production PWA supports offline core study after the first complete load.

## Speech and privacy

Haru uses the browser Web Speech API and selects only voices labeled Korean. Install/enable a Korean voice on your device if none is available. Voice availability and speech recognition depend on the browser and OS. Recognition works only in a supported secure context; it may send audio to the browser provider. Haru doesn't store microphone recordings. **Speech Match Score** is text similarity, not pronunciation or accent accuracy. Type your answer or use listening practice if recognition is unavailable. Guided conversation model answers are examples, not exhaustive grading.

Learning data is stored per origin, browser and device in IndexedDB. An installed website follows the browser/platform's storage behavior. Haru does not sync across devices and network-dependent voice recognition is not promised offline.

## Structure

- `src/app`: App Router pages, metadata, responsive styles.
- `src/features`: dashboard, note ingest, learning library, practice and analytics.
- `src/lib`: validation, parser, review scheduling, scoring, speech provider and Dexie persistence.
- `tests`: unit and browser tests.
- Optional Supabase sync, AI-assisted extraction/role-play and Azure pronunciation assessment are not enabled.

## Verify and deploy

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

If Chromium is already installed, you can set `CHROMIUM_PATH` to its executable instead. The mobile browser tests use Chromium with an iPhone-sized viewport; they do not prove that Safari supports microphone recognition.

Deploy the generated `out/` folder to a static host over HTTPS at its origin root. Keep directory index handling and trailing slashes enabled. Open it once online before using offline. On iPhone, use Safari's **Share → Add to Home Screen** where supported. iPhone access from another machine requires a reachable URL, not that machine's `localhost`.

### Import a screenshot or photo

Open **My Notes** and paste a screenshot into the same box as text, drag a file onto the import panel, or choose **Upload image or text**. Korean and English text recognition runs in your browser using assets served by Learneyfy. Neither the image nor the notes are sent to a recognition service. Check the editable transcription and draft lesson groups before confirming. Unstructured bilingual material is grouped by recognizable topics. Text that cannot be confidently paired with a meaning is left for review; missing translations are not invented. PNG, JPEG, WebP, BMP and GIF images up to 12 MB are accepted.
