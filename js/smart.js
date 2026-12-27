/* ═══════════════════════════════════════════════════════════════════════
 * Smart services — the ONE place for every "intelligent" feature.
 *
 *   Smart.lookup(word, ctx)        word → translation, explanation, example
 *   Smart.translate(text, from,to) sentence / gloss translation
 *   Smart.adapt(text, level)       rewrite a text for a CEFR level
 *   Smart.questions(text, level)   comprehension questions
 *   Smart.ocr(image, lang, onProg) text from a photo
 *   Smart.speech                   read-aloud (text-to-speech)
 *
 * Each feature reports `source` and `live` so the UI can badge it honestly.
 * To connect a real AI service, fill in OpenAIProvider below (or add your own
 * provider with the same method names) and pick it in Settings → AI service.
 * The UI never talks to a provider directly — only through `Smart`.
 * ═════════════════════════════════════════════════════════════════════ */
window.LS = window.LS || {};

(function () {
  const loadScript = (src) =>
    new Promise((res, rej) => {
      if (document.querySelector(`script[src="${src}"]`)) return res();
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error('Could not load ' + src + ' (are you offline?)'));
      document.head.appendChild(s);
    });
  LS.loadScript = loadScript;
  /* Pinyin for Chinese text: pinyin-pro (MIT, free), loaded only when needed. */
  LS.ensurePinyin = () => (window.pinyinPro ? Promise.resolve(true)
    : loadScript('https://cdn.jsdelivr.net/npm/pinyin-pro@3/dist/index.js').then(() => !!window.pinyinPro, () => false));

  /* ───────────── Offline dictionary + lemmatiser ───────────── */
  const dicts = {};
  function buildDict(lang) {
    if (dicts[lang]) return dicts[lang];
    const raw = (LS.DICT_RAW || {})[lang] || '';
    const byKey = new Map();
    raw.split('\n').forEach((line) => {
      line = line.trim();
      if (!line) return;
      const [lemmaRaw, pos, gloss, lvl, forms, note] = line.split('|');
      const lemma = lemmaRaw.split('@')[0];
      const entry = { lemma, pos, gloss, lvl: lvl || 'B1', note: (note || '').trim() };
      const add = (k) => {
        k = k.trim().toLowerCase();
        if (!k || k.includes(' ')) return;
        if (!byKey.has(k)) byKey.set(k, entry);
      };
      add(lemma);
      (forms || '').split(',').forEach(add);
    });
    return (dicts[lang] = byKey);
  }

  const SUFFIXES = ['ern', 'est', 'ten', 'tet', 'test', 'te', 'en', 'em', 'er', 'es', 'et', 'st', 'e', 'n', 's', 't'];
  const PREFIXES = ['zurück', 'entgegen', 'heraus', 'hinaus', 'herum', 'durch', 'wieder', 'nach', 'weg', 'vor', 'auf', 'aus', 'ein', 'mit', 'los', 'an', 'ab', 'zu', 'her', 'hin'];
  const umlautOff = (s) => s.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');

  function candidates(w) {
    const out = [w];
    const push = (x) => x && x.length > 1 && !out.includes(x) && out.push(x);
    for (const s of SUFFIXES) {
      if (w.length > s.length + 2 && w.endsWith(s)) {
        const b = w.slice(0, -s.length);
        push(b); push(b + 'en'); push(b + 'n'); push(b + 'e'); push(umlautOff(b));
      }
    }
    // participles: ge…t / ge…en, also with separable prefix (auf-ge-standen)
    const m = w.match(/^(.*?)ge(.{3,})$/);
    if (m) {
      const [, pre, core] = m;
      const stems = [core.replace(/(et|t)$/, ''), core.replace(/en$/, '')];
      stems.forEach((s) => { push(pre + s + 'en'); push(pre + s + 'n'); });
    }
    // zu-infinitive: anzuvertrauen → anvertrauen
    const z = w.match(/^(.+?)zu(.{4,})$/);
    if (z && PREFIXES.includes(z[1])) push(z[1] + z[2]);
    return out;
  }

  function dictLookup(word, lang) {
    const d = buildDict(lang);
    if (!d.size) return null;
    const w = word.toLowerCase();
    if (lang === 'zh' || lang === 'ja') { // no inflection: the word or nothing
      const e = d.get(w);
      return e ? { entry: e, matched: w, exact: true } : null;
    }
    for (const c of candidates(w)) if (d.has(c)) return { entry: d.get(c), matched: c, exact: c === w };
    // compound noun: longest known tail (Rosensorte → …sorte, Holzbrücke → Brücke)
    for (let i = 2; i < w.length - 3; i++) {
      const tail = w.slice(i);
      for (const c of candidates(tail)) {
        const e = d.get(c);
        if (e && e.pos.startsWith('n')) {
          const head = word.slice(0, i);
          const headHit = d.get(head.toLowerCase()) || d.get(head.toLowerCase().replace(/s$/, '')) || d.get(head.toLowerCase().replace(/n$/, ''));
          return { entry: e, matched: c, exact: false, compound: { head, headGloss: headHit ? headHit.gloss : null } };
        }
      }
    }
    return null;
  }

  /* ───────────── Browser built-in translator (Chrome 138+) ───────────── */
  const translators = {};
  const failed = new Set(); // language pairs that didn't respond: don't keep the reader waiting
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  const BrowserTranslator = {
    supported: () => 'Translator' in self,
    async get(from, to) {
      if (!this.supported() || from === to) return null;
      const key = from + '>' + to;
      if (failed.has(key)) return null;
      if (!translators[key]) {
        translators[key] = (async () => {
          const avail = await withTimeout(self.Translator.availability({ sourceLanguage: from, targetLanguage: to }), 4000);
          if (avail === 'unavailable') throw new Error('unavailable');
          // a language pack may need downloading the first time — allow longer for that
          return withTimeout(self.Translator.create({ sourceLanguage: from, targetLanguage: to }), avail === 'available' ? 8000 : 60000);
        })();
      }
      try { return await translators[key]; }
      catch (e) { console.warn('Browser translator unavailable for ' + key, e.message); failed.add(key); delete translators[key]; return null; }
    },
    async translate(text, from, to) {
      const t = await this.get(from, to);
      if (!t) return null;
      try { return await withTimeout(t.translate(text), 15000); } catch { return null; }
    },
  };

  /* ───────────── Text-to-speech (Web Speech API) ───────────── */
  /* Google's voices are the default wherever the browser has them (Chrome, Android). Otherwise the
   * best-sounding ones come first: neural voices (Edge "Natural", Apple "Premium"/"Enhanced"/Siri) beat
   * the plain system voices; the old synthetic ones (Eddy, Grandma, Rocko …) are only used if nothing else exists. */
  const ROBOTIC = /^(?:eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|fred|ralph|junior|kathy)\b|espeak/i;
  const voiceScore = (v, code) => {
    const n = `${v.name} ${v.voiceURI}`;
    let s = /google/i.test(n) ? 80 : /natural|neural/i.test(n) ? 60 : /premium/i.test(n) ? 55 : /enhanced|siri/i.test(n) ? 45
      : /^(?:helena|martin|li-?mu|yu-?shu)\b/i.test(v.name) ? 40 : 20;
    if (ROBOTIC.test(v.name)) s = 0;
    if (v.lang.replace('_', '-').toLowerCase() === code.toLowerCase()) s += 100; // zh-CN before zh-TW and zh-HK
    return s;
  };
  const clauses = (text, max) => {
    const out = [''];
    (text.match(/[^,;:.!?，；：。！？、]+[,;:.!?，；：。！？、“”"’»)]*\s*|./gsu) || [text]).forEach((c) => {
      if (out[out.length - 1] && (out[out.length - 1] + c).length > max) out.push(c); else out[out.length - 1] += c;
    });
    return out;
  };
  const speech = {
    supported: 'speechSynthesis' in window,
    voicesFor(lang) {
      if (!this.supported) return [];
      const code = (LS.LANGUAGES[lang] || {}).bcp47 || lang;
      const all = speechSynthesis.getVoices();
      const mine = all.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(code.slice(0, 2).toLowerCase()));
      const good = mine.filter((v) => !ROBOTIC.test(v.name));
      return (good.length ? good : mine).sort((a, b) => voiceScore(b, code) - voiceScore(a, code));
    },
    speak(text, { lang = 'de', rate = 1, voiceURI, onend, onstart } = {}) {
      if (!this.supported) return null;
      const voices = this.voicesFor(lang);
      const v = voices.find((x) => x.voiceURI === voiceURI) || voices[0]; // sorted best first
      // Chrome cuts online voices (Google's) off after about 15 seconds, so long sentences go in clause by clause.
      const parts = v && !v.localService ? clauses(text, /^(?:zh|ja)/.test(lang) ? 40 : 140) : [text];
      const us = parts.map((t, i) => {
        const u = new SpeechSynthesisUtterance(t);
        u.lang = (LS.LANGUAGES[lang] || {}).bcp47 || lang;
        u.rate = rate;
        if (v) u.voice = v;
        if (onstart && i === 0) u.onstart = onstart;
        if (onend && i === parts.length - 1) u.onend = onend;
        return u;
      });
      us.forEach((u) => speechSynthesis.speak(u));
      this.queue = us; // keeps them alive: Chrome drops the end event of garbage-collected utterances
      return us[0];
    },
    cancel() { if (this.supported) speechSynthesis.cancel(); },
  };
  if (speech.supported) speechSynthesis.onvoiceschanged = () => {};

  /* ───────────── Local provider: free, on-device, honest ───────────── */
  const TESS_LANG = { de: 'deu', en: 'eng', fr: 'fra', es: 'spa', vi: 'vie', it: 'ita', zh: 'chi_sim', ja: 'jpn' };

  const LocalProvider = {
    id: 'local',
    label: 'On-device (free)',

    async lookup(word, { lang, explain, sentence }) {
      const hit = dictLookup(word, lang);
      if (hit) {
        const e = hit.entry;
        let gloss = e.gloss, note = e.note, glossSource = 'offline dictionary';
        const gl = (LS.DICT_GLOSS || {})[lang] || 'en'; // language the dictionary is written in
        if (explain !== gl) {
          const [g, n] = await Promise.all([
            BrowserTranslator.translate(gloss, gl, explain),
            note ? BrowserTranslator.translate(note, gl, explain) : null,
          ]);
          if (g) { gloss = g; glossSource = 'offline dictionary + browser translator'; }
          else glossSource = 'offline dictionary (' + ((LS.LANGUAGES[gl] || {}).name || gl) + ' — your browser has no built-in translator for ' + (LS.LANGUAGES[explain] || {}).name + ')';
          if (n) note = n;
        }
        return {
          word, lemma: e.lemma, pos: e.pos, level: e.lvl, translation: gloss, explanation: note,
          compound: hit.compound || null, example: sentence || '', source: glossSource, live: true, found: true,
        };
      }
      // not in the dictionary → try the browser's own translator
      const t = await BrowserTranslator.translate(word, lang, explain);
      if (t) return { word, lemma: word, translation: t, explanation: '', example: sentence || '', source: 'browser translator', live: true, found: true };
      return { word, lemma: word, translation: null, explanation: '', example: sentence || '', source: 'none', live: true, found: false };
    },

    async translate(text, from, to) {
      const t = await BrowserTranslator.translate(text, from, to);
      return t ? { text: t, source: 'browser translator', live: true } : null;
    },

    /* DEMO: rule-based simplification — a stand-in for a real rewriting model. */
    async adapt(text, level) {
      const idx = LS.levelIndex(level);
      const maxWords = [8, 12, 18, 26, 40, 999][idx];
      const sentences = LS.text.sentences(text);
      const out = [];
      sentences.forEach((s) => {
        let parts = [s];
        if (s.split(/\s+/).length > maxWords) {
          parts = s.split(/,\s+(?=(?:und|aber|denn|weil|während|obwohl|als|dass|die|der|das|wo)\b)|;\s+|\s+–\s+/).map((p) => p.trim());
        }
        parts.forEach((p) => {
          if (!p) return;
          p = p.charAt(0).toUpperCase() + p.slice(1);
          if (!/[.!?…“"]$/.test(p)) p += '.';
          out.push(p);
        });
      });
      return { text: out.join(' '), source: 'rule-based simplifier', live: false };
    },

    /* DEMO: cloze questions built from the text itself. */
    async questions(text, level, { lang } = {}) {
      if (lang === 'zh') return this.questionsZh(text, level);
      const sents = LS.text.sentences(text).filter((s) => s.split(/\s+/).length >= 5);
      const d = buildDict(lang || 'de');
      const qs = [];
      const pool = [];
      sents.forEach((s) => LS.text.words(s).forEach((w) => { if (w.length > 3 && /^[A-ZÄÖÜ]/.test(w)) pool.push(w); }));
      for (const s of sents) {
        if (qs.length >= Math.min(3, 1 + Math.floor(LS.levelIndex(level) / 2))) break;
        const nouns = LS.text.words(s).filter((w, i) => i > 0 && w.length > 3 && /^[A-ZÄÖÜ]/.test(w));
        if (!nouns.length) continue;
        const target = nouns[Math.floor(nouns.length / 2)];
        const distract = [...new Set(pool.filter((p) => p !== target))].sort(() => Math.random() - 0.5).slice(0, 2);
        if (distract.length < 2) continue;
        const options = [target, ...distract].sort(() => Math.random() - 0.5);
        qs.push({ q: s.replace(target, '_____'), en: 'Fill the gap with the word from the text.', options, answer: options.indexOf(target) });
      }
      return { questions: qs, source: 'cloze generator', live: false, d: !!d };
    },

    /* DEMO for Chinese: gap-fill with two-character words from the text. */
    async questionsZh(text, level) {
      const sents = LS.text.sentences(text, 'zh').filter((s) => s.length >= 8);
      const pool = [...new Set(LS.text.words(text, 'zh').filter((w) => w.length >= 2))];
      const qs = [];
      for (const s of sents) {
        if (qs.length >= Math.min(3, 1 + Math.floor(LS.levelIndex(level) / 2))) break;
        const ws = LS.text.words(s, 'zh').filter((w) => w.length >= 2);
        if (!ws.length) continue;
        const target = ws[Math.floor(ws.length / 2)];
        const distract = pool.filter((p) => p !== target).sort(() => Math.random() - 0.5).slice(0, 2);
        if (distract.length < 2) continue;
        const options = [target, ...distract].sort(() => Math.random() - 0.5);
        qs.push({ q: s.replace(target, '_____'), en: 'Fill the gap with the word from the text.', options, answer: options.indexOf(target) });
      }
      return { questions: qs, source: 'cloze generator', live: false };
    },

    async ocr(image, lang, onProgress = () => {}) {
      // 1) The browser's own Shape Detection API, where it exists (rare).
      if ('TextDetector' in window) {
        try {
          const bmp = await createImageBitmap(image);
          const found = await new window.TextDetector().detect(bmp);
          if (found && found.length) {
            return { text: found.map((b) => b.rawValue).join('\n'), source: 'browser TextDetector', live: true };
          }
        } catch (e) { console.warn('TextDetector failed, falling back', e); }
      }
      // 2) Tesseract.js — free, open source, runs fully in the browser.
      onProgress({ status: 'Loading the free OCR engine (Tesseract.js)…', progress: 0 });
      await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      const worker = await window.Tesseract.createWorker(TESS_LANG[lang] || 'eng', 1, {
        logger: (m) => onProgress({ status: m.status, progress: m.progress || 0 }),
      });
      const { data } = await worker.recognize(image);
      await worker.terminate();
      return { text: data.text, confidence: data.confidence, source: 'Tesseract.js (in your browser)', live: true };
    },
  };

  /* ───────────── OpenAI-compatible provider (ready, not active) ─────────────
   * Point `endpoint` at your OWN small server/proxy that adds the API key, e.g.
   * https://your-proxy.example.com/v1 — never ship a secret key in a web page.
   * Any OpenAI-compatible /chat/completions API works (OpenAI, Azure, local LLMs). */
  const OpenAIProvider = {
    id: 'openai',
    label: 'OpenAI-compatible API',
    async chat(system, user, json = true) {
      const cfg = (LS.store && LS.store.get().settings.ai) || {};
      if (!cfg.endpoint) throw new Error('No AI endpoint configured');
      const res = await fetch(cfg.endpoint.replace(/\/$/, '') + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(cfg.key ? { Authorization: 'Bearer ' + cfg.key } : {}) },
        body: JSON.stringify({
          model: cfg.model || 'gpt-4o-mini',
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
          ...(json ? { response_format: { type: 'json_object' } } : {}),
        }),
      });
      if (!res.ok) throw new Error('AI request failed: ' + res.status);
      const data = await res.json();
      const txt = data.choices[0].message.content;
      return json ? JSON.parse(txt) : txt;
    },
    async lookup(word, { lang, explain, sentence, level }) {
      const L = (c) => (LS.LANGUAGES[c] || {}).name || c;
      const r = await this.chat(
        `You are a ${L(lang)} tutor for a ${level} learner. Answer in ${L(explain)}. Reply as JSON: {"lemma","pos","translation","explanation","example","level"}.`,
        `Word: "${word}"\nSentence: "${sentence}"`
      );
      return { word, ...r, source: 'AI (' + this.label + ')', live: true, found: true };
    },
    async translate(text, from, to) {
      const r = await this.chat(`Translate from ${from} to ${to}. Reply as JSON {"text"}.`, text);
      return { text: r.text, source: 'AI', live: true };
    },
    async adapt(text, level) {
      const r = await this.chat(`Rewrite the text for a CEFR ${level} reader. Keep plot, names and paragraph count. Reply as JSON {"text"}.`, text);
      return { text: r.text, source: 'AI', live: true };
    },
    async questions(text, level) {
      const r = await this.chat(`Write 3 multiple-choice comprehension questions for a CEFR ${level} reader, in the text's language, with an English translation. JSON {"questions":[{"q","en","options":[3 strings],"answer":index}]}`, text);
      return { questions: r.questions, source: 'AI', live: true };
    },
    ocr: null, // falls back to local OCR (could use a vision model here)
  };

  const providers = { local: LocalProvider, openai: OpenAIProvider };

  /* ───────────── Public facade ───────────── */
  function active() {
    const id = (LS.store && LS.store.get().settings.ai.provider) || 'local';
    return providers[id] || LocalProvider;
  }
  async function call(method, ...args) {
    const p = active();
    if (p !== LocalProvider && typeof p[method] === 'function') {
      try { return await p[method](...args); }
      catch (e) { console.warn(`${p.id}.${method} failed, using on-device fallback`, e); }
    }
    return LocalProvider[method](...args);
  }

  LS.Smart = {
    providers,
    registerProvider(p) { providers[p.id] = p; },
    active,
    lookup: (word, ctx) => call('lookup', word, ctx),
    translate: (text, from, to) => call('translate', text, from, to),
    adapt: (text, level) => call('adapt', text, level),
    questions: (text, level, ctx) => call('questions', text, level, ctx),
    ocr: (img, lang, onProgress) => call('ocr', img, lang, onProgress),
    speech,
    hasBrowserTranslator: () => BrowserTranslator.supported(),
    dictLookup,
    /* Is this word "difficult" for a reader at `level`? */
    wordInfo(word, lang) {
      const hit = dictLookup(word, lang);
      return hit ? { lvl: hit.entry.lvl, known: true } : { lvl: null, known: false };
    },
  };
})();
