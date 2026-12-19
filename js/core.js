/* Storage (on this device only) + text utilities. */
window.LS = window.LS || {};

/* ───────────── Store: localStorage, no accounts, no server ───────────── */
(function () {
  const KEY = 'lesestube:v1';
  const BOOK = (id) => 'lesestube:book:' + id;
  const defaults = () => ({
    settings: {
      learn: 'de', explain: 'en', level: 'A2', highlight: true, rate: 0.9, voice: '',
      onboarded: false,
      ai: { provider: 'local', endpoint: '', model: 'gpt-4o-mini', key: '' },
    },
    progress: {},   // bookId → { chapter, para, level, done:{}, quiz:{}, updated }
    vocab: [],      // { id, word, lemma, translation, explanation, example, bookId, bookTitle, level, added, box }
    userBooks: [],  // index: { id, title, author, lang, chapters, created, source }
  });
  let state;
  try { state = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch { state = defaults(); }
  state.settings = Object.assign(defaults().settings, state.settings);
  state.settings.ai = Object.assign(defaults().settings.ai, state.settings.ai);
  const subs = new Set();

  LS.store = {
    get: () => state,
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { LS.toast && LS.toast('Could not save — device storage is full.'); }
      subs.forEach((f) => f(state));
    },
    subscribe: (f) => (subs.add(f), () => subs.delete(f)),
    setting(k, v) { state.settings[k] = v; this.save(); },
    progress(bookId) {
      return (state.progress[bookId] ||= { chapter: 0, para: 0, level: null, done: {}, quiz: {}, updated: 0 });
    },
    touch(bookId, patch) { Object.assign(this.progress(bookId), patch, { updated: Date.now() }); this.save(); },
    hasWord: (lemma) => state.vocab.some((v) => v.lemma.toLowerCase() === (lemma || '').toLowerCase()),
    addWord(w) {
      if (this.hasWord(w.lemma)) return false;
      state.vocab.unshift({ id: 'w' + Date.now().toString(36), added: Date.now(), box: 0, ...w });
      this.save(); return true;
    },
    removeWord(lemma) { state.vocab = state.vocab.filter((v) => v.lemma.toLowerCase() !== lemma.toLowerCase()); this.save(); },
    saveBook(book) {
      localStorage.setItem(BOOK(book.id), JSON.stringify(book)); // may throw if too big
      state.userBooks = state.userBooks.filter((b) => b.id !== book.id);
      state.userBooks.unshift({ id: book.id, title: book.title, author: book.author, lang: book.lang, chapters: book.chapters.length, created: Date.now(), source: book.source, ...(book.cover ? { cover: book.cover } : {}) });
      this.save();
    },
    loadBook(id) { try { return JSON.parse(localStorage.getItem(BOOK(id))); } catch { return null; } },
    deleteBook(id) {
      localStorage.removeItem(BOOK(id));
      state.userBooks = state.userBooks.filter((b) => b.id !== id);
      delete state.progress[id];
      this.save();
    },
    reset() { Object.keys(localStorage).filter((k) => k.startsWith('lesestube:')).forEach((k) => localStorage.removeItem(k)); state = defaults(); this.save(); },
  };
})();

/* ───────────── Text helpers ───────────── */
(function () {
  const WORD = /[\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*/gu;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  LS.text = {
    esc,
    words: (s) => s.match(WORD) || [],
    /* Sentence split that keeps closing quotes with their sentence. */
    sentences(p) {
      const out = p.match(/[^.!?…]+(?:[.!?…]+[“”"»«’]*|$)/g) || [p];
      // merge fragments that are only quotes/punctuation, and splits after abbreviations
      const res = [];
      out.forEach((s) => {
        const t = s.trim();
        if (!t) return;
        const prev = res[res.length - 1] || '';
        const openQuote = (prev.match(/„/g) || []).length > (prev.match(/“/g) || []).length; // inside „…“
        if (res.length && (openQuote || /^[“”"»«’,;:–-]/.test(t) || /\b(?:z\.B|Nr|Dr|Hr|Fr|ca|usw|bzw)\.$/.test(prev))) res[res.length - 1] += ' ' + t;
        else res.push(t);
      });
      return res;
    },
    /* Wrap words in tappable spans; returns HTML. */
    tokenize(sentence, classify) {
      let html = '', last = 0;
      sentence.replace(WORD, (m, off) => {
        html += esc(sentence.slice(last, off));
        const cls = classify ? classify(m) : '';
        html += `<span class="w${cls ? ' ' + cls : ''}" data-w="${esc(m)}">${esc(m)}</span>`;
        last = off + m.length;
        return m;
      });
      return html + esc(sentence.slice(last));
    },
    /* Word-level diff (LCS). Returns [{t, op:'same'|'add'|'del'}] on tokens incl. spaces. */
    diff(a, b) {
      const ta = a.split(/(\s+)/).filter(Boolean), tb = b.split(/(\s+)/).filter(Boolean);
      const key = (t) => t.toLowerCase().replace(/[.,;:!?„“”"–]/g, '');
      const n = ta.length, m = tb.length;
      const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
      for (let i = n - 1; i >= 0; i--)
        for (let j = m - 1; j >= 0; j--)
          dp[i][j] = key(ta[i]) === key(tb[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      const A = [], B = [];
      let i = 0, j = 0;
      while (i < n && j < m) {
        if (key(ta[i]) === key(tb[j])) { A.push({ t: ta[i], op: 'same' }); B.push({ t: tb[j], op: 'same' }); i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) A.push({ t: ta[i++], op: 'del' });
        else B.push({ t: tb[j++], op: 'add' });
      }
      while (i < n) A.push({ t: ta[i++], op: 'del' });
      while (j < m) B.push({ t: tb[j++], op: 'add' });
      return { left: A, right: B };
    },
    stats(paras) {
      const text = paras.join(' ');
      const w = LS.text.words(text);
      const s = paras.flatMap((p) => LS.text.sentences(p));
      return { words: w.length, sentences: s.length, avg: s.length ? Math.round((w.length / s.length) * 10) / 10 : 0, unique: new Set(w.map((x) => x.toLowerCase())).size };
    },
    /* Turn raw text into paragraphs. */
    paragraphs(raw) {
      let t = raw.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/-\n(?=[a-zäöüß])/g, ''); // join hyphenated line breaks
      let paras = t.split(/\n\s*\n/).map((p) => p.replace(/\n/g, ' ').trim()).filter(Boolean);
      if (paras.length <= 1 && t.includes('\n')) {
        // single newlines only: treat lines ending with . ! ? as paragraph ends
        paras = t.split(/(?<=[.!?“”"])\s*\n/).map((p) => p.replace(/\n/g, ' ').trim()).filter(Boolean);
      }
      // very long paragraphs → group every ~5 sentences
      return paras.flatMap((p) => {
        const s = LS.text.sentences(p);
        if (s.length <= 7) return [p];
        const out = [];
        for (let i = 0; i < s.length; i += 5) out.push(s.slice(i, i + 5).join(' '));
        return out;
      });
    },
    /* Split a long text into chapters by headings, or by size. */
    chapters(raw, fallbackTitle = 'Part') {
      const HEAD = /^\s*((?:kapitel|chapter|chapitre|capítulo|capitolo|chương|teil|part|buch)\s+[\divxlc]+\b.*|[IVXLC]+\.?|\d{1,3}\.?)\s*$/im;
      const lines = raw.replace(/\r/g, '').split('\n');
      const chunks = [];
      let cur = { title: null, lines: [] };
      lines.forEach((ln) => {
        if (HEAD.test(ln) && ln.trim().length < 70) {
          if (cur.lines.join('').trim()) chunks.push(cur);
          cur = { title: ln.trim(), lines: [] };
        } else cur.lines.push(ln);
      });
      if (cur.lines.join('').trim()) chunks.push(cur);
      // a short untitled chunk before the first heading is a title page, not a chapter
      if (chunks.length > 1 && !chunks[0].title && LS.text.words(chunks[0].lines.join(' ')).length < 40) chunks.shift();
      let chs = chunks.map((c, i) => ({ title: c.title || (chunks.length > 1 ? `${fallbackTitle} ${i + 1}` : fallbackTitle + ' 1'), paras: LS.text.paragraphs(c.lines.join('\n')) }))
        .filter((c) => c.paras.length);
      // size-based split when there are no headings (≈ 900 words per chapter)
      if (chs.length <= 1 && chs[0]) {
        const all = chs[0].paras, out = [];
        let buf = [], count = 0;
        all.forEach((p) => {
          buf.push(p); count += LS.text.words(p).length;
          if (count > 900) { out.push(buf); buf = []; count = 0; }
        });
        if (buf.length) out.push(buf);
        if (out.length > 1) chs = out.map((paras, i) => ({ title: `${fallbackTitle} ${i + 1}`, paras }));
      }
      return chs;
    },
  };
})();
