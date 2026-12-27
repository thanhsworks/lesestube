# Lesestube — illustrated stories for language learners

A static web app with no build step, no server code, no database and no accounts.
Progress, vocabulary and your own books are stored in the browser (localStorage).

## Run it

```bash
cd app && python3 -m http.server 8765
```

Then open http://localhost:8765. Any static host works too (GitHub Pages, Netlify, …).
Opening `index.html` directly also works for reading. Use a local server for the camera,
the scanner and uploads, because browsers limit those on `file://` pages.

## What's real (Live) and what's simulated (Demo)

| Feature | Status | How |
|---|---|---|
| 16 everyday stories × 6 levels, in German and in Chinese, level switching that keeps your place | Live | Hand-written texts in `js/data/stories-de.js` and `stories-zh.js`. Every level tells the full plot with every detail, only in simpler or richer German |
| Whole-chapter translation | Live | A hand-written English translation for each level of each chapter; other languages and your own books use the browser’s translator |
| Compare levels side by side | Live | Word-level diff in the browser |
| Tap a word: translation, note, example | Live | Offline dictionary (about 2,500 entries per language) + the browser's built-in Translator API (recent Chrome) for gaps |
| Read aloud (play, pause, speed, voice) | Live | Web Speech API, using your device's own voices |
| Vocabulary list, flashcards, CSV export | Live | localStorage |
| Comprehension questions for the stories | Live | Hand-written, by band A / B / C |
| Book scanner (camera / photo) | Live | Tesseract.js in the browser (free, open source) |
| Upload PDF / EPUB / TXT / JPG / PNG | Live | pdf.js, JSZip, Tesseract.js in the browser |
| Rewrite your own text for a level | **Demo** | Rule-based sentence splitting |
| Questions for your own books | **Demo** | Gap-fill from the text |

Free libraries load from jsDelivr only when they are first needed.

## Project layout

```
index.html            page shell + icon sprite
css/styles.css        watercolour storybook theme, responsive
js/config.js          languages + CEFR levels   ← add languages here
js/data/stories-de.js  16 German stories (A1–C2) + English + phrases + questions
js/data/stories-zh.js  the same stories in Chinese + Vietnamese
js/data/dict-de-more.js, dict-de-everyday.js  extra dictionary entries for the stories
js/data/dict-zh.js    offline Chinese–Vietnamese dictionary
js/data/dict-de.js    offline German learner dictionary
js/data/sample.js     public-domain sample ("Die Sterntaler")
js/core.js            storage on this device + text tools (sentences, diff, chapter splitting)
js/smart.js           ALL "smart" features in one place  ← swap in a real AI here
js/importers.js       PDF / EPUB / TXT / image → chapters
js/app.js             the interface (library, reader, compare, vocabulary, scanner, upload)
assets/img/           your illustrations
```

## Connecting a real AI service later

The interface only calls `LS.Smart.*`: `lookup`, `translate`, `adapt`, `questions`, `ocr` and `speech`.
`js/smart.js` already contains an `OpenAIProvider` that works with any OpenAI-compatible
`/chat/completions` API. In the app, open the language chip → **AI service** and enter an endpoint.
Point it at your **own small proxy server** that holds the API key: never put a secret key in a public web page.
If a provider call fails, the app falls back to the free on-device version.
To use a different vendor, call `LS.Smart.registerProvider({ id, lookup, translate, adapt, questions, ocr })`.

## Adding languages

- **Explanation language** (for example Vietnamese): already listed in `js/config.js`. Glosses are translated
  on the device when the browser has a built-in translator; otherwise English is shown.
- **Learning language** (for example French): set `learnable: true` in `js/config.js`, add `js/data/dict-fr.js`
  (same line format as `dict-de.js`), and add stories with `lang: 'fr'`.

## Illustrations

The covers and chapter pictures come from the images in the parent folder. Make sure you have
the rights to them before you publish the app outside your own device.
