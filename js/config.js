/* Lesestube — language & level configuration.
 * To add a language: add it here, then (for a learning language) add a
 * dictionary file in js/data/ and stories that carry text under its code. */
window.LS = window.LS || {};

LS.LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

LS.LEVEL_INFO = {
  A1: { name: 'Just starting', blurb: 'I know a few words and short phrases.' },
  A2: { name: 'Basics', blurb: 'I understand simple sentences about everyday things.' },
  B1: { name: 'Getting comfortable', blurb: 'I can follow a simple story if it is clearly told.' },
  B2: { name: 'Confident', blurb: 'I read most texts, with a few unknown words.' },
  C1: { name: 'Advanced', blurb: 'I read long, complex texts and enjoy rich language.' },
  C2: { name: 'Near-native', blurb: 'I read literary texts with ease.' },
};

/* learnable: has stories + dictionary in this build.
 * explain: can be used as the explanation language.  */
LS.LANGUAGES = {
  de: { name: 'German', native: 'Deutsch', bcp47: 'de-DE', learnable: true, explain: true },
  en: { name: 'English', native: 'English', bcp47: 'en-GB', learnable: false, explain: true },
  vi: { name: 'Vietnamese', native: 'Tiếng Việt', bcp47: 'vi-VN', learnable: false, explain: true },
  fr: { name: 'French', native: 'Français', bcp47: 'fr-FR', learnable: false, explain: true },
  es: { name: 'Spanish', native: 'Español', bcp47: 'es-ES', learnable: false, explain: true },
  it: { name: 'Italian', native: 'Italiano', bcp47: 'it-IT', learnable: false, explain: true },
  zh: { name: 'Chinese', native: '中文', bcp47: 'zh-CN', learnable: true, explain: true },
  ja: { name: 'Japanese', native: '日本語', bcp47: 'ja-JP', learnable: false, explain: true },
};

/* Which language each offline dictionary is written in. */
LS.DICT_GLOSS = { de: 'en', zh: 'vi' };

LS.levelIndex = (lvl) => Math.max(0, LS.LEVELS.indexOf(lvl));
LS.band = (lvl) => lvl[0]; // 'A' | 'B' | 'C'
