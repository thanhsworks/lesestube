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

  /* ── Chinese (and other scripts without spaces) ──
   * Words come from the browser's own word splitter (Intl.Segmenter), then
   * neighbours are joined again when the dictionary knows the longer word,
   * so names like 莉娜 stay one tappable word. */
  const HAN = /\p{Script=Han}/u;
  const isCJK = (lang) => lang === 'zh' || lang === 'ja';
  let zhSeg = null, zhKnown = null;
  function known() {
    if (zhKnown) return zhKnown;
    const raw = (LS.DICT_RAW || {}).zh || '';
    zhKnown = new Map(raw.split('\n').map((l) => l.split('|')).filter((x) => x[0].trim()).map((x) => [x[0].trim(), (x[1] || '').trim()]));
    return zhKnown;
  }
  /* The built-in stories mark word boundaries with spaces ("莉娜 十 岁 。");
   * the spaces are never shown. Other text is split by the browser + dictionary. */
  const SPACED = /\p{Script=Han} +\p{Script=Han}/u;
  // Same spaces around a single word (“ 好 ！”): always next to a Chinese character or full-width mark.
  const NEAR_PUNCT = / +(?=[，。！？：；、])|(?<=\p{Script=Han}) +(?=[”’…])|(?<=[“‘，。！？：；、]) +(?=\p{Script=Han})/gu;
  function segmentZh(text) {
    if (SPACED.test(text)) {
      const out = [];
      text.split(/ +/).forEach((chunk) => {
        (chunk.match(/[\p{Script=Han}\p{L}\p{N}·]+|[^\p{Script=Han}\p{L}\p{N}·]+/gu) || []).forEach((t) => out.push({ t, w: /[\p{Script=Han}\p{L}\p{N}]/u.test(t) }));
      });
      return out;
    }
    zhSeg = zhSeg || (window.Intl && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null);
    let segs = zhSeg
      ? [...zhSeg.segment(text)].map((x) => ({ t: x.segment, w: !!x.isWordLike }))
      : [...text].map((c) => ({ t: c, w: HAN.test(c) }));
    const K = known(), out = [];
    for (let i = 0; i < segs.length; ) {
      let best = 1;
      if (segs[i].w) {
        let acc = segs[i].t;
        for (let j = i + 1; j < Math.min(segs.length, i + 5) && segs[j].w; j++) {
          acc += segs[j].t;
          if (acc.length > 6) break;
          if (K.has(acc)) best = j - i + 1;
        }
      }
      const t = segs.slice(i, i + best).map((x) => x.t).join('');
      out.push({ t, w: segs[i].w && (HAN.test(t) || /\p{L}/u.test(t)) });
      i += best;
    }
    return out;
  }

  /* Pinyin (from the free pinyin-pro library, loaded on demand). */
  const PUNCT_PY = { '，': ',', '。': '.', '！': '!', '？': '?', '：': ':', '；': ';', '、': ',', '“': ' “', '”': '”', '‘': ' ‘', '’': '’', '（': ' (', '）': ')', '《': ' «', '》': '»', '…': '…', '——': ' –' };
  const OPENERS = /[“‘（《]$/;
  const pyOf = (word) => (window.pinyinPro ? window.pinyinPro.pinyin(word, { type: 'array', toneType: 'symbol' }) : null);

  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  /* 这儿 is "zhèr", not "zhèér": 儿 at the end of a word only colours the last syllable. */
  const REAL_ER = /(?:女|婴|幼|孤|少|胎|孩|男|混血)儿$/;
  const erhua = (t, py) => { if (t.length > 1 && t.endsWith('儿') && !REAL_ER.test(t) && py.length === t.length) py[py.length - 1] = 'r'; return py; };
  /* Pinyin of a whole word; names start with a capital letter. */
  function wordPinyin(t) {
    const py = pyOf(t);
    if (!py) return '';
    const w = erhua(t, py).join('');
    return known().get(t) === 'pn' ? cap(w) : w;
  }
  function tokenizeZh(sentence, classify) {
    const mode = window.pinyinPro ? LS.text.script : 'hanzi';
    if (!SPACED.test(sentence)) sentence = sentence.replace(NEAR_PUNCT, '');
    const segs = segmentZh(sentence);
    // Pinyin of the whole sentence at once, so tone changes (一个 yí gè, 不是 bú shì) and
    // readings that depend on context come out right; then handed out character by character.
    let pys = [], k = 0;
    if (mode !== 'hanzi') {
      const han = (sentence.match(/\p{Script=Han}/gu) || []).join('');
      pys = han ? window.pinyinPro.pinyin(han, { type: 'array', toneType: 'symbol' }) : [];
    }
    const take = (t) => erhua(t, [...t].map((c) => (HAN.test(c) ? pys[k++] || '' : c)));
    let capNext = true, glue = true; // capital at sentence/quote start; no space after an opening quote
    const html = segs.map(({ t, w }) => {
      if (!w) {
        if (/^\s+$/.test(t)) return mode === 'pinyin' ? ' ' : '';
        if (mode !== 'pinyin') return esc(t);
        const p = t.replace(/——|[，。！？：；、“”‘’（）《》…]/g, (c) => PUNCT_PY[c] || c);
        if (/[.!?:]/.test(p) || /[“‘]/.test(p)) capNext = true;
        glue = OPENERS.test(t.trim()) || t === '-';
        return esc(p);
      }
      const cls = classify ? classify(t) : '';
      const open = `<span class="w${cls ? ' ' + cls : ''}" data-w="${esc(t)}">`;
      if (mode === 'hanzi' || !HAN.test(t)) { const sp = mode === 'pinyin' && !glue ? ' ' : ''; capNext = false; glue = false; return sp + open + esc(t) + '</span>'; }
      if (mode === 'ruby') {
        const py = take(t), pn = known().get(t) === 'pn';
        return open + [...t].map((c, i) => `<ruby>${esc(c)}<rt>${esc(pn && i === 0 ? cap(py[i] || '') : py[i] || '')}</rt></ruby>`).join('') + '</span>';
      }
      let word = take(t).join('');
      if (capNext || known().get(t) === 'pn') word = cap(word);
      const sp = glue ? '' : ' ';
      capNext = false; glue = false;
      return sp + open + esc(word) + '</span>';
    }).join('');
    return mode === 'pinyin' ? html.replace(/^ /, '').replace(/ {2,}/g, ' ') : html;
  }

  LS.text = {
    esc,
    lang: null, // language of the text being shown (set by the reader)
    script: 'hanzi', // Chinese: 'hanzi' | 'ruby' (pinyin above) | 'pinyin'
    isCJK,
    segmentZh,
    pinyin: (word) => wordPinyin(word),
    plain: (s) => (SPACED.test(s) ? s.replace(/ +/g, '') : s.replace(NEAR_PUNCT, '')), // story text without its word-boundary spaces
    words(s, lang = LS.text.lang) {
      if (isCJK(lang)) return segmentZh(s).filter((x) => x.w).map((x) => x.t);
      return s.match(WORD) || [];
    },
    /* Sentence split that keeps closing quotes with their sentence. */
    sentences(p, lang = LS.text.lang) {
      if (p.includes('\n')) return p.split('\n').flatMap((l) => LS.text.sentences(l, lang)); // dialogue lines
      if (isCJK(lang)) return (p.match(/[^。！？!?…]+(?:[。！？!?…]+[”’」』"]*|$)/g) || [p]).map((x) => x.trim()).filter(Boolean);
      const out = p.match(/[^.!?…]+(?:[.!?…]+[“”"»«’]*|$)/g) || [p];
      // merge fragments that are only quotes/punctuation, and splits after abbreviations
      const res = [];
      out.forEach((s) => {
        const t = s.trim();
        if (!t) return;
        const prev = res[res.length - 1] || '';
        const openQuote = (prev.match(/„/g) || []).length > (prev.match(/“/g) || []).length; // inside „…“
        if (res.length && (openQuote || /^[“”"»«’,;:–-]/.test(t) || /\b(?:z\.B|Nr|Dr|Hr|Fr|ca|usw|bzw)\.$/.test(prev))) res[res.length - 1] += s.trimEnd(); // keeps the original spacing
        else res.push(t);
      });
      return res;
    },
    /* Wrap words in tappable spans; returns HTML. */
    tokenize(sentence, classify, lang = LS.text.lang) {
      if (isCJK(lang)) return tokenizeZh(sentence, classify);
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
    diff(a, b, lang = LS.text.lang) {
      const split = (x) => (isCJK(lang) ? segmentZh(x).map((y) => y.t) : x.split(/(\s+)/).filter(Boolean));
      const ta = split(a), tb = split(b);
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
      if (isCJK(LS.text.lang)) t = t.replace(/(\p{Script=Han}|[，。！？、：；“”]) +(?=\p{Script=Han}|[，。！？、：；“”])/gu, '$1'); // OCR puts spaces between characters
      const nl = isCJK(LS.text.lang) ? '' : ' ';
      let paras = t.split(/\n\s*\n/).map((p) => p.replace(/\n/g, nl).trim()).filter(Boolean);
      if (paras.length <= 1 && t.includes('\n')) {
        // single newlines only: treat lines ending with . ! ? as paragraph ends
        paras = t.split(/(?<=[.!?“”"])\s*\n/).map((p) => p.replace(/\n/g, ' ').trim()).filter(Boolean);
      }
      // very long paragraphs → group every ~5 sentences
      return paras.flatMap((p) => {
        const s = LS.text.sentences(p);
        if (s.length <= 7) return [p];
        const out = [];
        for (let i = 0; i < s.length; i += 5) out.push(s.slice(i, i + 5).join(nl));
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
