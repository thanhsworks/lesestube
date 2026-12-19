/* File import: TXT, PDF, EPUB, JPG/PNG → { title, chapters:[{title, paras}] }.
 * All extraction runs in the browser with free open-source libraries
 * (pdf.js, JSZip, Tesseract.js), loaded from a CDN only when needed. */
window.LS = window.LS || {};

(function () {
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
  const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  const JSZIP = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';

  const baseName = (n) => n.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();

  async function readTxt(file) {
    const buf = await file.arrayBuffer();
    let text = new TextDecoder('utf-8').decode(buf);
    if (text.includes('\uFFFD')) text = new TextDecoder('windows-1252').decode(buf); // old German .txt files
    return { title: baseName(file.name), chapters: LS.text.chapters(text, 'Kapitel') };
  }

  async function readPdf(file, onProgress) {
    await LS.loadScript(PDFJS);
    const pdfjs = window.pdfjsLib;
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    let out = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      onProgress({ status: `Reading page ${i} of ${pdf.numPages}`, progress: i / pdf.numPages });
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let lastY = null;
      content.items.forEach((it) => {
        const y = it.transform[5];
        if (lastY !== null && Math.abs(y - lastY) > 2) out += Math.abs(y - lastY) > 18 ? '\n\n' : '\n';
        out += it.str;
        if (it.hasEOL) out += '\n';
        lastY = y;
      });
      out += '\n\n';
    }
    let title = baseName(file.name);
    try { const meta = await pdf.getMetadata(); if (meta.info && meta.info.Title) title = meta.info.Title; } catch {}
    if (!out.trim()) throw new Error('This PDF has no text layer (it is a scan). Export pages as images and use the Scanner instead.');
    return { title, chapters: LS.text.chapters(out, 'Kapitel') };
  }

  async function readEpub(file, onProgress) {
    await LS.loadScript(JSZIP);
    const zip = await window.JSZip.loadAsync(file);
    const container = await zip.file('META-INF/container.xml').async('string');
    const opfPath = container.match(/full-path="([^"]+)"/)[1];
    const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
    const opf = new DOMParser().parseFromString(await zip.file(opfPath).async('string'), 'application/xml');
    const title = (opf.querySelector('metadata > title, title') || {}).textContent || baseName(file.name);
    const author = (opf.getElementsByTagName('dc:creator')[0] || {}).textContent || '';
    const manifest = {};
    opf.querySelectorAll('manifest > item').forEach((it) => (manifest[it.getAttribute('id')] = it.getAttribute('href')));
    const spine = [...opf.querySelectorAll('spine > itemref')].map((r) => manifest[r.getAttribute('idref')]).filter(Boolean);
    const chapters = [];
    for (let i = 0; i < spine.length; i++) {
      onProgress({ status: `Reading section ${i + 1} of ${spine.length}`, progress: (i + 1) / spine.length });
      const path = decodeURIComponent(opfDir + spine[i]).replace(/[^/]+\/\.\.\//g, '');
      const f = zip.file(path);
      if (!f) continue;
      const doc = new DOMParser().parseFromString(await f.async('string'), 'text/html');
      const h = doc.querySelector('h1, h2, h3, title');
      const paras = [...doc.querySelectorAll('p, blockquote, li')].map((p) => p.textContent.replace(/\s+/g, ' ').trim()).filter((t) => t.length > 1);
      const words = paras.join(' ').split(/\s+/).length;
      if (words < 40) continue; // skip covers, title pages, tables of contents
      chapters.push({ title: (h && h.textContent.trim().slice(0, 80)) || `Kapitel ${chapters.length + 1}`, paras });
    }
    return { title: title.trim(), author: author.trim(), chapters };
  }

  /* Light pre-processing helps OCR on phone photos: grayscale + contrast + downscale. */
  async function prepareImage(file) {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 2200 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      let g = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      g = Math.max(0, Math.min(255, (g - 128) * 1.35 + 140));
      px[i] = px[i + 1] = px[i + 2] = g;
    }
    ctx.putImageData(d, 0, 0);
    return c;
  }

  async function readImage(file, lang, onProgress) {
    const canvas = await prepareImage(file);
    const r = await LS.Smart.ocr(canvas, lang, onProgress);
    return { title: baseName(file.name), rawText: r.text, ocr: r };
  }

  LS.importers = {
    prepareImage,
    async read(file, { lang = 'de', onProgress = () => {} } = {}) {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (ext === 'txt' || file.type === 'text/plain') return readTxt(file);
      if (ext === 'pdf' || file.type === 'application/pdf') return readPdf(file, onProgress);
      if (ext === 'epub' || file.type === 'application/epub+zip') return readEpub(file, onProgress);
      if (/^image\//.test(file.type) || ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext)) return readImage(file, lang, onProgress);
      throw new Error('Unsupported file type: .' + ext);
    },
  };
})();
