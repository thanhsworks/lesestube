/* Lesestube — UI. Talks to data via LS.store, to "smart" features only via LS.Smart. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = LS.store, T = LS.text, esc = T.esc;
  const view = $('#view');
  const st = () => S.get();
  const set = () => st().settings;
  let cleanups = [];
  const onCleanup = (f) => cleanups.push(f);

  /* ───────────── small UI helpers ───────────── */
  const badge = (kind, tip = '') =>
    `<span class="badge ${kind}" title="${esc(tip || (kind === 'live' ? 'Really works, on your device' : 'Simulated — connect an AI service for the real thing'))}">${kind === 'live' ? 'Live' : 'Demo'}</span>`;
  const icon = (name) => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  LS.toast = function (msg, ms = 2600) {
    const t = $('#toast');
    t.innerHTML = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), ms);
  };

  function modal(html, { wide = false, onClose } = {}) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="scrim"></div><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
    root.classList.add('open');
    const close = () => { root.classList.remove('open'); root.innerHTML = ''; onClose && onClose(); document.removeEventListener('keydown', key); };
    const key = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', key);
    $('.scrim', root).onclick = close;
    $$('[data-close]', root).forEach((b) => (b.onclick = close));
    return { el: $('.modal', root), close };
  }

  /* In-page yes/no dialog (the artifact viewer blocks window.confirm). Resolves true on yes. */
  function ask(msg, yes = 'Delete', danger = true) {
    return new Promise((res) => {
      let done = false;
      const m = modal(`<h2>Are you sure?</h2><p>${esc(msg)}</p>
        <div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn ${danger ? 'btn-warn' : ''}" id="ask-yes">${esc(yes)}</button></div>`,
        { onClose: () => { if (!done) res(false); } });
      const y = $('#ask-yes', m.el);
      y.onclick = () => { done = true; m.close(); res(true); };
      y.focus();
    });
  }

  /* Text that exists in several languages (titleEn / titleVi, blurb / blurbVi …): pick the explanation language. */
  function pick(o, key) {
    if (!o) return '';
    const ex = set().explain, cap = ex.charAt(0).toUpperCase() + ex.slice(1);
    return o[key + cap] || o[key + 'En'] || (key === 'blurb' ? o.blurb : '') || o[key + 'Vi'] || '';
  }
  const ZH_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const chLabel = (lang, n) => (lang === 'zh' ? `第${ZH_NUM[n - 1] || n}章` : lang === 'de' ? `Kapitel ${n}` : `Chapter ${n}`);
  const PRAISE = {
    de: { right: 'Richtig! ✓', all: 'Wunderbar!', some: 'Gut gemacht!', none: 'Weiter so!' },
    zh: { right: '答对了！✓', all: '太棒了！', some: '做得好！', none: '加油！' },
  };
  const praise = (k) => (PRAISE[(R.book && R.book.lang) || set().learn] || PRAISE.de)[k];
  const storiesFor = (lang) => LS.STORIES.filter((b) => (b.lang || 'de') === lang);

  /* Chinese can be shown as characters, characters with pinyin above, or pinyin only. */
  function scriptPick() {
    const cur = set().zhScript || 'pinyin';
    const opts = [['hanzi', '汉字'], ['ruby', '<ruby>汉<rt>hàn</rt></ruby><ruby>字<rt>zì</rt></ruby>'], ['pinyin', 'pīnyīn']];
    return `<div class="script-pick" role="radiogroup" aria-label="How to show Chinese">${opts.map(([k, l]) =>
      `<button type="button" role="radio" data-script="${k}" aria-checked="${k === cur}" title="${{ hanzi: 'Characters only', ruby: 'Pinyin above the characters', pinyin: 'Pinyin only' }[k]}">${l}</button>`).join('')}</div>`;
  }
  function bindScriptPick(root, redraw) {
    $$('[data-script]', root).forEach((b) => (b.onclick = async () => {
      S.setting('zhScript', b.dataset.script);
      T.script = b.dataset.script;
      $$('[data-script]', root).forEach((x) => x.setAttribute('aria-checked', x === b));
      if (b.dataset.script !== 'hanzi' && !(await LS.ensurePinyin())) LS.toast('Pinyin needs an internet connection the first time.');
      redraw();
    }));
  }
  /* Draw now; if pinyin is wanted but not loaded yet, draw again once it is. */
  function withPinyin(lang, redraw) {
    if (lang !== 'zh') return;
    T.script = set().zhScript || 'pinyin';
    if (T.script !== 'hanzi' && !window.pinyinPro) LS.ensurePinyin().then((ok) => ok && redraw());
  }

  const lvlRange = (book) => (book.kind === 'story' ? 'A1 – C2' : 'Your text');
  const langName = (c) => (LS.LANGUAGES[c] || {}).name || c;

  /* Watercolour cover for user books (procedural SVG). */
  function coverSVG(title, seed = '') {
    let h = 0;
    for (const c of title + seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    const pals = [
      ['#f6e7cf', '#e8a598', '#9bb59a', '#f2d48f'], ['#eef0e2', '#a9c6d8', '#b9aed6', '#e8c3a0'],
      ['#f7ead9', '#c9d8a8', '#e7b9c4', '#a3c4bc'], ['#f3ecdf', '#d9a066', '#8fb3a6', '#f0cf9a'],
    ];
    const p = pals[Math.floor(rnd() * pals.length)];
    const id = 'f' + Math.floor(rnd() * 1e6);
    const blob = (cx, cy, r, c, o) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * (0.6 + rnd() * 0.5)}" fill="${c}" opacity="${o}"/>`;
    const words = title.split(/\s+/);
    const lines = [];
    words.forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length < 14) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
    return `<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}">
      <defs><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="${Math.floor(rnd() * 99)}"/><feDisplacementMap in="SourceGraphic" scale="22"/><feGaussianBlur stdDeviation="1.2"/></filter></defs>
      <rect width="300" height="400" fill="${p[0]}"/>
      <g filter="url(#${id})">
        ${blob(80 + rnd() * 140, 90 + rnd() * 40, 70, p[3], 0.55)}
        ${blob(220, 120, 50, p[2], 0.35)}
        <path d="M-20 300 Q 70 ${230 + rnd() * 30} 160 280 T 320 ${260 + rnd() * 30} V 420 H -20 Z" fill="${p[2]}" opacity="0.7"/>
        <path d="M-20 340 Q 90 ${300 + rnd() * 20} 200 330 T 330 320 V 420 H -20 Z" fill="${p[1]}" opacity="0.55"/>
      </g>
      <rect x="22" y="22" width="256" height="356" fill="none" stroke="#3b3229" stroke-opacity=".18"/>
      ${lines.slice(0, 4).map((l, i) => `<text x="150" y="${170 + i * 32 - lines.length * 12}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="26" fill="#3b3229">${esc(l)}</text>`).join('')}
    </svg>`;
  }

  /* ───────────── books ───────────── */
  function getBook(id) {
    const s = LS.STORIES.find((b) => b.id === id);
    if (s) return { ...s, kind: 'story' };
    const u = S.loadBook(id);
    return u ? { ...u, kind: 'user' } : null;
  }
  const coverHTML = (book) => (book.cover ? `<img src="${book.cover}" alt="" loading="lazy">` : coverSVG(book.title, book.id));

  function bookCard(book) {
    const pr = st().progress[book.id];
    const n = book.kind === 'story' ? book.chapters.length : book.chapters;
    const done = pr ? Object.keys(pr.done || {}).length : 0;
    const href = book.kind === 'story' ? `#/read/${book.id}/${pr ? pr.chapter : 0}` : `#/book/${book.id}`;
    return `<a class="book" href="${href}" style="--tint:${book.tint || '#e8d9bf'}">
      <div class="cover">${coverHTML(book)}<span class="spine"></span>${book.kind === 'story' ? `<span class="cover-lvl" title="Reading level">${(pr && pr.level) || set().level}</span>` : ''}${pr ? `<span class="cover-tag">${done >= n ? 'Read ✓' : 'Continue'}</span>` : ''}</div>
      <div class="book-meta">
        <h3 translate="no">${esc(book.title)}</h3>
        <p class="sub">${esc(pick(book, 'title') || book.author || '')}</p>
      </div></a>`;
  }

  function levelPills(current, { name = 'lvl', small = false } = {}) {
    return `<div class="level-pills ${small ? 'small' : ''}" role="radiogroup" aria-label="Reading level">${LS.LEVELS.map(
      (l) => `<button role="radio" aria-checked="${l === current}" data-${name}="${l}" class="${l === current ? 'on' : ''}" title="${l} · ${LS.LEVEL_INFO[l].name}">${l}</button>`
    ).join('')}</div>`;
  }


  /* Sliding level bar: tap a stop, drag the marker, or use the arrow keys. */
  function levelBar(cur) {
    const i = LS.levelIndex(cur);
    return `<div class="lvbar" style="--i:${i}">
      <div class="lvbar-head"><span>Your level</span><strong class="lvbar-name">${LS.LEVEL_INFO[cur].name}</strong></div>
      <div class="lvbar-track" role="slider" tabindex="0" aria-label="Your reading level" aria-valuemin="1" aria-valuemax="6" aria-valuenow="${i + 1}" aria-valuetext="${cur} · ${LS.LEVEL_INFO[cur].name}">
        <span class="lvbar-fill"></span>
        ${LS.LEVELS.map((l, k) => `<button class="lvbar-stop ${k <= i ? 'past' : ''}" data-k="${k}" tabindex="-1" aria-label="${l} · ${LS.LEVEL_INFO[l].name}"><i></i><b>${l}</b></button>`).join('')}
        <span class="lvbar-knob">${cur}</span>
      </div>
      <p class="lvbar-blurb">${LS.LEVEL_INFO[cur].blurb}</p>
    </div>`;
  }
  function bindLevelBar(bar) {
    if (!bar) return;
    const track = $('.lvbar-track', bar);
    const setK = (k, commit = true) => {
      k = Math.max(0, Math.min(5, k));
      const l = LS.LEVELS[k];
      bar.style.setProperty('--i', k);
      $('.lvbar-knob', bar).textContent = l;
      $('.lvbar-name', bar).textContent = LS.LEVEL_INFO[l].name;
      $('.lvbar-blurb', bar).textContent = LS.LEVEL_INFO[l].blurb;
      $$('.lvbar-stop', bar).forEach((s, j) => s.classList.toggle('past', j <= k));
      track.setAttribute('aria-valuenow', k + 1);
      track.setAttribute('aria-valuetext', `${l} · ${LS.LEVEL_INFO[l].name}`);
      if (commit && l !== set().level) {
        S.setting('level', l); updateChip();
        // The bar sets the level of every story, including ones you've already opened.
        LS.STORIES.forEach((b) => { const pr = st().progress[b.id]; if (pr) pr.level = l; });
        S.save();
      }
      $$('.cover-lvl').forEach((t) => { t.textContent = l; });
    };
    const kFromX = (x) => {
      const r = track.getBoundingClientRect();
      return Math.round(((x - r.left) / r.width) * 6 - 0.5);
    };
    $$('.lvbar-stop', bar).forEach((b) => (b.onclick = () => setK(+b.dataset.k)));
    let dragging = false;
    track.addEventListener('pointerdown', (e) => { dragging = true; bar.classList.add('dragging'); track.setPointerCapture(e.pointerId); setK(kFromX(e.clientX), false); });
    track.addEventListener('pointermove', (e) => { if (dragging) setK(kFromX(e.clientX), false); });
    const end = (e) => { if (!dragging) return; dragging = false; bar.classList.remove('dragging'); setK(kFromX(e.clientX)); };
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    track.addEventListener('keydown', (e) => {
      const k = LS.levelIndex(set().level);
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setK(k + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setK(k - 1); }
    });
  }


  /* Flag of the language being learned, in the hero headline: “Read [flag] stories at your level.” */
  function starPts(cx, cy, r, rot = -90) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = ((rot + i * 36) * Math.PI) / 180, rr = i % 2 ? r * 0.382 : r;
      p.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2));
    }
    return p.join(' ');
  }
  function flagSVG(code) {
    const h = (body) => `<svg viewBox="0 0 30 20" preserveAspectRatio="none">${body}</svg>`;
    const v3 = (a, b, c) => h(`<rect width="10" height="20" fill="${a}"/><rect x="10" width="10" height="20" fill="${b}"/><rect x="20" width="10" height="20" fill="${c}"/>`);
    const h3 = (a, b, c, mid = 6.67) => h(`<rect width="30" height="20" fill="${b}"/><rect width="30" height="${(20 - mid) / 2}" fill="${a}"/><rect y="${20 - (20 - mid) / 2}" width="30" height="${(20 - mid) / 2}" fill="${c}"/>`);
    switch (code) {
      case 'de': return h3('#2b2622', '#d6402f', '#f1c23a');
      case 'fr': return v3('#2f4f9a', '#fbf6ec', '#d9534a');
      case 'it': return v3('#3f8f57', '#fbf6ec', '#cf4a43');
      case 'es': return h3('#c8423a', '#f1c23a', '#c8423a', 10);
      case 'ja': return h(`<rect width="30" height="20" fill="#fbf6ec"/><circle cx="15" cy="10" r="6" fill="#c8423a"/>`);
      case 'vi': return h(`<rect width="30" height="20" fill="#d6402f"/><polygon points="${starPts(15, 10.5, 6)}" fill="#f1c23a"/>`);
      case 'zh': return h(`<rect width="30" height="20" fill="#d6402f"/><polygon points="${starPts(5, 5, 3)}" fill="#f1c23a"/>` +
        [[10, 2, 15], [12, 4, -15], [12, 7, 0], [10, 9, 15]].map(([x, y, r]) => `<polygon points="${starPts(x, y, 1, -90 + r)}" fill="#f1c23a"/>`).join(''));
      case 'en': return h(`<rect width="30" height="20" fill="#2c3f7a"/><path d="M0,0 30,20 M30,0 0,20" stroke="#fbf6ec" stroke-width="4"/><path d="M0,0 30,20 M30,0 0,20" stroke="#c8423a" stroke-width="1.4"/><path d="M15,0 V20 M0,10 H30" stroke="#fbf6ec" stroke-width="6"/><path d="M15,0 V20 M0,10 H30" stroke="#c8423a" stroke-width="3.4"/>`);
      default: return h(`<rect width="30" height="20" fill="#e4d3b8"/>`);
    }
  }
  function flagMenu(cur) {
    const items = Object.entries(LS.LANGUAGES).sort((a, b) => (b[1].learnable - a[1].learnable));
    return `<div class="flag-menu" role="menu" aria-label="Language to learn" hidden>
      <p class="fm-title">I want to learn</p>
      ${items.map(([c, l]) => `<button type="button" role="menuitemradio" aria-checked="${c === cur}" data-learn="${c}" ${l.learnable ? '' : 'disabled'}>
        <span class="fm-flag">${flagSVG(c)}</span><span class="fm-name">${l.name}<small>${l.native}</small></span>${l.learnable ? (c === cur ? icon('check') : '') : '<em>Soon</em>'}
      </button>`).join('')}
    </div>`;
  }
  /* The Chinese stories are written for Vietnamese speakers, so learning Chinese
   * switches explanations to Vietnamese (and back again when you leave). */
  function setLearn(code) {
    const s = set();
    if (code === 'zh' && s.explain !== 'vi') { s.explainBefore = s.explain; s.explain = 'vi'; }
    else if (code !== 'zh' && s.learn === 'zh' && s.explainBefore) { s.explain = s.explainBefore; delete s.explainBefore; }
    s.learn = code;
    S.save();
  }
  function bindFlagMenu(view) {
    const btn = $('#flagbtn', view), menu = $('.flag-menu', view);
    if (!btn || !menu) return;
    const open = (on) => {
      if (on) {
        const box = menu.offsetParent || menu.parentElement, b = btn.getBoundingClientRect(), r = box.getBoundingClientRect();
        menu.style.top = `${b.bottom - r.top + 6}px`;
        menu.style.left = `${Math.max(0, Math.min(b.left - r.left + b.width / 2 - 120, r.width - 240))}px`;
      }
      menu.hidden = !on; btn.setAttribute('aria-expanded', on);
      if (on) (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button:not([disabled])'))?.focus();
    };
    btn.onclick = (e) => { e.stopPropagation(); open(menu.hidden); };
    menu.onclick = (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-learn]');
      if (!b || b.disabled) return;
      open(false);
      if (b.dataset.learn !== set().learn) { setLearn(b.dataset.learn); updateChip(); route(); }
    };
    const outside = () => open(false);
    const onKey = (e) => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } };
    document.addEventListener('click', outside);
    document.addEventListener('keydown', onKey);
    onCleanup(() => { document.removeEventListener('click', outside); document.removeEventListener('keydown', onKey); });
  }

  /* Home-page animation: an open storybook whose pages keep turning. Pure CSS; still under reduced motion. */
  function flipBook() {
    const zh = set().learn === 'zh';
    const pics = ['rosenhaus', 'mila-tea', 'little-chef', 'pip-candle', 'tulips', 'witch-reading'];
    const page = (img, title) => `<div class="fb-page">${img ? `<img src="assets/img/${img}.jpg" alt="">` : ''}${title ? `<b>${title}</b>` : ''}<i></i></div>`;
    const leaves = [0, 1, 2].map((i) => `<div class="fb-leaf" style="--i:${i}">
      <div class="fb-face fb-front">${page(pics[i * 2], chLabel(set().learn, i + 1))}</div>
      <div class="fb-face fb-back">${page(pics[i * 2 + 1], '')}</div></div>`).join('');
    return `<div class="flipbook" role="img" aria-label="An open storybook with its pages turning">
      <div class="fb-wash"></div>
      <div class="fb-book">
        <div class="fb-cover"></div>
        <div class="fb-left">${page('cherry-picnic', zh ? '从前……' : 'Es war einmal …')}</div>
        <div class="fb-right">${page('', '')}</div>
        ${leaves}
      </div>
      <div class="fb-shadow"></div>
    </div>`;
  }

  /* Moods for the story shelf, so readers can pick what they feel like reading. */
  const MOODS = ['Cosy', 'Food', 'Family & friends', 'Hobbies', 'Travel', 'Nature'];

  /* ═══════════════ LIBRARY ═══════════════ */
  function renderLibrary() {
    const s = set();
    const ub = st().userBooks;
    const L = langName(s.learn);
    view.innerHTML = `
      <section class="hero">
        <div class="hero-text">
          <h1>${set().explain === 'vi' ? 'Đọc truyện' : 'Read'} <span class="flag-pick"><button class="flag-rot" id="flagbtn" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Learning ${L}. Change language" title="Learning ${L} · change"><span class="flag-card">${flagSVG(s.learn)}</span></button></span>${set().explain === 'vi' ? '' : ' stories'} <em>${set().explain === 'vi' ? 'hợp trình độ của bạn.' : 'at your level.'}</em></h1>
          ${flagMenu(s.learn)}
          <p class="lede">Learn by reading what you like ❤️ Choose a story, or add your own book.</p>
          <div class="row"><button type="button" class="btn big" id="to-stories">Start reading ${icon('arrow')}</button><a class="btn big accent" href="#/add">${icon('upload')} Add a book</a></div>
          ${levelBar(s.level)}
        </div>
        <div class="hero-art">${flipBook()}</div>
      </section>

      <ol class="how">
        <li><span>1</span><div><strong>Choose what you like</strong><p>A story below, or your own book: photograph or upload it.</p></div></li>
        <li><span>2</span><div><strong>Read at your level</strong><p>Every story comes in six levels. Switch from A1 to C2 any time.</p></div></li>
        <li><span>3</span><div><strong>Tap a word</strong><p>See its meaning, hear it, and save it to your words.</p></div></li>
      </ol>

      <section class="shelf" id="stories" tabindex="-1">
        <header class="shelf-head"><h2>What do you feel like reading?</h2></header>
        <div class="moods" role="group" aria-label="Filter stories by mood">${['All', '❤️ Favourites', ...MOODS].map((m, i) => `<button type="button" data-mood="${m}" aria-pressed="${i === 0}">${m}</button>`).join('')}</div>
        <div class="books" id="story-books">${storiesFor(s.learn).map((b) => {
            const fav = !!(st().favs || {})[b.id];
            return `<div class="book-item" data-id="${b.id}" data-base="${b.base || b.id}">${bookCard({ ...b, kind: 'story' })}<button type="button" class="fav" aria-pressed="${fav}" aria-label="${fav ? 'Remove' : 'Add'} “${esc(b.title)}” ${fav ? 'from' : 'to'} your favourites" title="${fav ? 'In your favourites' : 'Add to favourites'}">${fav ? '❤️' : '🤍'}</button></div>`;
          }).join('')}
          <a class="book add-card" href="#/add"><div class="cover"><div><span class="add-heart" aria-hidden="true">❤️</span><strong>Not your kind of story?</strong><span>Add a book you like and read it at your level.</span></div></div><div class="book-meta"><h3>Add your own book</h3><p class="sub">Novel, comic, recipe…</p></div></a>
        </div>
        <p class="moods-none" hidden></p>
      </section>

      <section class="shelf mine">
        <header class="shelf-head"><h2>Your own books</h2>${ub.length ? `<a class="btn ghost sm" href="#/add">${icon('upload')} Add a book</a>` : ''}</header>
        ${ub.length
          ? `<div class="books">${ub.map((b) => bookCard({ ...b, kind: 'user' })).join('')}</div>`
          : `<a class="empty" href="#/add"><img src="assets/img/raccoon-reading.jpg" alt=""><div><h3>Read your own books here too</h3><p>Photograph a page or upload a file. Every word becomes tappable.</p><span class="btn ghost sm">${icon('upload')} Add a book</span></div></a>`}
      </section>

      <footer class="foot">Free and private: no account, everything stays on this device. <a href="#/about">What works and what’s a demo?</a></footer>`;
    bindLevelBar($('.lvbar', view));
    bindFlagMenu(view);
    const cards = $$('#story-books .book-item', view);
    cards.forEach((c) => { c.dataset.moods = (getBook(c.dataset.id).moods || []).join('|'); });
    let mood = 'All';
    const applyMood = () => {
      const favs = st().favs || {};
      let shown = 0;
      cards.forEach((c) => {
        const on = mood === 'All' || (mood === '❤️ Favourites' ? !!favs[c.dataset.id] : c.dataset.moods.split('|').includes(mood));
        c.hidden = !on; shown += on;
      });
      const none = $('.moods-none', view);
      none.hidden = shown > 0;
      none.innerHTML = mood === '❤️ Favourites' ? 'No favourites yet. Tap the 🤍 on a story you like.' : 'No story with that mood yet. <a href="#/add">Add your own book</a>.';
    };
    $$('[data-mood]', view).forEach((b) => (b.onclick = () => {
      mood = b.dataset.mood;
      $$('[data-mood]', view).forEach((x) => x.setAttribute('aria-pressed', x === b));
      applyMood();
    }));
    $$('.fav', view).forEach((b) => (b.onclick = () => {
      const id = b.closest('.book-item').dataset.id, title = getBook(id).title;
      const state = st(); state.favs = state.favs || {};
      const on = !state.favs[id];
      if (on) state.favs[id] = Date.now(); else delete state.favs[id];
      S.save();
      b.textContent = on ? '❤️' : '🤍';
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} “${title}” ${on ? 'from' : 'to'} your favourites`);
      b.title = on ? 'In your favourites' : 'Add to favourites';
      b.classList.remove('pop'); void b.offsetWidth; if (on) b.classList.add('pop');
      LS.toast(on ? `❤️ Added “${title}” to your favourites` : `Removed “${title}” from your favourites`);
      applyMood();
    }));
    $('#to-stories', view).onclick = () => { const sh = $('#stories', view); sh.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); sh.focus({ preventScroll: true }); };
  }

  /* ═══════════════ ADD A BOOK (chooser) ═══════════════ */
  function renderAdd() {
    view.innerHTML = `
      <section class="tool narrow">
        <h1>Add your own book</h1>
        <p class="lede">Turn any ${langName(set().learn)} text into a story you can read here, with tap-a-word and read-aloud.</p>
        <div class="choices">
          <a class="choice" href="#/scan"><img src="assets/img/candle-hall.jpg" alt=""><div><h2>${icon('camera')} Photograph a page</h2><p>Use your phone camera on a paper book. You can fix any mistakes before saving.</p></div></a>
          <a class="choice" href="#/upload"><img src="assets/img/raccoon-reading.jpg" alt=""><div><h2>${icon('upload')} Upload a file</h2><p>PDF, EPUB, TXT, JPG or PNG. Split into chapters automatically.</p></div></a>
        </div>
        <p class="tiny center">${badge('live')} Text is read on your device. Nothing is uploaded anywhere.</p>
      </section>`;
  }

  /* ═══════════════ BOOK PAGE ═══════════════ */
  function renderBook(id) {
    const book = getBook(id);
    if (!book) return notFound();
    const p = S.progress(id);
    const lvl = p.level || set().level;
    const chs = book.chapters;
    view.innerHTML = `
      <section class="bookpage" style="--tint:${book.tint || '#e8d9bf'}">
        <a class="back" href="#/">${icon('back')} Library</a>
        <div class="bookpage-grid">
          <div class="big-cover">${coverHTML(book)}<span class="spine"></span></div>
          <div class="bookpage-info">
            <p class="eyebrow">${book.kind === 'story' ? 'Lesestube original · ' + langName(book.lang) : 'My book · ' + esc(book.source || 'import')}</p>
            <h1 translate="no" lang="${book.lang}">${esc(book.title)}</h1>
            ${pick(book, 'title') ? `<p class="sub">${esc(pick(book, 'title'))}</p>` : ''}
            ${pick(book, 'blurb') ? `<p class="lede">${esc(pick(book, 'blurb'))}</p>` : ''}
            ${book.kind === 'story' ? `<div class="hero-level"><span>Read at</span>${levelPills(lvl)}</div>
              <p class="level-blurb">${LS.LEVEL_INFO[lvl].blurb}</p>` : ''}
            <div class="row">
              <a class="btn" href="#/read/${id}/${p.chapter || 0}">${p.updated ? 'Continue reading' : 'Start reading'}</a>
              ${book.kind === 'story' ? `<a class="btn ghost" href="#/compare/${id}/${p.chapter || 0}">${icon('compare')} Compare levels</a>` : `<a class="btn ghost" href="#/edit/${id}">${icon('marker')} Edit book</a>`}
            </div>
            <ol class="chapters">${chs.map((c, i) => `
              <li><a href="#/read/${id}/${i}">
                ${c.art ? `<img src="${c.art}" alt="">` : `<span class="num">${i + 1}</span>`}
                <span><strong translate="no" lang="${book.lang}">${esc(c.title)}</strong>${pick(c, 'title') ? `<em>${esc(pick(c, 'title'))}</em>` : ''}</span>
                ${p.done && p.done[i] ? `<span class="check" title="Completed">${icon('check')}</span>` : ''}
              </a></li>`).join('')}</ol>
          </div>
        </div>
      </section>`;
    $$('[data-lvl]', view).forEach((b) => (b.onclick = () => { S.touch(id, { level: b.dataset.lvl }); renderBook(id); }));
    const del = $('#del');
    if (del) del.onclick = async () => { if (await ask('Remove this book and its progress from this device?', 'Remove')) { S.deleteBook(id); location.hash = '#/'; } };
  }

  /* ═══════════════ EDIT A BOOK (your own books) ═══════════════ */
  function renderEdit(id) {
    const orig = S.loadBook(id);
    if (!orig) return notFound();
    const b = JSON.parse(JSON.stringify(orig)); // draft; saved only on “Save changes”
    b.chapters = b.chapters.map((c) => ({ title: c.title, text: c.paras.join('\n\n') }));
    let dirty = false;

    const sync = () => {
      b.title = $('#ed-title').value;
      b.author = $('#ed-author').value;
      $$('.ed-ch', view).forEach((li) => {
        const c = b.chapters[+li.dataset.i];
        c.title = $('[data-f="title"]', li).value;
        c.text = $('[data-f="text"]', li).value;
      });
    };
    const words = (t) => T.words(t).length;

    function draw(focus) {
      view.innerHTML = `
        <section class="tool narrow editor">
          <a class="back" href="#/book/${id}">${icon('back')} Back to the book</a>
          <h1>Edit book</h1>
          <div class="ed-top">
            <div class="ed-cover">
              <div class="cover">${b.cover ? `<img src="${b.cover}" alt="">` : coverSVG(b.title || 'Mein Buch', b.id)}<span class="spine"></span></div>
              <label class="btn ghost sm">${icon('image')} Change picture<input type="file" accept="image/*" id="covin" hidden></label>
              ${b.cover ? `<button class="link sm" id="covrm">Use the painted cover</button>` : ''}
            </div>
            <div class="ed-meta">
              <label class="field">Title<input id="ed-title" value="${esc(b.title || '')}" placeholder="Book title"></label>
              <label class="field">Author (optional)<input id="ed-author" value="${esc(b.author || '')}" placeholder="Who wrote it?"></label>
              <p class="tiny">${b.chapters.length} ${b.chapters.length === 1 ? 'chapter' : 'chapters'} · ${b.chapters.reduce((n, c) => n + words(c.text), 0).toLocaleString()} words</p>
            </div>
          </div>

          <h2>Chapters</h2>
          <p class="muted">Edit the text freely. Leave an empty line between paragraphs.</p>
          <ol class="ed-chapters">${b.chapters.map((c, i) => `
            <li class="ed-ch" data-i="${i}">
              <div class="ed-ch-head">
                <span class="num">${i + 1}</span>
                <input data-f="title" value="${esc(c.title || '')}" placeholder="Chapter title" aria-label="Chapter ${i + 1} title">
                <div class="ed-acts">
                  <button class="iconbtn sm" data-up title="Move up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button>
                  <button class="iconbtn sm" data-down title="Move down" ${i === b.chapters.length - 1 ? 'disabled' : ''}>${icon('down')}</button>
                  <button class="iconbtn sm" data-delch title="Delete chapter">${icon('trash')}</button>
                </div>
              </div>
              <textarea data-f="text" rows="${Math.min(16, Math.max(5, Math.ceil(c.text.length / 90)))}" lang="${b.lang || 'de'}" placeholder="Write or paste the chapter text here…">${esc(c.text)}</textarea>
              <p class="tiny" data-wc>${words(c.text)} words</p>
            </li>`).join('')}</ol>
          <button class="btn ghost" id="addch">${icon('plus')} Add a chapter</button>

          <div class="ed-bar">
            <button class="link danger" id="delbook">${icon('trash')} Delete book</button>
            <span class="grow"></span>
            <a class="btn ghost" href="#/book/${id}" id="cancel">Cancel</a>
            <button class="btn" id="save">Save changes</button>
          </div>
        </section>`;
      bind();
      if (focus) { const el = $(focus, view); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } }
    }

    function bind() {
      view.oninput = (e) => {
        dirty = true;
        if (e.target.dataset.f === 'text') $('[data-wc]', e.target.closest('.ed-ch')).textContent = words(e.target.value) + ' words';
      };
      onCleanup(() => { view.oninput = null; });
      $$('.ed-ch', view).forEach((li) => {
        const i = +li.dataset.i;
        $('[data-up]', li).onclick = () => { sync(); [b.chapters[i - 1], b.chapters[i]] = [b.chapters[i], b.chapters[i - 1]]; dirty = true; draw(`.ed-ch[data-i="${i - 1}"] [data-f="title"]`); };
        $('[data-down]', li).onclick = () => { sync(); [b.chapters[i + 1], b.chapters[i]] = [b.chapters[i], b.chapters[i + 1]]; dirty = true; draw(`.ed-ch[data-i="${i + 1}"] [data-f="title"]`); };
        $('[data-delch]', li).onclick = async () => {
          sync();
          if (b.chapters.length === 1) return LS.toast('A book needs at least one chapter. Delete the whole book instead.');
          if (!(await ask(`Delete chapter ${i + 1}${b.chapters[i].title ? ` “${b.chapters[i].title}”` : ''}?`))) return;
          b.chapters.splice(i, 1); dirty = true; draw();
        };
      });
      $('#addch').onclick = () => { sync(); b.chapters.push({ title: `Kapitel ${b.chapters.length + 1}`, text: '' }); dirty = true; draw(`.ed-ch[data-i="${b.chapters.length - 1}"] textarea`); };
      $('#covin').onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        sync();
        try {
          const img = await createImageBitmap(f);
          const sc = Math.min(1, 600 / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          b.cover = c.toDataURL('image/jpeg', 0.82); dirty = true; draw();
        } catch { LS.toast('That picture could not be opened.'); }
      };
      const rm = $('#covrm');
      if (rm) rm.onclick = () => { sync(); delete b.cover; dirty = true; draw(); };
      $('#cancel').onclick = async (e) => { if (!dirty) return; e.preventDefault(); const to = e.currentTarget.getAttribute('href'); if (await ask('Discard your changes?', 'Discard')) location.hash = to; };
      $('#delbook').onclick = async () => {
        if (!(await ask(`Delete “${orig.title}” and your reading progress for it? This cannot be undone.`))) return;
        S.deleteBook(id); LS.toast('Book deleted'); location.hash = '#/';
      };
      $('#save').onclick = () => {
        sync();
        const title = b.title.trim();
        if (!title) { LS.toast('Please give the book a title.'); $('#ed-title').focus(); return; }
        const chapters = b.chapters
          .map((c, i) => ({ title: c.title.trim() || `Kapitel ${i + 1}`, paras: T.paragraphs(c.text) }))
          .filter((c) => c.paras.length);
        if (!chapters.length) return LS.toast('Add some text to at least one chapter.');
        const out = { ...orig, title, author: b.author.trim(), chapters };
        if (b.cover) out.cover = b.cover; else delete out.cover;
        try { S.saveBook(out); } catch { return LS.toast('Not enough storage on this device to save this.', 4000); }
        const p = S.progress(id);
        if (p.chapter >= chapters.length) S.touch(id, { chapter: chapters.length - 1, para: 0, frac: 0 });
        dirty = false;
        LS.toast('Saved');
        location.hash = `#/book/${id}`;
      };
    }
    draw();
  }

  /* ═══════════════ READER ═══════════════ */
  const R = {}; // reader state
  const TOP = () => ($('.rbar') ? $('.rbar').getBoundingClientRect().bottom + 12 : 120);

  function renderReader(id, ch) {
    const book = getBook(id);
    ch = +ch;
    if (!book || !book.chapters[ch]) return notFound();
    const p = S.progress(id);
    Object.assign(R, {
      book, id, ch,
      level: book.kind === 'story' ? p.level || set().level : set().level,
      mode: 'original', adapted: null,
    });
    const chap = book.chapters[ch];
    const isStory = book.kind === 'story';
    const lang = book.lang || set().learn;
    T.lang = lang;

    view.innerHTML = `
      <div class="reader">
        <div class="rbar">
          <a class="iconbtn" href="${isStory ? '#/' : '#/book/' + id}" title="Back to library" aria-label="Back">${icon('back')}</a>
          <div class="rbar-title">
            <strong translate="no">${esc(book.title)}</strong>
            <select id="chsel" aria-label="Chapter" ${book.chapters.length > 1 ? '' : 'hidden'}>${book.chapters.map((c, i) => `<option value="${i}" ${i === ch ? 'selected' : ''}>${i + 1}. ${esc(c.title)}</option>`).join('')}</select>
          </div>
          <div class="rbar-levels"><span class="rbar-label">Level</span>${isStory
            ? levelPills(R.level, { name: 'rl', small: true })
            : `<div class="level-pills small"><button data-mode="original" class="on">Original</button><button data-mode="adapted">Simplify · ${set().level}</button></div>`}</div>
          <div class="rbar-tools">
            <button class="tbtn ${set().showTr ? 'on' : ''}" id="trbtn" title="Show the whole chapter translated" aria-pressed="${!!set().showTr}">${icon('translate')}<span>Translation</span></button>
            <button class="tbtn" id="listen" title="Read the text aloud">${icon('play')}<span>Listen</span></button>
            ${isStory ? `<a class="tbtn" href="#/compare/${id}/${ch}" title="See two levels side by side">${icon('compare')}<span>Compare</span></a>` : `<a class="tbtn" href="#/edit/${id}" title="Rename or edit this book">${icon('marker')}<span>Edit</span></a>`}
          </div>
          <div class="rprogress"><span></span></div>
        </div>

        <article class="page" lang="${book.lang || set().learn}">
          ${chap.art ? `<figure class="ch-art"><img src="${chap.art}" alt=""></figure>` : ''}
          ${book.chapters.length > 1 ? `<p class="ch-num">${chLabel(lang, ch + 1)} <span>of ${book.chapters.length}</span></p>` : ''}
          <h1 class="ch-title" translate="no">${esc(chap.title)}</h1>
          ${pick(chap, 'title') ? `<p class="ch-sub">${esc(pick(chap, 'title'))}</p>` : ''}
          ${lang === 'zh' ? scriptPick() : ''}
          ${set().tipSeen ? '' : `<div class="coach" id="coach">
            <p><strong>How to read here</strong></p>
            <ul><li>${icon('star')} <b>Tap any word</b> to see what it means.</li>
            <li>${icon('compare')} <b>Too hard or too easy?</b> Change the level at the top. You won’t lose your place.</li>
            <li>${icon('play')} <b>Listen</b> to hear the story read aloud.</li></ul>
            <button class="btn sm" id="coach-ok">Got it</button></div>`}
          <div id="adapt-note"></div>
          <div id="tr-note"></div>
          <div class="text${lang === 'zh' ? ' zh' : ''}" id="text" translate="no"></div>
          <div class="legend" id="legend"></div>
          <section class="phrases" id="phrases" hidden></section>
          <section class="quiz" id="quiz"></section>
          <nav class="ch-nav">
            ${ch > 0 ? `<a class="btn ghost" href="#/read/${id}/${ch - 1}">${icon('back')} ${esc(book.chapters[ch - 1].title)}</a>` : '<span></span>'}
            ${ch < book.chapters.length - 1 ? `<a class="btn" href="#/read/${id}/${ch + 1}">${esc(book.chapters[ch + 1].title)} ${icon('arrow')}</a>` : `<a class="btn ghost" href="#/">Back to the library</a>`}
          </nav>
        </article>
      </div>`;

    renderText();
    renderPhrases();
    renderQuiz();
    withPinyin(lang, () => { if (R.id === id && R.ch === ch) { keepPlace(renderText); renderPhrases(); renderQuiz(); } });
    bindScriptPick(view, () => { keepPlace(renderText); renderPhrases(); renderQuiz(); });

    $('#chsel').onchange = (e) => (location.hash = `#/read/${id}/${e.target.value}`);
    $$('[data-rl]', view).forEach((b) => (b.onclick = () => switchLevel(b.dataset.rl)));
    $$('[data-mode]', view).forEach((b) => (b.onclick = () => switchMode(b.dataset.mode)));
    const ok = $('#coach-ok');
    if (ok) ok.onclick = () => { S.setting('tipSeen', true); $('#coach').remove(); };
    $('#listen').onclick = () => Audio.toggle();
    $('#trbtn').onclick = (e) => {
      S.setting('showTr', !set().showTr);
      e.currentTarget.classList.toggle('on', set().showTr);
      e.currentTarget.setAttribute('aria-pressed', set().showTr);
      keepPlace(renderText);
    };
    $('#text').addEventListener('click', onWordClick);
    $('#phrases').addEventListener('click', onWordClick);

    // restore place
    if (p.chapter === ch && (p.para || p.frac)) requestAnimationFrame(() => scrollToPlace(p.para || 0, p.frac || 0));
    else window.scrollTo(0, 0);
    S.touch(id, { chapter: ch, level: isStory ? R.level : p.level });

    let tm;
    const onScroll = () => {
      updateProgressBar();
      clearTimeout(tm);
      tm = setTimeout(() => { const pl = currentPlace(); S.touch(id, { chapter: ch, para: pl.para, frac: pl.frac }); }, 350);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onCleanup(() => window.removeEventListener('scroll', onScroll));
    updateProgressBar();
  }

  function paras() {
    const c = R.book.chapters[R.ch];
    if (R.book.kind === 'story') return c.text[R.level];
    return R.mode === 'adapted' && R.adapted ? R.adapted : c.paras;
  }

  function classifier() {
    const lang = R.book.lang || set().learn;
    const L = LS.levelIndex(R.book.kind === 'story' ? R.level : set().level);
    const hl = set().highlight;
    const saved = new Set(st().vocab.map((v) => v.word.toLowerCase()).concat(st().vocab.map((v) => v.lemma.toLowerCase())));
    return (w) => {
      const lw = w.toLowerCase();
      if (saved.has(lw)) return 'saved';
      if (!hl) return '';
      const info = LS.Smart.wordInfo(w, lang);
      if (info.known) {
        const wl = LS.levelIndex(info.lvl);
        if (wl > L) return 'hard';
        if (wl === L && L > 0) return 'new';
        return '';
      }
      return w.length >= 11 ? 'hard' : '';
    };
  }

  /* Who is speaking: one name per line that opens with a quotation mark (js/data/speakers.js).
   * Returns, paragraph by paragraph and line by line, the speaker's names or null. */
  const NAME_AT = { de: 0, en: 1, zh: 2, vi: 3 };
  function speakers(book, level) {
    const cast = LS.SPEAKERS && LS.SPEAKERS[book.base || book.id];
    const who = cast && cast[book.lang] && cast[book.lang][level];
    if (!who) return null;
    const codes = Object.keys(cast.names).filter((c) => who.includes(c));
    // the same person under two labels ("Barista", then "Theo") keeps one colour
    const tone = (c) => codes.findIndex((x) => x.toLowerCase() === c.toLowerCase()) % 5;
    let i = 0;
    return book.chapters[0].text[level].map((p) => p.split('\n').map((l) => {
      if (!/^[„“]/.test(l)) return null;
      const c = who[i++], n = cast.names[c];
      return n ? { names: n, tone: tone(c) } : null;
    }));
  }
  /* The label sits outside the sentence, so reading aloud skips it. */
  const whoTag = (w, lang) => {
    if (!w) return '';
    const n = w.names[NAME_AT[lang] ?? 1];
    return `<b class="who who-${w.tone}" translate="no">${lang === 'zh' ? T.tokenize(n, null) : esc(n)}</b> `;
  };

  function renderText() {
    const cls = classifier();
    let si = 0;
    const tr = !!set().showTr;
    $('#text').classList.toggle('with-tr', tr);
    $('#text').dataset.script = T.lang === 'zh' ? T.script : '';
    const cast = R.book.kind === 'story' ? speakers(R.book, R.level) : null;
    $('#text').innerHTML = paras()
      .map((p, pi) => {
        const said = (cast && cast[pi]) || [];
        const gap = T.isCJK(T.lang) && T.script !== 'pinyin' ? '' : ' ';
        const line = (l) => T.sentences(l).map((s) => `<span class="s" data-s="${si++}" data-t="${esc(T.plain(s))}">${T.tokenize(s, cls)}</span>`).join(gap);
        const para = `<p class="para${said[0] ? ' talk' : ''}" data-p="${pi}">${p.split('\n').map((l, li) => whoTag(said[li], T.lang) + line(l)).join('<br>')}</p>`; // dialogue: one line per speaker
        return tr ? `<div class="pair">${para}<p class="tr" data-tr="${pi}" lang="${set().explain}"><span class="muted">Translating…</span></p></div>` : para;
      })
      .join('');
    if (tr) fillTranslations(); else $('#tr-note').innerHTML = '';
    $('#legend').innerHTML = (set().highlight
      ? `<span><i class="sw new"></i>New at this level</span><span><i class="sw hard"></i>Harder words</span><span><i class="sw saved"></i>Your saved words</span>`
      : `<span><i class="sw saved"></i>Your saved words</span>`) +
      `<button class="link sm" id="hl">${set().highlight ? 'Hide' : 'Show'} word colours</button>`;
    $('#hl').onclick = () => { S.setting('highlight', !set().highlight); keepPlace(renderText); };
  }


  /* Everyday phrases from the story, ready to use: tap a word, or hear the whole phrase. */
  function renderPhrases() {
    const box = $('#phrases'), list = R.book.chapters[R.ch].phrases || [];
    if (!box) return;
    box.hidden = !list.length;
    box.innerHTML = `<header><h2>Useful phrases</h2><p class="muted">From this story, ready to use today. Tap the speaker to hear one.</p></header>
      <ul>${list.map(([t, gloss], n) => `<li>
        <button class="iconbtn sm" data-ph="${n}" data-say="${esc(T.plain(t))}" title="Hear it" aria-label="Hear it">${icon('sound')}</button>
        <div><p class="ph-t" translate="no" lang="${T.lang}"><span class="s" data-t="${esc(T.plain(t))}">${T.tokenize(t, null)}</span></p>
        <p class="ph-g" translate="no">${esc(gloss)}</p></div></li>`).join('')}</ul>`;
    $$('[data-say]', box).forEach((b) => (b.onclick = () => { Audio.pause(); if (Audio.phrase(+b.dataset.ph, list.length)) return; LS.Smart.speech.speak(b.dataset.say, { lang: T.lang, rate: set().rate, voiceURI: set().voice }); }));
  }

  /* Whole-chapter translation. Built-in stories carry a hand-written English translation;
   * your own books go through LS.Smart.translate (browser translator or a connected AI). */
  const trCache = new Map();
  async function fillTranslations() {
    const book = R.book, ch = R.ch, to = set().explain;
    const src = paras();
    const from = book.lang || set().learn;
    const key = [book.id, ch, R.mode, to, book.kind === 'story' ? R.level : src.join('|').length].join(':');
    const note = $('#tr-note');
    let out = trCache.get(key), info = '', live = true;
    if (!out) {
      const chap = book.chapters[ch];
      const own = book.kind === 'story' && to !== from && chap[to] && chap[to][R.level];
      const base = book.kind === 'story' && ['en', 'vi'].find((l) => l !== from && chap[l] && chap[l][R.level]);
      if (own) {
        out = own.slice();
        info = `Hand-written translation of the ${R.level} text, paragraph by paragraph.`;
      } else if (base && to !== from) {
        out = chap[base][R.level].slice();
        info = `Hand-written translation of the ${R.level} text, paragraph by paragraph.`;
        const t = await Promise.all(out.map((x) => LS.Smart.translate(x, base, to)));
        if (t.every(Boolean)) { out = t.map((x) => x.text); info = `Translated into ${langName(to)} on your device from the hand-written ${langName(base)}.`; }
        else info = `Shown in ${langName(base)}: your browser has no built-in translator for ${langName(to)}.`;
      } else if (to === from) {
        out = src.slice(); info = 'Your explanation language is the same as the book’s language.';
      } else {
        const t = [];
        for (let i = 0; i < src.length; i++) {
          const r = await LS.Smart.translate(src[i], from, to);
          if (!r) break;
          t.push(r.text);
          const el = $(`.tr[data-tr="${i}"]`);
          if (el && R.book === book && R.ch === ch) el.textContent = r.text;
        }
        if (t.length === src.length) { out = t; info = `Machine translation by your browser into ${langName(to)}.`; }
        else {
          out = null; live = false;
          info = 'Translating your own books needs a browser with a built-in translator (recent Chrome or Edge) or a connected AI service (Settings → AI service).';
        }
      }
      if (out) trCache.set(key, { out, info });
    } else ({ out, info } = out);
    if (R.book !== book || R.ch !== ch || !set().showTr) return; // reader moved on meanwhile
    const cast = book.kind === 'story' ? speakers(book, R.level) : null;
    $$('.tr').forEach((el) => {
      const i = +el.dataset.tr;
      const lines = ((out && out[i]) || '').split('\n');
      const said = cast && cast[i] && cast[i].length === lines.length ? cast[i] : [];
      el.innerHTML = out ? lines.map((l, k) => whoTag(said[k], to) + esc(l)).join('<br>') : '<span class="muted">No translation available.</span>';
    });
    note.innerHTML = `<p class="note">${badge(live ? 'live' : 'demo', live ? 'Works on your device' : 'Needs a translator')} ${esc(info)}</p>`;
  }

  function currentPlace() {
    const top = TOP();
    const ps = $$('#text .para');
    for (const p of ps) {
      const r = p.getBoundingClientRect();
      if (r.bottom > top) return { para: +p.dataset.p, frac: Math.max(0, Math.min(1, (top - r.top) / r.height)) };
    }
    return { para: Math.max(0, ps.length - 1), frac: 1 };
  }
  function scrollToPlace(para, frac) {
    const p = $(`#text .para[data-p="${para}"]`);
    if (!p) return;
    const r = p.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + r.height * frac - TOP(), behavior: 'instant' });
  }
  function keepPlace(fn) {
    const pl = currentPlace();
    const atTop = window.scrollY < 40;
    fn();
    if (!atTop) scrollToPlace(pl.para, pl.frac);
    return pl;
  }
  function updateProgressBar() {
    const art = $('.page'), bar = $('.rprogress span');
    if (!art || !bar) return;
    const r = art.getBoundingClientRect();
    const total = r.height - window.innerHeight + TOP();
    const f = total > 0 ? Math.max(0, Math.min(1, (TOP() - r.top) / total)) : 1;
    const chF = (R.ch + f) / R.book.chapters.length;
    bar.style.width = (f * 100).toFixed(1) + '%';
    bar.title = `Chapter ${Math.round(f * 100)}% · Book ${Math.round(chF * 100)}%`;
  }

  function switchLevel(lvl) {
    if (lvl === R.level) return;
    Audio.stop();
    const from = R.level;
    R.level = lvl;
    const pl = keepPlace(renderText);
    renderQuiz();
    $$('[data-rl]', view).forEach((b) => { b.classList.toggle('on', b.dataset.rl === lvl); b.setAttribute('aria-checked', b.dataset.rl === lvl); });
    S.touch(R.id, { level: lvl });
    flashPara(pl.para);
    LS.toast(`${from} → <strong>${lvl}</strong> · same place, paragraph ${pl.para + 1} of ${paras().length}`);
  }
  function flashPara(i) {
    const p = $(`#text .para[data-p="${i}"]`);
    if (p) { p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); }
  }

  async function switchMode(mode) {
    $$('[data-mode]', view).forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    R.mode = mode;
    if (mode === 'adapted' && !R.adapted) {
      $('#adapt-note').innerHTML = `<p class="note">Simplifying…</p>`;
      const out = await Promise.all(R.book.chapters[R.ch].paras.map((p) => LS.Smart.adapt(p, set().level)));
      R.adapted = out.map((o) => o.text);
      R.adaptLive = out[0] && out[0].live;
    }
    $('#adapt-note').innerHTML = mode === 'adapted'
      ? `<p class="note">${R.adaptLive ? badge('live', 'Rewritten by your connected AI service') : badge('demo')} ${R.adaptLive ? 'Rewritten by your AI service for' : 'Simulated simplification for'} ${set().level}: ${R.adaptLive ? '' : 'long sentences are split at commas and conjunctions. A real AI service would rewrite vocabulary and grammar too.'}</p>`
      : '';
    keepPlace(renderText);
  }

  /* ───────────── word card ───────────── */
  async function onWordClick(e) {
    const w = e.target.closest('.w');
    if (!w) return;
    $$('.w.active').forEach((x) => x.classList.remove('active'));
    w.classList.add('active');
    const word = w.dataset.w;
    const sEl = w.closest('.s');
    const sentence = sEl ? sEl.dataset.t : (T.isCJK(T.lang) ? w.dataset.w : w.parentElement.textContent.trim());
    const lang = (R.book && R.book.lang) || set().learn;
    openWordCard(w, word, sentence, lang, (R.book && R.book.title) || '', R.id);
  }

  const POS = { pn: 'name', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', pron: 'pronoun', art: 'article', part: 'particle', num: 'number', intj: 'interjection', poss: 'possessive' };
  const ART = { 'n:m': 'der', 'n:f': 'die', 'n:n': 'das', 'n:pl': 'die (pl.)' };

  async function openWordCard(anchor, word, sentence, lang, bookTitle, bookId) {
    const card = $('#wordcard');
    card.innerHTML = `<div class="wc-loading"><span class="dot"></span> Looking up <strong>${esc(word)}</strong>…</div>`;
    card.classList.add('open');
    placeCard(card, anchor);
    const level = R.level || set().level;
    const [r] = await Promise.all([LS.Smart.lookup(word, { lang, explain: set().explain, sentence, level }), lang === 'zh' ? LS.ensurePinyin() : null]);
    const py = lang === 'zh' && window.pinyinPro ? T.pinyin(r.lemma || word) : '';
    const saved = S.hasWord(r.lemma || word);
    const posLabel = r.pos ? (r.pos.startsWith('n') ? 'noun' : POS[r.pos] || r.pos) : '';
    const art = lang === 'de' && r.pos && ART[r.pos];
    const exHTML = lang === 'zh' ? esc(sentence).replace(esc(word), '<b>$&</b>') : esc(sentence).replace(new RegExp(`(^|[^\\p{L}])(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^\\p{L}]|$)`, 'u'), '$1<b>$2</b>');
    card.innerHTML = `
      <div class="wc-head">
        <div class="wc-word">${art ? `<span class="wc-art ${r.pos.slice(2)}">${art}</span>` : ''}<strong translate="no" lang="${lang}">${esc(r.lemma || word)}</strong>${py ? `<span class="wc-py">${esc(py)}</span>` : ''}
          ${r.lemma && r.lemma.toLowerCase() !== word.toLowerCase() ? `<span class="wc-form">from “${esc(word)}”</span>` : ''}</div>
        <div class="wc-tags">${posLabel ? `<span class="tag">${posLabel}</span>` : ''}${r.level ? `<span class="tag lvl">${r.level}</span>` : ''}
          <button class="iconbtn sm" data-x title="Close">${icon('x')}</button></div>
      </div>
      ${r.found
        ? `<p class="wc-tr">${esc(r.translation || '')}</p>
           ${r.explanation ? `<p class="wc-note">${esc(r.explanation)}</p>` : ''}
           ${r.compound ? `<p class="wc-note">Compound word: <b>${esc(r.compound.head)}</b>${r.compound.headGloss ? ` (${esc(r.compound.headGloss)})` : ''} + <b>${esc(r.lemma)}</b> (${esc(r.translation)}).</p>` : ''}`
        : `<p class="wc-note">Not in the offline sample dictionary yet${LS.Smart.hasBrowserTranslator() ? ', and your browser’s translator couldn’t help' : ''}.
           ${LS.Smart.hasBrowserTranslator() ? '' : 'In Chrome, the built-in translator fills these gaps automatically.'}
           <a href="https://${lang}.wiktionary.org/wiki/${encodeURIComponent(word)}" target="_blank" rel="noopener">Look it up on Wiktionary ↗</a></p>`}
      <blockquote class="wc-ex"><span class="label">In this story</span><span translate="no" lang="${lang}">${exHTML}</span>
        <button class="link sm" data-trs>${icon('translate')} Translate sentence</button><span class="wc-trs"></span></blockquote>
      <div class="wc-actions">
        <button class="btn ghost sm" data-say>${icon('sound')} Hear it</button>
        <button class="btn sm ${saved ? 'saved' : ''}" data-save ${!r.found && !r.translation ? 'disabled' : ''}>${icon(saved ? 'check' : 'star')} ${saved ? 'Saved' : 'Save word'}</button>
      </div>
      <p class="wc-src">${badge('live', 'Works on your device')} Source: ${esc(r.source === 'none' ? 'no match' : r.source)}</p>`;
    placeCard(card, anchor);
    $('[data-x]', card).onclick = closeWordCard;
    $('[data-say]', card).onclick = () => LS.Smart.speech.speak(r.lemma || word, { lang, rate: set().rate, voiceURI: set().voice });
    $('[data-trs]', card).onclick = async (ev) => {
      const out = $('.wc-trs', card);
      out.textContent = 'Translating…';
      const t = await LS.Smart.translate(sentence, lang, set().explain);
      out.innerHTML = t ? `${esc(t.text)} <small>(${esc(t.source)})</small>` : 'Sentence translation needs a browser with a built-in translator (e.g. recent Chrome) or a connected AI service.';
      ev.target.remove();
    };
    $('[data-save]', card).onclick = (ev) => {
      if (S.hasWord(r.lemma || word)) { S.removeWord(r.lemma || word); LS.toast('Removed from your vocabulary'); }
      else {
        S.addWord({ word, lemma: r.lemma || word, pos: r.pos || '', translation: r.translation || '', explanation: r.explanation || '', example: sentence, bookId, bookTitle, level: r.level || level, lang });
        LS.toast(`Saved <strong>${esc(r.lemma || word)}</strong> to your vocabulary`);
      }
      const now = S.hasWord(r.lemma || word);
      ev.currentTarget.classList.toggle('saved', now);
      ev.currentTarget.innerHTML = `${icon(now ? 'check' : 'star')} ${now ? 'Saved' : 'Save word'}`;
      if ($('#text')) keepPlace(renderText);
      updateVocabCount();
    };
  }
  function placeCard(card, anchor) {
    if (window.innerWidth < 720) { card.style.left = card.style.top = ''; card.classList.add('sheet'); return; }
    card.classList.remove('sheet');
    const r = anchor.getBoundingClientRect();
    const w = card.offsetWidth || 360, h = card.offsetHeight || 260;
    let left = Math.min(window.innerWidth - w - 16, Math.max(16, r.left + r.width / 2 - w / 2));
    let top = r.bottom + 10;
    if (top + h > window.innerHeight - 16) top = Math.max(16, r.top - h - 10);
    card.style.left = left + 'px';
    card.style.top = top + 'px';
  }
  function closeWordCard() { $('#wordcard').classList.remove('open'); $$('.w.active').forEach((x) => x.classList.remove('active')); }
  document.addEventListener('click', (e) => { if (!e.target.closest('#wordcard') && !e.target.closest('.w')) closeWordCard(); });
  window.addEventListener('scroll', () => { if (window.innerWidth >= 720) closeWordCard(); }, { passive: true });

  /* ───────────── quiz ───────────── */
  async function renderQuiz() {
    const box = $('#quiz');
    if (!box) return;
    const isStory = R.book.kind === 'story';
    const level = isStory ? R.level : set().level;
    const band = LS.band(level);
    let qs, live = true;
    if (isStory) qs = R.book.chapters[R.ch].questions[band];
    else {
      box.innerHTML = `<header><h2>Check your understanding</h2>${badge('demo', 'Gap-fill questions generated from your text by simple rules')}</header>
        <p class="muted">Questions for your own books are generated automatically. Without an AI service this is a simple gap-fill from the text.</p>
        <button class="btn ghost" id="genq">Generate questions</button>`;
      $('#genq').onclick = async () => {
        const r = await LS.Smart.questions(paras().join('\n'), level, { lang: R.book.lang });
        drawQuiz(r.questions, r.live, level);
      };
      return;
    }
    drawQuiz(qs, live, level);
  }

  const hintLang = (q) => (q[set().explain] ? set().explain : q.en ? 'en' : 'vi');
  /* Quiz text in Chinese follows the pinyin setting, without tappable words. */
  const quizText = (t) => (T.lang === 'zh' && T.script !== 'hanzi' && window.pinyinPro
    ? T.tokenize(t, null).replace(/<span class="w" data-w="[^"]*">/g, '<span>') : esc(T.plain(t)));
  function drawQuiz(qs, live, level) {
    const box = $('#quiz');
    const band = LS.band(level);
    const bandName = { A: 'Basic', B: 'Intermediate', C: 'Advanced' }[band];
    if (!qs || !qs.length) { box.innerHTML = '<p class="muted">Not enough text to build questions.</p>'; return; }
    box.innerHTML = `
      <header><h2>Check your understanding</h2>${live ? '' : badge('demo')}<span class="tag">${bandName} questions · ${level}</span></header>
      ${qs.map((q, i) => `
        <div class="q" data-q="${i}">
          <p class="q-text">${i + 1}. <span translate="no" lang="${T.lang}">${quizText(q.q)}</span></p>
          <p class="q-hint" data-hint="${i}" data-from="${hintLang(q)}">${esc(q[hintLang(q)] || '')}</p>
          <div class="opts" translate="no" lang="${T.lang}">${q.options.map((o, j) => `<button data-o="${j}">${quizText(o)}</button>`).join('')}</div>
          <p class="q-fb"></p>
        </div>`).join('')}
      <div class="q-result"></div>`;
    $$('[data-hint]', box).forEach(async (el) => {
      if (el.dataset.from === set().explain || !el.textContent) return;
      const t = await LS.Smart.translate(el.textContent, el.dataset.from, set().explain);
      if (t) el.textContent = t.text;
    });
    const answers = {};
    $$('.q', box).forEach((qel) => {
      const i = +qel.dataset.q;
      $$('[data-o]', qel).forEach((b) => (b.onclick = () => {
        if (i in answers) return;
        const j = +b.dataset.o, ok = j === qs[i].answer;
        answers[i] = ok;
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) $(`[data-o="${qs[i].answer}"]`, qel).classList.add('right');
        $('.q-fb', qel).textContent = ok ? praise('right') : 'Not quite — the right answer is highlighted.';
        if (Object.keys(answers).length === qs.length) {
          const score = Object.values(answers).filter(Boolean).length;
          const p = S.progress(R.id);
          p.quiz[R.ch] = { score, total: qs.length, level };
          p.done[R.ch] = true;
          S.touch(R.id, {});
          $('.q-result', box).innerHTML = `<div class="celebrate"><img src="assets/img/cats-roses.jpg" alt=""><div>
            <h3 translate="no">${praise(score === qs.length ? 'all' : score ? 'some' : 'none')}</h3>
            <p>${score} of ${qs.length} correct at ${level}. Chapter marked as read.</p>
            ${R.book.kind === 'story' && level !== 'C2' && score === qs.length ? `<button class="btn ghost sm" id="up">Try this chapter at ${LS.LEVELS[LS.levelIndex(level) + 1]}</button>` : ''}
          </div></div>`;
          const up = $('#up');
          if (up) up.onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); switchLevel(LS.LEVELS[LS.levelIndex(level) + 1]); };
        }
      }));
    });
  }

  /* ───────────── audio (read aloud) ───────────── */
  const Audio = {
    playing: false, idx: 0, token: 0,
    sentences: () => $$('#text .s'),
    /* Built-in Chinese stories have recorded voices (js/data/audio-zh.js); everything else uses the device's own. */
    track(part, count) {
      const b = R.book;
      if (!b || b.kind !== 'story' || !b.base || R.ch !== 0 || set().recorded === false || this.failed) return null;
      const t = (((LS.AUDIO || {})[b.lang] || {})[b.base] || {})[part];
      return t && t.length === count + 1 ? { src: `assets/audio/${b.lang}/${b.base}-${part}.m4a?v=${LS.AUDIO.v || 1}`, t } : null;
    },
    rec() { return this.track(R.level, this.sentences().length); },
    /* Play the recording from one time to another; tick runs while it plays, done at the end. */
    playFile(tk, from, to, { rate = 1, tick, done }) {
      const el = this.el || (this.el = document.createElement('audio'));
      clearInterval(this.timer);
      const run = (this.run = {}); // a newer call takes over
      const go = () => { if (this.run === run) { el.currentTime = from; el.playbackRate = rate; } };
      if (el.dataset.src !== tk.src) { el.dataset.src = tk.src; el.src = tk.src; }
      el.preservesPitch = true;
      if (el.readyState >= 1) go(); else el.addEventListener('loadedmetadata', go, { once: true });
      const fail = () => {
        if (this.run !== run) return;
        this.halt(); this.failed = true; // no connection or no file: carry on with the device's voice
        if (this.playing) { this.dock(); this.say(this.idx); }
      };
      el.onerror = fail;
      const p = el.play();
      if (p) p.catch((e) => { if (e.name !== 'AbortError') fail(); });
      this.timer = setInterval(() => {
        if (this.run !== run || el.readyState < 2 || el.seeking) return;
        if (el.ended || el.currentTime >= to) { this.halt(); if (done) done(); } else if (tick) tick(el.currentTime);
      }, 60);
    },
    halt() { clearInterval(this.timer); this.run = null; if (this.el) this.el.pause(); },
    phrase(n, count) {
      const tk = this.track('ph', count);
      if (!tk) return false;
      LS.Smart.speech.cancel();
      this.playFile(tk, tk.t[n], tk.t[n + 1] - (n === count - 1 ? 0 : 0.35), { rate: set().recRate || 1 });
      return true;
    },
    dock() {
      const d = $('#audio-dock');
      const tk = this.rec(), hasRec = !!tk || !!(set().recorded === false && !this.failed && R.book && R.book.base && ((LS.AUDIO || {})[R.book.lang] || {})[R.book.base]);
      if (!tk && !LS.Smart.speech.supported) { LS.toast('Read-aloud isn’t supported in this browser.'); return null; }
      const lang = (R.book && R.book.lang) || set().learn;
      const voices = LS.Smart.speech.voicesFor(lang);
      const rate = tk ? set().recRate || 1 : +set().rate;
      const picked = tk ? 'recorded' : set().voice;
      const mmss = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
      const len = tk ? tk.t[tk.t.length - 1] : 0;
      d.innerHTML = `
        ${tk ? `<div class="a-seek"><span class="a-now">0:00</span><input type="range" data-a="seek" min="0" max="${len}" step="0.1" value="0" aria-label="Position in the story"><span>${mmss(len)}</span></div>` : ''}
        <button class="iconbtn" data-a="prev" title="Previous sentence">${icon('prev')}</button>
        <button class="iconbtn big" data-a="play" title="Play / pause">${icon(this.playing ? 'pause' : 'play')}</button>
        <button class="iconbtn" data-a="next" title="Next sentence">${icon('next')}</button>
        <div class="a-info"><strong>Read aloud</strong> ${badge('live', tk ? 'Recorded voices, one for each character' : 'Your device’s own text-to-speech voices')}<span class="a-pos"></span></div>
        <label class="a-rate">Speed <select data-a="rate">${[0.6, 0.75, 0.9, 1, 1.15, 1.3].map((r) => `<option value="${r}" ${rate === r ? 'selected' : ''}>${r}×</option>`).join('')}</select></label>
        ${voices.length + (hasRec ? 1 : 0) > 1 ? `<select data-a="voice" class="a-voice" aria-label="Voice">${hasRec ? `<option value="recorded" ${tk ? 'selected' : ''}>Story voices</option>` : ''}${voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === picked ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>` : ''}
        <button class="iconbtn" data-a="close" title="Close">${icon('x')}</button>`;
      if (!tk && !voices.length) LS.toast(`No ${langName(lang)} voice is installed on this device — using the default voice.`, 4000);
      d.classList.add('open');
      const seek = $('[data-a="seek"]', d);
      this.showTime = !seek ? null : (x) => {
        seek.value = x;
        seek.style.setProperty('--p', `${(x / len) * 100}%`);
        seek.setAttribute('aria-valuetext', mmss(x));
        $('.a-now', d).textContent = mmss(x);
      };
      this.dragging = false;
      if (seek) {
        // Drag back and forth at any time, playing or paused: the highlight follows, the voice continues on release.
        seek.oninput = () => {
          this.dragging = true;
          const x = +seek.value;
          this.showTime(x);
          const k = this.sentenceAt(tk, x);
          if (k !== this.idx) { this.idx = k; this.mark(true); }
        };
        seek.onchange = () => {
          this.dragging = false;
          const x = Math.min(+seek.value, len - 0.3);
          this.at = x; this.idx = this.sentenceAt(tk, x); this.mark(true);
          if (this.playing) this.say(this.idx, x);
        };
      }
      $('[data-a="play"]', d).onclick = () => (this.playing ? this.pause() : this.play());
      $('[data-a="prev"]', d).onclick = () => this.jump(-1);
      $('[data-a="next"]', d).onclick = () => this.jump(1);
      $('[data-a="close"]', d).onclick = () => this.stop(true);
      $('[data-a="rate"]', d).onchange = (e) => { S.setting(this.rec() ? 'recRate' : 'rate', +e.target.value); if (this.playing) this.say(this.idx, this.now()); };
      const vs = $('[data-a="voice"]', d);
      if (vs) vs.onchange = (e) => {
        const r = e.target.value === 'recorded';
        S.setting('recorded', r);
        if (!r) S.setting('voice', e.target.value);
        this.dock(); // the two kinds of voice keep their own speed
        if (this.playing) this.say(this.idx); else this.mark();
      };
      return d;
    },
    toggle() {
      if (!$('#audio-dock').classList.contains('open')) { if (!this.dock()) return; this.idx = this.firstVisible(); this.at = null; this.play(); }
      else this.playing ? this.pause() : this.play();
    },
    firstVisible() {
      const top = TOP();
      const i = this.sentences().findIndex((s) => s.getBoundingClientRect().bottom > top);
      return Math.max(0, i);
    },
    sentenceAt(tk, x) { let k = 0; while (k + 2 < tk.t.length && x >= tk.t[k + 1] - 0.03) k++; return k; },
    /* Where the recording is right now, or null with a device voice. */
    now() { return this.run && this.rec() && this.el ? this.el.currentTime : null; },
    play() { this.playing = true; this.say(this.idx, this.at); this.ui(); },
    pause() { if (this.playing) this.at = this.now(); this.playing = false; this.token++; this.halt(); LS.Smart.speech.cancel(); this.ui(); },
    stop(close) {
      this.playing = false; this.token++; this.halt(); LS.Smart.speech.cancel(); this.at = null;
      $$('.s.speaking').forEach((s) => s.classList.remove('speaking'));
      if (close !== false) $('#audio-dock').classList.remove('open');
      this.ui();
    },
    jump(d) { this.idx = Math.max(0, Math.min(this.sentences().length - 1, this.idx + d)); this.at = null; if (this.playing) this.say(this.idx); else this.mark(); },
    mark(keepTime) {
      const ss = this.sentences();
      ss.forEach((s, i) => s.classList.toggle('speaking', i === this.idx));
      const el = ss[this.idx];
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.top < TOP() || r.bottom > window.innerHeight - $('#audio-dock').offsetHeight - 30) window.scrollTo({ top: window.scrollY + r.top - window.innerHeight / 3, behavior: 'smooth' });
      }
      const tk = !keepTime && this.showTime && this.rec();
      if (tk) this.showTime(this.at ?? tk.t[this.idx]);
      const pos = $('.a-pos');
      if (pos) pos.textContent = `Sentence ${this.idx + 1} of ${ss.length}`;
    },
    /* Read from sentence i; with a recording, optionally from an exact time inside it. */
    say(i, at = null) {
      const ss = this.sentences();
      if (i >= ss.length) { this.stop(false); this.idx = 0; if (this.showTime) this.showTime(0); LS.toast('Finished reading this chapter aloud.'); return; }
      const tok = ++this.token;
      LS.Smart.speech.cancel();
      this.idx = i; this.at = at; this.mark(); this.at = null; this.halt();
      const tk = this.rec();
      if (tk) { // one continuous recording: the highlight follows the voice
        this.playFile(tk, at ?? tk.t[i], tk.t[ss.length] - 0.05, {
          rate: set().recRate || 1,
          tick: (now) => {
            if (this.dragging) return;
            if (this.showTime) this.showTime(now);
            const k = this.sentenceAt(tk, now);
            if (k !== this.idx) { this.idx = k; this.mark(true); }
          },
          done: () => { if (tok === this.token && this.playing) this.say(ss.length); },
        });
        return;
      }
      let started = false;
      const t0 = Date.now();
      LS.Smart.speech.speak(ss[i].dataset.t || ss[i].textContent, {
        lang: (R.book && R.book.lang) || set().learn, rate: set().rate, voiceURI: set().voice,
        onstart: () => { started = true; },
        onend: () => {
          if (tok !== this.token || !this.playing) return;
          if (!started && Date.now() - t0 < 300) { // the browser accepted the text but produced no speech
            this.stop(false);
            LS.toast('Your browser didn’t play any audio. Check the volume, or try Chrome, Safari or Edge.', 4500);
            return;
          }
          this.say(i + 1);
        },
      });
    },
    ui() {
      const b = $('#audio-dock [data-a="play"]');
      if (b) b.innerHTML = icon(this.playing ? 'pause' : 'play');
      const l = $('#listen');
      if (l) { l.classList.toggle('on', this.playing); l.innerHTML = icon(this.playing ? 'pause' : 'play') + `<span>${this.playing ? 'Pause' : 'Listen'}</span>`; }
    },
  };

  /* ═══════════════ COMPARE ═══════════════ */
  function renderCompare(id, ch) {
    const book = getBook(id);
    ch = +ch;
    if (!book || book.kind !== 'story' || !book.chapters[ch]) return notFound();
    const p = S.progress(id);
    let left = p.level || set().level;
    let right = LS.LEVELS[Math.min(5, LS.levelIndex(left) + 1)];
    if (right === left) left = 'C1';
    R.book = book; R.id = id; R.ch = ch; R.level = left;
    T.lang = book.lang;

    const draw = () => {
      const chap = book.chapters[ch];
      const A = chap.text[left], B = chap.text[right];
      $('#cmp').dataset.script = book.lang === 'zh' ? T.script : '';
      const labelled = (parts, said, cls) => { // names go in front of each spoken line
        if (T.isCJK(book.lang)) { // whole lines at once: pinyin needs its neighbours for spacing, capitals and readings
          const ops = parts.filter((x) => /[\p{L}\p{N}]/u.test(x.t));
          let k = 0;
          const mark = (w) => {
            const at = ops.findIndex((x, j) => j >= k && x.t === w);
            if (at < 0) return '';
            k = at + 1;
            return ops[at].op === 'same' ? '' : cls;
          };
          return parts.map((x) => x.t).join('').split('\n').map((l, li) => whoTag(said[li], book.lang) + T.tokenize(l, mark)).join('\n');
        }
        let li = 0, start = true;
        return parts.map((x) => {
          const chunks = x.t.split('\n');
          return chunks.map((t, k) => {
            if (k) { li++; start = true; }
            const tag = start && t.trim() ? whoTag(said[li], book.lang) : '';
            if (t.trim()) start = false;
            return (k ? '\n' : '') + tag + (t ? tok([{ ...x, t }], cls) : '');
          }).join('');
        }).join('');
      };
      const wa = speakers(book, left), wb = speakers(book, right);
      const sa = T.stats(A), sb = T.stats(B);
      const tok = (parts, cls) => parts.map((x) => (/^\s+$/.test(x.t) ? x.t : x.op === 'same' ? T.tokenize(x.t) : `<mark class="${cls}">${T.tokenize(x.t)}</mark>`)).join('');
      $('#cmp').innerHTML = `
        <div class="cmp-head">
          <div><select data-side="l" aria-label="Left level">${LS.LEVELS.map((l) => `<option ${l === left ? 'selected' : ''}>${l}</option>`).join('')}</select>
            <span class="stat">${sa.words} words · ${sa.avg} words/sentence · ${sa.unique} unique</span></div>
          <div><select data-side="r" aria-label="Right level">${LS.LEVELS.map((l) => `<option ${l === right ? 'selected' : ''}>${l}</option>`).join('')}</select>
            <span class="stat">${sb.words} words · ${sb.avg} words/sentence · ${sb.unique} unique</span></div>
        </div>
        ${A.map((pa, i) => { const d = T.diff(pa, B[i]); return `<div class="cmp-row"><p class="cmp-col" data-l="${left}">${labelled(d.left, (wa && wa[i]) || [], 'del')}</p><p class="cmp-col" data-l="${right}">${labelled(d.right, (wb && wb[i]) || [], 'add')}</p></div>`; }).join('')}`;
      $$('[data-side]', view).forEach((s) => (s.onchange = (e) => { if (e.target.dataset.side === 'l') left = e.target.value; else right = e.target.value; draw(); }));
    };
    view.innerHTML = `
      <section class="compare">
        <a class="back" href="#/read/${id}/${ch}">${icon('back')} Back to reading</a>
        <header><p class="eyebrow"><span translate="no">${esc(book.title)}${book.chapters.length > 1 ? ` · ${chLabel(book.lang, ch + 1)}` : ''}</span></p><h1>Compare levels</h1>
          <p class="lede">Same story, same paragraphs. <mark class="del">Struck words</mark> appear only on the left, <mark class="add">highlighted words</mark> are new on the right. Tap any word to look it up.</p>
          <div class="row"><select id="cmpch" translate="no" ${book.chapters.length > 1 ? '' : 'hidden'}>${book.chapters.map((c, i) => `<option value="${i}" ${i === ch ? 'selected' : ''}>${i + 1}. ${esc(c.title)}</option>`).join('')}</select>${book.lang === 'zh' ? scriptPick() : ''}</div>
        </header>
        <div id="cmp" class="${book.lang === 'zh' ? 'zh' : ''}" lang="${book.lang}" translate="no"></div>
      </section>`;
    $('#cmpch').onchange = (e) => (location.hash = `#/compare/${id}/${e.target.value}`);
    $('#cmp').addEventListener('click', onWordClick);
    draw();
    withPinyin(book.lang, draw);
    bindScriptPick(view, draw);
  }

  /* ═══════════════ VOCABULARY ═══════════════ */
  function renderVocab() {
    const v = st().vocab;
    view.innerHTML = `
      <section class="tool">
        <header class="tool-head"><img src="assets/img/fox-net.jpg" alt="">
          <div><p class="eyebrow">Your word collection</p><h1>Vocabulary</h1>
          <p class="lede">${v.length ? `${v.length} ${v.length === 1 ? 'word' : 'words'} caught so far, each with the sentence you found it in.` : 'Tap a word while reading and press “Save word”. It will land here with its sentence.'}</p>
          <div class="row">${v.length ? `<button class="btn" id="review">${icon('cards')} Review flashcards</button><button class="btn ghost" id="csv">${icon('download')} Export CSV</button>` : `<a class="btn" href="#/">Open the library</a>`}</div>
          <p class="tiny">${badge('live')} Saved on this device only (browser storage).</p></div>
        </header>
        ${v.length ? '' : `<div class="empty"><img src="assets/img/winter-cat.jpg" alt=""><div><h3>No words yet</h3><p>Open a story, tap a word you don’t know, and press “Save word”.</p></div></div>`}
        <div class="vocab-list">${v.map((w) => `
          <article class="vcard ${w.box >= 3 ? 'known' : ''}">
            <div class="v-top"><div>${(w.lang || 'de') === 'de' && ART[w.pos] ? `<span class="wc-art ${w.pos.slice(2)}">${ART[w.pos]}</span>` : ''}<strong translate="no" lang="${w.lang || 'de'}">${esc(w.lemma)}</strong>${w.lang === 'zh' ? `<span class="wc-py" data-py="${esc(w.lemma)}"></span>` : ''}</div>
              <div class="v-acts"><button class="iconbtn sm" data-say="${esc(w.lemma)}" data-lang="${w.lang || 'de'}" title="Hear it">${icon('sound')}</button><button class="iconbtn sm" data-del="${esc(w.lemma)}" title="Remove">${icon('trash')}</button></div></div>
            <p class="v-tr">${esc(w.translation)}</p>
            ${w.example ? `<p class="v-ex" translate="no" lang="${w.lang || 'de'}">“${esc(w.example)}”</p>` : ''}
            <p class="tiny">${esc(w.bookTitle || '')}${w.level ? ' · ' + w.level : ''} · ${'●'.repeat(Math.min(3, w.box || 0))}${'○'.repeat(3 - Math.min(3, w.box || 0))}</p>
          </article>`).join('')}</div>
      </section>`;
    $$('[data-del]', view).forEach((b) => (b.onclick = () => { S.removeWord(b.dataset.del); renderVocab(); updateVocabCount(); }));
    if (v.some((w) => w.lang === 'zh')) LS.ensurePinyin().then((ok) => ok && $$('[data-py]', view).forEach((el) => (el.textContent = T.pinyin(el.dataset.py))));
    $$('[data-say]', view).forEach((b) => (b.onclick = () => LS.Smart.speech.speak(b.dataset.say, { lang: b.dataset.lang, rate: set().rate, voiceURI: set().voice })));
    const csv = $('#csv');
    if (csv) csv.onclick = () => {
      const rows = [['word', 'translation', 'example', 'book', 'level']].concat(v.map((w) => [w.lemma, w.translation, w.example, w.bookTitle, w.level]));
      const blob = new Blob(['\uFEFF' + rows.map((r) => r.map((c) => `"${String(c || '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'lesestube-vocabulary.csv' });
      a.click();
    };
    const rv = $('#review');
    if (rv) rv.onclick = review;
  }

  function review() {
    const deck = [...st().vocab].sort((a, b) => (a.box || 0) - (b.box || 0)).slice(0, 15);
    let i = 0;
    const m = modal(`<div class="flash-wrap"></div>`, { onClose: () => renderVocab() });
    const draw = () => {
      const wrap = $('.flash-wrap', m.el);
      if (i >= deck.length) { wrap.innerHTML = `<div class="flash-done"><img src="assets/img/heart-cake.jpg" alt=""><h2>Review done</h2><p>${deck.length} words reviewed.</p><button class="btn" data-close>Close</button></div>`; $('[data-close]', wrap).onclick = m.close; return; }
      const w = deck[i];
      const cloze = w.example ? esc(w.example).replace(new RegExp(esc(w.word), 'i'), '<b>_____</b>') : '';
      wrap.innerHTML = `
        <p class="tiny">Card ${i + 1} of ${deck.length}</p>
        <div class="flashcard" tabindex="0"><div class="fc-front"><h2>${esc(w.lemma)}</h2>${cloze ? `<p>${cloze}</p>` : ''}<span class="tiny">Tap to reveal</span></div>
        <div class="fc-back"><h2>${esc(w.translation)}</h2>${w.explanation ? `<p>${esc(w.explanation)}</p>` : ''}${w.example ? `<p class="v-ex">“${esc(w.example)}”</p>` : ''}</div></div>
        <div class="row center"><button class="btn ghost" data-r="0">Again</button><button class="btn" data-r="1">I knew it</button></div>`;
      const fc = $('.flashcard', wrap);
      fc.onclick = () => fc.classList.toggle('flipped');
      $$('[data-r]', wrap).forEach((b) => (b.onclick = () => {
        const real = st().vocab.find((x) => x.id === w.id);
        if (real) real.box = b.dataset.r === '1' ? (real.box || 0) + 1 : 0;
        S.save(); i++; draw();
      }));
    };
    draw();
  }

  /* ═══════════════ SCANNER ═══════════════ */
  function renderScan() {
    const lang = set().learn;
    const pages = []; // text of each page scanned so far
    view.innerHTML = `
      <section class="tool scan-review" hidden>
        <a class="back" href="#/add">${icon('back')} Add a book</a>
        <h1>Check the text</h1>
        <p class="muted">Fix any letters the camera misread. Leave an empty line between paragraphs.</p>
        <textarea id="ocrtext" rows="14" lang="${lang}" spellcheck="true"></textarea>
        <label class="field">Book title<input id="newtitle" placeholder="My scanned book"></label>
        ${st().userBooks.length ? `<label class="field">Add to<select id="target"><option value="new">A new book</option>${st().userBooks.map((b) => `<option value="${b.id}">${esc(b.title)}</option>`).join('')}</select></label>` : ''}
        <div class="row"><button class="btn big" id="mkch">Save and read ${icon('arrow')}</button><button class="btn big ghost" id="more">${icon('camera')} Scan another page</button></div>
      </section>`;

    /* full-screen camera, laid over everything */
    const cam = document.createElement('div');
    cam.className = 'fullcam';
    cam.setAttribute('role', 'dialog');
    cam.setAttribute('aria-label', 'Camera');
    cam.innerHTML = `
      <video playsinline autoplay muted></video>
      <div class="fc-stage" hidden><canvas class="fc-shot"></canvas>
        <div class="fc-crop"><b data-h="tl"></b><b data-h="tr"></b><b data-h="bl"></b><b data-h="br"></b></div></div>
      <div class="fc-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="fc-top">
        <button type="button" class="fc-round" id="fc-close" aria-label="Close camera">✕</button>
        <p class="fc-hint">Fit the page inside the frame</p>
        <span class="fc-count" hidden></span>
      </div>
      <div class="fc-nocam" hidden>
        <p>Can't open the camera here.</p>
        <label class="btn big accent">${icon('image')} Take or choose a photo<input type="file" accept="image/*" capture="environment" hidden class="fc-file"></label>
      </div>
      <div class="fc-busy" hidden><div class="fc-spin"></div><p class="fc-status">Reading the text…</p><div class="progress"><span></span></div></div>
      <div class="fc-bar fc-live">
        <label class="fc-round fc-gallery" aria-label="Choose a photo instead">${icon('image')}<input type="file" accept="image/*" hidden class="fc-file"></label>
        <button type="button" class="fc-shutter" id="fc-shoot" aria-label="Take photo"><span></span></button>
        <span class="fc-round fc-spacer" aria-hidden="true"></span>
      </div>
      <div class="fc-bar fc-confirm" hidden>
        <button type="button" class="btn big ghost fc-light" id="fc-retake">Retake</button>
        <button type="button" class="btn big accent" id="fc-use">Use photo ${icon('arrow')}</button>
      </div>`;
    document.body.appendChild(cam);
    document.body.classList.add('cam-open');

    const video = $('video', cam), shot = $('.fc-shot', cam), stage = $('.fc-stage', cam), box = $('.fc-crop', cam), hint = $('.fc-hint', cam);
    let crop = { l: 0.06, t: 0.06, r: 0.94, b: 0.94 }; // part of the photo to read, as fractions
    let stream = null, photo = null;
    const show = (sel, on) => $$(sel, cam).forEach((el) => (el.hidden = !on));
    const stopCam = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; };
    const closeCam = () => { stopCam(); cam.hidden = true; document.body.classList.remove('cam-open'); };
    onCleanup(() => { stopCam(); cam.remove(); document.body.classList.remove('cam-open'); });

    async function openCam() {
      cam.hidden = false; document.body.classList.add('cam-open');
      photo = null; stage.hidden = true; video.hidden = false; hint.textContent = 'Fit the page inside the frame';
      show('.fc-busy, .fc-confirm', false); show('.fc-live, .fc-guide', true);
      const count = $('.fc-count', cam);
      count.hidden = !pages.length; count.textContent = `Page ${pages.length + 1}`;
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
        video.srcObject = stream;
        show('.fc-nocam', false);
      } catch {
        show('.fc-nocam', true); show('.fc-live, .fc-guide', false); video.hidden = true;
      }
    }
    function preview(canvas) {
      photo = canvas;
      shot.width = canvas.width; shot.height = canvas.height;
      shot.getContext('2d').drawImage(canvas, 0, 0);
      stopCam(); video.hidden = true; stage.hidden = false;
      show('.fc-live, .fc-guide, .fc-nocam', false); show('.fc-confirm', true);
      hint.textContent = 'Drag the corners around the text';
      crop = { l: 0.06, t: 0.06, r: 0.94, b: 0.94 };
      layoutStage();
    }
    // Fit the photo between the top and bottom bars, then draw the crop box over it.
    function layoutStage() {
      if (stage.hidden || !photo) return;
      const W = cam.clientWidth - 32, H = cam.clientHeight - 84 - 150;
      const k = Math.min(W / photo.width, H / photo.height);
      const w = photo.width * k, h = photo.height * k;
      Object.assign(stage.style, { width: w + 'px', height: h + 'px', left: (cam.clientWidth - w) / 2 + 'px', top: 84 + (H - h) / 2 + 'px' });
      drawBox();
    }
    function drawBox() {
      Object.assign(box.style, { left: crop.l * 100 + '%', top: crop.t * 100 + '%', width: (crop.r - crop.l) * 100 + '%', height: (crop.b - crop.t) * 100 + '%' });
    }
    const onResize = () => layoutStage();
    window.addEventListener('resize', onResize);
    onCleanup(() => window.removeEventListener('resize', onResize));
    // Drag a corner to resize, or drag inside the box to move it.
    box.onpointerdown = (e) => {
      e.preventDefault();
      const h = e.target.dataset.h || 'move';
      const r = stage.getBoundingClientRect(), start = { ...crop }, x0 = e.clientX, y0 = e.clientY, MIN = 0.08;
      box.setPointerCapture(e.pointerId);
      box.onpointermove = (m) => {
        const dx = (m.clientX - x0) / r.width, dy = (m.clientY - y0) / r.height, c = { ...start };
        if (h === 'move') {
          const w = start.r - start.l, ht = start.b - start.t;
          c.l = Math.min(Math.max(0, start.l + dx), 1 - w); c.r = c.l + w;
          c.t = Math.min(Math.max(0, start.t + dy), 1 - ht); c.b = c.t + ht;
        } else {
          if (h.includes('l')) c.l = Math.min(Math.max(0, start.l + dx), start.r - MIN);
          if (h.includes('r')) c.r = Math.max(Math.min(1, start.r + dx), start.l + MIN);
          if (h.includes('t')) c.t = Math.min(Math.max(0, start.t + dy), start.b - MIN);
          if (h.includes('b')) c.b = Math.max(Math.min(1, start.b + dy), start.t + MIN);
        }
        crop = c; drawBox();
      };
      box.onpointerup = box.onpointercancel = () => { box.onpointermove = null; };
    };
    function cropped() {
      const x = Math.round(crop.l * photo.width), y = Math.round(crop.t * photo.height);
      const w = Math.round((crop.r - crop.l) * photo.width), h = Math.round((crop.b - crop.t) * photo.height);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(photo, x, y, w, h, 0, 0, w, h);
      return c;
    }

    $('#fc-close', cam).onclick = () => { if (pages.length) closeCam(); else { closeCam(); location.hash = '#/add'; } };
    $('#fc-shoot', cam).onclick = () => {
      if (!video.videoWidth) return;
      const c = document.createElement('canvas');
      c.width = video.videoWidth; c.height = video.videoHeight;
      c.getContext('2d').drawImage(video, 0, 0);
      cam.classList.remove('flash'); void cam.offsetWidth; cam.classList.add('flash');
      preview(c);
    };
    $$('.fc-file', cam).forEach((inp) => (inp.onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if (f) preview(await LS.importers.prepareImage(f));
    }));
    $('#fc-retake', cam).onclick = openCam;
    $('#fc-use', cam).onclick = async () => {
      show('.fc-confirm', false); show('.fc-busy', true);
      const bar = $('.fc-busy .progress span', cam), status = $('.fc-status', cam);
      bar.style.width = '0%'; status.textContent = 'Reading the text…';
      try {
        const r = await LS.Smart.ocr(cropped(), lang, ({ progress }) => { bar.style.width = Math.round(progress * 100) + '%'; });
        const text = T.paragraphs(r.text).join('\n\n');
        if (!text.trim()) throw new Error('No text found');
        pages.push(text);
        $('#ocrtext').value = pages.join('\n\n');
        $('.scan-review', view).hidden = false;
        closeCam();
        window.scrollTo(0, 0);
      } catch (e) {
        show('.fc-busy', false); show('.fc-confirm', true);
        LS.toast('Couldn’t find text in that photo. Try again with more light and the page flat.', 4500);
      }
    };
    $('#more').onclick = () => { pages.length = 0; pages.push($('#ocrtext').value.trim()); openCam(); };
    const tgt = $('#target');
    if (tgt) tgt.onchange = () => ($('#newtitle').closest('label').hidden = tgt.value !== 'new');

    $('#mkch').onclick = () => {
      const text = $('#ocrtext').value.trim();
      if (!text) return LS.toast('There is no text to save yet.');
      const target = tgt ? tgt.value : 'new';
      let book;
      if (target === 'new') {
        const title = $('#newtitle').value.trim() || 'My scanned book';
        book = { id: 'u' + Date.now().toString(36), title, author: '', lang, source: 'scanner', chapters: [{ title: 'Page 1', paras: T.paragraphs(text) }] };
      } else {
        book = S.loadBook(target);
        book.chapters.push({ title: `Page ${book.chapters.length + 1}`, paras: T.paragraphs(text) });
      }
      try { S.saveBook(book); } catch { return LS.toast('Device storage is full — remove a book first.'); }
      location.hash = `#/read/${book.id}/${book.chapters.length - 1}`;
    };

    openCam();
  }

  /* ═══════════════ UPLOAD ═══════════════ */
  function renderUpload() {
    const lang = set().learn;
    view.innerHTML = `
      <section class="tool">
        <a class="back" href="#/add">${icon('back')} Add a book</a>
        <header class="tool-head"><img src="assets/img/squirrel-reading.jpg" alt="">
          <div><p class="eyebrow">Your own books, your own shelf</p><h1>Upload a book ${badge('live', 'Text extraction runs in your browser with free open-source libraries')}</h1>
          <p class="lede">PDF, EPUB, TXT, JPG or PNG. The text is extracted on your device, split into chapters, and saved to “My books”. Nothing is uploaded anywhere.</p></div>
        </header>
        <label class="drop" id="drop">
          <input type="file" id="file" accept=".pdf,.epub,.txt,.jpg,.jpeg,.png,.webp,application/pdf,application/epub+zip,text/plain,image/*" multiple hidden>
          <span class="drop-ic">${icon('upload')}</span>
          <strong>Drop a file here or choose one</strong>
          <span class="muted">PDF · EPUB · TXT · JPG · PNG (several images = several pages)</span>
        </label>
        ${lang === 'de' ? '<p class="center"><button class="link" id="sample">…or try a sample: “Die Sterntaler” (Brothers Grimm, public domain)</button></p>' : ''}
        <div id="up-status"></div>
        <div id="up-result"></div>
      </section>`;
    const drop = $('#drop');
    ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
    drop.addEventListener('drop', (e) => { e.preventDefault(); handle([...e.dataTransfer.files]); });
    $('#file').onchange = (e) => handle([...e.target.files]);
    if ($('#sample')) $('#sample').onclick = async () => {
      handle([new File([LS.SAMPLE_TEXT || ''], 'Die Sterntaler.txt', { type: 'text/plain' })]);
    };

    async function handle(files) {
      if (!files.length) return;
      const status = $('#up-status');
      const setP = (s, p) => (status.innerHTML = `<div class="progress"><span style="width:${Math.round((p || 0) * 100)}%"></span></div><p class="muted">${esc(s)}</p>`);
      try {
        let result;
        const imgs = files.filter((f) => /^image\//.test(f.type));
        if (imgs.length && imgs.length === files.length) {
          const pages = [];
          for (let i = 0; i < imgs.length; i++) {
            const r = await LS.importers.read(imgs[i], { lang, onProgress: ({ status: s, progress }) => setP(`Page ${i + 1}/${imgs.length}: ${s}`, progress) });
            pages.push(r.rawText);
          }
          result = { title: imgs[0].name.replace(/\.[^.]+$/, ''), chapters: [], rawText: pages.join('\n\n'), source: 'image upload' };
        } else {
          setP('Reading ' + files[0].name + '…', 0.1);
          result = await LS.importers.read(files[0], { lang, onProgress: ({ status: s, progress }) => setP(s, progress) });
          result.source = files[0].name.split('.').pop().toUpperCase() + ' upload';
        }
        status.innerHTML = '';
        showResult(result);
      } catch (e) {
        status.innerHTML = `<p class="note error">${esc(e.message)}</p>`;
      }
    }

    function showResult(r) {
      const box = $('#up-result');
      const isImg = !!r.rawText;
      box.innerHTML = `
        <div class="up-card">
          <div class="up-cover">${coverSVG(r.title || 'Mein Buch', 'x')}</div>
          <div class="up-body">
            <label class="field">Title<input id="bt" value="${esc(r.title || '')}"></label>
            <label class="field">Author<input id="ba" value="${esc(r.author || '')}"></label>
            ${isImg
              ? `<p class="muted">Text read from your image${r.rawText.length ? '' : ' (nothing found)'} — correct it below. Chapters are split at headings such as “Kapitel 2”.</p><textarea id="raw" rows="10">${esc(T.paragraphs(r.rawText).join('\n\n'))}</textarea>`
              : `<p class="muted">${r.chapters.length} ${r.chapters.length === 1 ? 'chapter' : 'chapters'} found · ${r.chapters.reduce((n, c) => n + T.words(c.paras.join(' ')).length, 0).toLocaleString()} words</p>
                 <ol class="chapters compact">${r.chapters.slice(0, 40).map((c) => `<li><span><strong>${esc(c.title)}</strong><em>${esc(c.paras[0].slice(0, 90))}…</em></span><span class="tiny">${T.words(c.paras.join(' ')).length} words</span></li>`).join('')}</ol>`}
            <button class="btn" id="savebook">Add to My books ${icon('arrow')}</button>
          </div>
        </div>`;
      $('#savebook').onclick = () => {
        const chapters = isImg ? T.chapters($('#raw').value, lang === 'zh' ? '部分' : 'Seite') : r.chapters;
        if (!chapters.length) return LS.toast('No text to save.');
        const book = { id: 'u' + Date.now().toString(36), title: $('#bt').value.trim() || 'Mein Buch', author: $('#ba').value.trim(), lang, source: r.source, chapters };
        try { S.saveBook(book); } catch { return LS.toast('This book is too large for browser storage. Try a smaller file.', 4000); }
        location.hash = `#/read/${book.id}/0`;
      };
    }
  }

  /* ═══════════════ ABOUT / HONESTY ═══════════════ */
  function renderAbout() {
    const tr = LS.Smart.hasBrowserTranslator();
    const rows = [
      ['live', 'Six-level stories & level switching', 'Prewritten by hand for every level; switching keeps your paragraph.'],
      ['live', 'Compare levels', 'Word-level differences computed in your browser.'],
      ['live', 'Tap a word', `Offline learner dictionary (${LS.Smart.dictLookup ? 'about 2,500 words' : ''}) with grammar notes. ${tr ? 'Your browser’s built-in translator is available and fills gaps.' : 'Chrome’s built-in translator (when available) fills gaps; otherwise you get a Wiktionary link.'}`],
      ['live', 'Explanation language', tr ? 'Glosses are translated on-device into your explanation language.' : 'Non-English explanations need a browser with a built-in translator, or an AI service; otherwise English is shown.'],
      ['live', 'Read aloud', 'Chinese stories: recorded voices, one for each character. Everything else: your device’s own voices (Web Speech API).'],
      ['live', 'Vocabulary, flashcards, progress', 'Saved in this browser only (localStorage). Export as CSV.'],
      ['live', 'Book scanner & image upload', 'Text recognition with Tesseract.js, running in your browser.'],
      ['live', 'PDF, EPUB, TXT upload', 'pdf.js and JSZip, running in your browser. Scanned PDFs without a text layer are not supported.'],
      ['live', 'Comprehension questions for the stories', 'Hand-written per chapter, harder at B and C levels.'],
      ['demo', 'Rewriting your own text to a level', 'A rule-based stand-in that only splits long sentences. Connect an AI service for real rewriting.'],
      ['demo', 'Questions for your own books', 'Simple gap-fill from the text. An AI service would write real comprehension questions.'],
    ];
    view.innerHTML = `
      <section class="tool about">
        <header class="tool-head"><img src="assets/img/girls-kitten.jpg" alt="">
          <div><p class="eyebrow">Honest by design</p><h1>What’s real?</h1>
          <p class="lede">No account, no database, no paid services. Everything you do stays on this device.</p></div></header>
        <table class="real"><tbody>${rows.map(([k, a, b]) => `<tr><td>${badge(k)}</td><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
        <h2>Connecting a real AI service later</h2>
        <p>All “smart” features — word lookup, translation, rewriting, questions and text recognition — go through one file, <code>js/smart.js</code>. It contains a ready <em>OpenAI-compatible</em> provider. Point it at your own small server (which holds the API key) in Settings → AI service, and the Demo features become real without changing the rest of the app.</p>
        <h2>Adding a language</h2>
        <p>Languages live in <code>js/config.js</code>. A new learning language needs a dictionary file (<code>js/data/dict-xx.js</code>) and stories with text for each level. A new explanation language only needs an entry in the config.</p>
      </section>`;
  }

  function notFound() { view.innerHTML = `<section class="tool"><h1>Not found</h1><p><a href="#/">Back to the library</a></p></section>`; }

  /* ═══════════════ SETTINGS / ONBOARDING ═══════════════ */
  function openSettings(first = false) {
    const s = set();
    const opt = (filter, cur) => Object.entries(LS.LANGUAGES).filter(([, l]) => filter(l)).map(([c, l]) => `<option value="${c}" ${c === cur ? 'selected' : ''}>${l.name} · ${l.native}</option>`).join('');
        const m = modal(`
      ${first ? `<img class="modal-art" src="assets/img/paper-boat.jpg" alt="">` : ''}
      <div class="modal-body">
        <h2>${first ? `Learn ${langName(s.learn)} by reading stories` : 'Settings'}</h2>
        ${first ? '<p class="lede">Every story here is written at six levels. Choose yours, then tap any word you don’t know while you read.</p>' : ''}
        <div class="field-grid">
          <label class="field">I’m learning<select id="s-learn">${opt((l) => l.learnable, s.learn)}<optgroup label="Coming soon">${Object.entries(LS.LANGUAGES).filter(([, l]) => !l.learnable).map(([c, l]) => `<option disabled>${l.name}</option>`).join('')}</optgroup></select></label>
          <label class="field">Explain words in<select id="s-explain">${opt((l) => l.explain, s.explain)}</select></label>
        </div>
        <div class="field"><span>How well do you read ${langName(s.learn)}?</span>
          <div class="level-list" role="radiogroup">${LS.LEVELS.map((l) => `<button role="radio" data-sl="${l}" class="${l === s.level ? 'on' : ''}" aria-checked="${l === s.level}"><b>${l}</b><span><strong>${LS.LEVEL_INFO[l].name}</strong>${LS.LEVEL_INFO[l].blurb}</span></button>`).join('')}</div>
          <p class="tiny">Not sure? Start with A2. You can switch level while reading.</p></div>
        ${first ? '' : `
        <details class="ai"><summary>AI service (optional) ${badge('demo', 'Not connected by default')}</summary>
          <p class="tiny">Default: on-device and free. To use a real AI, point to an OpenAI-compatible endpoint — ideally your own proxy that keeps the API key on a server.</p>
          <div class="field-grid">
            <label class="field">Provider<select id="s-prov"><option value="local" ${s.ai.provider === 'local' ? 'selected' : ''}>On-device (free)</option><option value="openai" ${s.ai.provider === 'openai' ? 'selected' : ''}>OpenAI-compatible API</option></select></label>
            <label class="field">Model<input id="s-model" value="${esc(s.ai.model)}"></label>
          </div>
          <label class="field">Endpoint (base URL)<input id="s-end" placeholder="https://your-proxy.example.com/v1" value="${esc(s.ai.endpoint)}"></label>
          <label class="field">API key (only for local testing — stored in this browser)<input id="s-key" type="password" autocomplete="off" value="${esc(s.ai.key)}"></label>
        </details>
        <button class="link danger" id="s-reset">Erase all data on this device</button>`}
        <div class="row end"><button class="btn" id="s-done">${first ? 'Start reading' : 'Done'}</button></div>
      </div>`, { onClose: () => { if (first) { S.setting('onboarded', true); } } });
    let lvl = s.level;
    const explain0 = s.explain;
    $$('[data-sl]', m.el).forEach((b) => (b.onclick = () => {
      lvl = b.dataset.sl;
      $$('[data-sl]', m.el).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    }));
    const reset = $('#s-reset', m.el);
    if (reset) reset.onclick = async () => { if (await ask('Erase progress, vocabulary and your books from this device? This cannot be undone.', 'Erase everything')) { S.reset(); location.hash = '#/'; route(); updateChip(); } };
    $('#s-done', m.el).onclick = () => {
      const newLearn = $('#s-learn', m.el).value, newExplain = $('#s-explain', m.el).value;
      if (newLearn !== s.learn) setLearn(newLearn); // learning Chinese switches explanations to Vietnamese
      if (newExplain !== explain0) s.explain = newExplain; // …unless you picked another language here
      Object.assign(s, { level: lvl, onboarded: true });
      if ($('#s-prov', m.el)) Object.assign(s.ai, { provider: $('#s-prov', m.el).value, model: $('#s-model', m.el).value.trim(), endpoint: $('#s-end', m.el).value.trim(), key: $('#s-key', m.el).value.trim() });
      S.save(); m.close(); updateChip();
      if (first) location.hash = '#/'; route();
    };
  }

  function updateChip() {
    const s = set();
    $('#chip').innerHTML = `${icon('gear')}<span>${langName(s.learn)}</span><b>${s.level}</b>`;
    $('#chip').title = `Settings: learning ${langName(s.learn)}, explanations in ${langName(s.explain)}, level ${s.level}`;
  }
  function updateVocabCount() {
    const n = st().vocab.length;
    $$('.vcount').forEach((el) => { el.textContent = n; el.hidden = !n; });
  }

  /* ═══════════════ ROUTER ═══════════════ */
  const routes = [
    [/^#?\/?$/, renderLibrary],
    [/^#\/book\/([\w-]+)$/, renderBook],
    [/^#\/read\/([\w-]+)\/(\d+)$/, renderReader],
    [/^#\/compare\/([\w-]+)\/(\d+)$/, renderCompare],
    [/^#\/vocab$/, renderVocab],
    [/^#\/scan$/, renderScan],
    [/^#\/upload$/, renderUpload],
    [/^#\/add$/, renderAdd],
    [/^#\/edit\/([\w-]+)$/, renderEdit],
    [/^#\/about$/, renderAbout],
  ];
  function route() {
    cleanups.forEach((f) => f()); cleanups = [];
    Audio.stop(); closeWordCard();
    const h = location.hash || '#/';
    const sec = h.split('/')[1] || '';
    const navKey = { edit: '', book: '', read: '', compare: '', about: '', scan: 'add', upload: 'add' }[sec] ?? sec;
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === navKey));
    document.body.dataset.view = sec || 'library';
    T.lang = set().learn;
    document.documentElement.lang = set().explain === 'vi' ? 'vi' : 'en';
    for (const [re, fn] of routes) {
      const m = h.match(re);
      if (m) { if (!['read'].includes(sec)) window.scrollTo(0, 0); fn(...m.slice(1)); return; }
    }
    notFound();
  }

  window.addEventListener('hashchange', route);
  $('#chip').onclick = () => openSettings(false);
  updateChip();
  updateVocabCount();
  // Opening the site (a link, a bookmark, a new tab) always starts on the home page;
  // only a reload keeps the page you were on.
  const nav = performance.getEntriesByType('navigation')[0];
  if (location.hash && location.hash !== '#/' && !(nav && nav.type === 'reload')) history.replaceState(null, '', location.pathname + location.search + '#/');
  route();
  // First visit: no pop-up; the home page already lets people pick their level and language.
  if (!set().onboarded) S.setting('onboarded', true);
})();
