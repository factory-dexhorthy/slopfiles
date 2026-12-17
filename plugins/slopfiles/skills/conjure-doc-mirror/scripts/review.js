// Review layer for the doc site: click a block to comment; threads show in a collapsible right gutter.
// Comments go through window.docReviewStore when the page loads one (shared and live), else this browser's localStorage.
(() => {
  const PAGE = location.pathname.replace(/\/$/, '/index.html');
  const SEL = '.wrap h2, .wrap h3, .wrap p, .wrap li, .wrap table, .wrap pre, .wrap blockquote, .wrap .shot img';
  const NAME_KEY = 'doc-review:name';
  const OPEN_KEY = 'doc-review:gutter';

  const localStore = () => {
    const key = 'doc-review:' + PAGE;
    const read = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
    const write = (list) => localStorage.setItem(key, JSON.stringify(list));
    return {
      me: async () => ({ name: localStorage.getItem(NAME_KEY) || '' }),
      list: async () => read(),
      add: async (c) => { const doc = { ...c, id: crypto.randomUUID() }; write([...read(), doc]); return doc; },
      patch: async (id, fields) => write(read().map((c) => (c.id === id ? { ...c, ...fields } : c))),
      remove: async (id) => write(read().filter((c) => c.id !== id)),
      subscribe: (onChange) => addEventListener('storage', (e) => { if (e.key === key) onChange(); }),
    };
  };
  const store = window.docReviewStore || localStore();
  const shared = Boolean(window.docReviewStore);

  const css = `
:root { --rv-w: 340px; }
body { transition: padding-right .2s; }
@media (min-width: 900px) { body.rv-open { padding-right: var(--rv-w); --rv-g: var(--rv-w); } body.rv-shut { padding-right: 44px; --rv-g: 44px; } }
.rv-hover { outline: 1px dashed #ff5a00; outline-offset: 4px; border-radius: 4px; cursor: pointer; }
.rv-has { box-shadow: -10px 0 0 -8px #ff5a00; }
img.rv-has { box-shadow: 0 0 0 2px #ff5a00, 0 20px 50px var(--shadow); }
.rv-flash { outline: 2px solid #ff5a00; outline-offset: 4px; border-radius: 4px; transition: outline-color 1.2s; }
.rv-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 5px; margin-left: 8px; border-radius: 9px; background: #ff5a00; color: #000; font: 600 11px 'Geist Mono', monospace; vertical-align: middle; cursor: pointer; }
.rv-badge.abs { position: absolute; top: 8px; right: 8px; z-index: 5; margin: 0; }
.rv-g { position: fixed; top: 0; right: 0; bottom: 0; z-index: 60; width: var(--rv-w); display: flex; flex-direction: column; background: var(--s1); border-left: 1px solid var(--ln); font-family: 'Geist', system-ui, sans-serif; }
.rv-g.shut { width: 44px; cursor: pointer; }
.rv-gh { display: flex; align-items: center; gap: 8px; padding: 14px 14px 12px; border-bottom: 1px solid var(--ln); font-size: 14px; color: var(--t1); }
.rv-gh b { font-weight: 500; } .rv-gh .n { font: 12px 'Geist Mono', monospace; color: var(--oT); } .rv-gh .sp { flex: 1; }
.rv-g.shut .rv-gh { flex-direction: column; padding: 14px 0; border: 0; }
.rv-g.shut .rv-gh b, .rv-g.shut .rv-gh .sp, .rv-g.shut .rv-gh .copy, .rv-g.shut .rv-list { display: none; }
.rv-g.shut .rv-gh .n { writing-mode: vertical-rl; }
.rv-list { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.rv-empty, .rv-err, .rv-sub { font: 12px 'Geist Mono', monospace; color: var(--t3); padding: 2px 4px; }
.rv-err { color: var(--oT); }
.rv-t { background: var(--bg); border: 1px solid var(--ln2); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
.rv-t.on { border-color: #ff5a00; }
.rv-t.done { opacity: .7; }
.rv-a { all: unset; cursor: pointer; font: 11px 'Geist Mono', monospace; color: var(--t3); border-left: 2px solid #ff5a00; padding-left: 8px; max-height: 32px; overflow: hidden; }
.rv-a:hover { color: var(--t1); }
.rv-a.gone { border-left-color: var(--ln2); }
.rv-c { font-size: 13px; color: var(--t2); line-height: 1.45; }
.rv-c .who { display: flex; gap: 6px; align-items: baseline; }
.rv-c .who b { color: var(--t1); font-weight: 500; } .rv-c .who span { font: 11px 'Geist Mono', monospace; color: var(--t3); }
.rv-c .who button { margin-left: auto; }
.rv-c p { margin: 2px 0 0; font-size: 13px; white-space: pre-wrap; overflow-wrap: anywhere; max-width: none; }
.rv-c.re { padding-left: 12px; border-left: 1px solid var(--ln2); }
.rv-acts { display: flex; gap: 6px; } .rv-acts .sp { flex: 1; }
.rv-link { background: none; border: 0; padding: 0; color: var(--t3); font: 12px 'Geist', system-ui, sans-serif; cursor: pointer; }
.rv-link:hover { color: var(--oT); }
.rv-new textarea, .rv-new input, .rv-t textarea { width: 100%; box-sizing: border-box; background: var(--bg); color: var(--t1); border: 1px solid var(--ln2); border-radius: 6px; padding: 8px; font: 13.5px 'Geist', system-ui, sans-serif; resize: vertical; }
.rv-new textarea:focus, .rv-new input:focus, .rv-t textarea:focus { outline: none; border-color: #ff5a00; }
.rv-new { border-color: #ff5a00; }
.rv-row { display: flex; align-items: center; gap: 8px; } .rv-row .sp { flex: 1; }
.rv-btn { padding: 5px 11px; border-radius: 6px; border: 1px solid var(--ln2); background: var(--s2); color: var(--t1); font: 500 12.5px 'Geist', system-ui, sans-serif; cursor: pointer; }
.rv-btn.p { background: #ff5a00; border-color: #ff5a00; color: #000; }
.rv-btn:disabled { opacity: .45; cursor: default; }
.rv-tip { font: 11px 'Geist Mono', monospace; color: var(--t3); }
@media (max-width: 899px) { .rv-g { width: min(100vw, var(--rv-w)); box-shadow: -20px 0 50px var(--shadow); } .rv-g.shut { top: auto; bottom: 16px; right: 16px; width: auto; height: auto; border: 1px solid var(--ln2); border-radius: 18px; box-shadow: 0 10px 30px var(--shadow); } .rv-g.shut .rv-gh { flex-direction: row; padding: 8px 12px; } .rv-g.shut .rv-gh .n { writing-mode: horizontal-tb; } }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const kindOf = (el) => {
    if (el.tagName === 'IMG') return 'image';
    if (el.tagName === 'PRE') return el.classList.contains('mermaid') ? 'diagram' : 'code';
    return { H2: 'heading', H3: 'heading', P: 'paragraph', LI: 'list-item', TABLE: 'table', BLOCKQUOTE: 'quote' }[el.tagName] || 'block';
  };
  // A diagram is keyed by its Mermaid source, which is stable across renders and appears verbatim in the Markdown.
  const textOf = (el) => {
    if (el.tagName === 'IMG') return el.getAttribute('alt') || el.getAttribute('src') || '';
    if (el.classList.contains('mermaid')) return el.dataset.src || el.textContent;
    const copy = el.cloneNode(true);
    copy.querySelectorAll('.rv-badge, .mz').forEach((b) => b.remove());
    return copy.textContent;
  };
  const clip = (t) => { t = t.replace(/\s+/g, ' ').trim(); return t.length > 160 ? t.slice(0, 157) + '…' : t; };
  const ago = (ms) => {
    const s = (Date.now() - ms) / 1000;
    if (s < 60) return 'now';
    if (s < 3600) return Math.floor(s / 60) + 'm';
    if (s < 86400) return Math.floor(s / 3600) + 'h';
    return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  let nodes = [];
  const info = new Map();
  let comments = [];
  let me = { name: '' };
  let pending = null;
  let replyTo = null;
  let showResolved = false;
  let active = null;
  let error = '';
  const drafts = {};
  let gutter, list, countEl;

  const anchorOf = (el) => ({ section: info.get(el).section, kind: kindOf(el), snippet: info.get(el).snippet, ...(el.tagName === 'IMG' ? { src: el.getAttribute('src') } : {}) });
  const nodeOf = (a) => {
    if (!a) return null;
    const same = nodes.filter((el) => info.get(el).snippet === a.snippet);
    return same.find((el) => info.get(el).section === a.section) || same[0] || null;
  };
  const roots = () => comments.filter((c) => !c.parent);
  const repliesOf = (id) => comments.filter((c) => c.parent === id).sort((a, b) => a.at - b.at);
  const mine = (c) => Boolean(me.name) && c.name === me.name;

  const reload = async () => {
    try { comments = (await store.list(PAGE)).filter((c) => c.page === PAGE || !c.page); error = ''; } catch (e) { error = 'Could not load comments: ' + (e.message || e); }
    render();
  };
  let timer = 0;
  const reloadSoon = () => { clearTimeout(timer); timer = setTimeout(reload, 150); };
  const act = async (fn) => {
    try { await fn(); error = ''; } catch (e) { error = 'Could not save: ' + (e.message || e); render(); return false; }
    await reload();
    return true;
  };

  const setOpen = (open, remember) => {
    gutter.classList.toggle('shut', !open);
    document.body.classList.toggle('rv-open', open);
    document.body.classList.toggle('rv-shut', !open);
    gutter.querySelector('.tg').textContent = open ? '›' : '‹';
    gutter.querySelector('.tg').title = open ? 'Hide comments' : 'Show comments';
    if (remember) sessionStorage.setItem(OPEN_KEY, open ? 'open' : 'shut');
  };
  const isOpen = () => !gutter.classList.contains('shut');

  const badges = () => {
    document.querySelectorAll('.rv-badge').forEach((b) => b.remove());
    nodes.forEach((el) => el.classList.remove('rv-has'));
    const counts = new Map();
    for (const r of roots()) {
      if (r.resolved) continue;
      const el = nodeOf(r.anchor);
      if (el) counts.set(el, (counts.get(el) || []).concat(r.id));
    }
    counts.forEach((ids, el) => {
      const n = ids.reduce((sum, id) => sum + 1 + repliesOf(id).length, 0);
      el.classList.add('rv-has');
      const b = document.createElement('span');
      b.className = 'rv-badge';
      b.textContent = n;
      b.title = n + ' comment' + (n > 1 ? 's' : '');
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); focusThread(ids[0]); });
      if (el.tagName === 'IMG' || el.tagName === 'PRE' || el.tagName === 'TABLE') {
        // Never append inside a mermaid <pre>: mermaid parses its text, so a badge there breaks the diagram.
        const host = el.tagName === 'IMG' ? el.closest('.shot') || el.parentElement : wrap(el);
        host.style.position = host.style.position || 'relative';
        b.classList.add('abs');
        host.appendChild(b);
      } else {
        el.appendChild(b);
      }
    });
  };
  const wrap = (el) => {
    if (el.parentElement.classList.contains('rv-wrap')) return el.parentElement;
    const w = document.createElement('div');
    w.className = 'rv-wrap';
    el.parentElement.insertBefore(w, el);
    w.appendChild(el);
    return w;
  };

  const commentHtml = (c, reply) => `<div class="rv-c${reply ? ' re' : ''}"><div class="who"><b>${esc(c.name || 'Someone')}</b><span>${ago(c.at)}</span>${mine(c) ? `<button class="rv-link del" data-id="${esc(c.id)}">Delete</button>` : ''}</div><p>${esc(c.text)}</p></div>`;
  const threadHtml = (r) => {
    const el = nodeOf(r.anchor);
    return `<div class="rv-t${r.resolved ? ' done' : ''}${active === r.id ? ' on' : ''}" data-id="${esc(r.id)}">
<button class="rv-a${el ? '' : ' gone'}" title="${el ? 'Show in the doc' : 'This text changed since the comment was made'}">${el ? '' : 'Outdated · '}${esc(r.anchor?.kind || '')} · ${esc(r.anchor?.snippet || '')}</button>
${commentHtml(r)}${repliesOf(r.id).map((c) => commentHtml(c, true)).join('')}
${replyTo === r.id ? `<textarea rows="2" data-draft="${esc(r.id)}" placeholder="Reply…"></textarea><div class="rv-row"><span class="rv-tip">⌘/Ctrl+Enter</span><span class="sp"></span><button class="rv-btn cancel">Cancel</button><button class="rv-btn p send">Reply</button></div>`
  : `<div class="rv-acts"><button class="rv-link reply">Reply</button><span class="sp"></span><button class="rv-link resolve">${r.resolved ? 'Reopen' : 'Resolve'}</button></div>`}
</div>`;
  };
  const order = (a, b) => {
    const ia = nodes.indexOf(nodeOf(a.anchor)), ib = nodes.indexOf(nodeOf(b.anchor));
    return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib) || a.at - b.at;
  };

  const render = () => {
    const focusKey = document.activeElement?.dataset?.draft;
    const caret = focusKey ? document.activeElement.selectionStart : 0;
    const open = roots().filter((r) => !r.resolved).sort(order);
    const done = roots().filter((r) => r.resolved).sort(order);
    countEl.textContent = open.reduce((n, r) => n + 1 + repliesOf(r.id).length, 0);
    const needName = !me.name;
    list.innerHTML = `${error ? `<div class="rv-err">${esc(error)}</div>` : ''}
${pending ? `<div class="rv-t rv-new"><div class="rv-a">${esc(kindOf(pending))} · ${esc(info.get(pending).snippet)}</div>
${needName ? '<input class="nm" data-draft="name" placeholder="Your name (saved for next time)">' : ''}<textarea rows="3" data-draft="new" placeholder="Add a comment…"></textarea>
<div class="rv-row"><span class="rv-tip">⌘/Ctrl+Enter · Esc</span><span class="sp"></span><button class="rv-btn cancel">Cancel</button><button class="rv-btn p send">Comment</button></div></div>` : ''}
${open.map(threadHtml).join('')}
${!open.length && !pending ? `<div class="rv-empty">No open comments. Click any block in the doc to comment${shared ? '; everyone with access sees it' : ''}.</div>` : ''}
${done.length ? `<button class="rv-link more">${showResolved ? 'Hide' : 'Show'} resolved (${done.length})</button>${showResolved ? done.map(threadHtml).join('') : ''}` : ''}
${shared ? '' : '<div class="rv-sub">Comments are saved in this browser only.</div>'}`;
    list.querySelectorAll('[data-draft]').forEach((t) => {
      t.value = drafts[t.dataset.draft] || '';
      t.addEventListener('input', () => { drafts[t.dataset.draft] = t.value; });
      t.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); t.closest('.rv-t').querySelector('.send')?.click(); }
        if (e.key === 'Escape') { e.stopPropagation(); t.closest('.rv-t').querySelector('.cancel')?.click(); }
      });
      if (t.dataset.draft === focusKey) { t.focus(); t.setSelectionRange(caret, caret); }
    });
    badges();
  };

  const focusThread = (id) => {
    active = id;
    const r = comments.find((c) => c.id === id);
    if (r?.resolved) showResolved = true;
    setOpen(true, true);
    render();
    list.querySelector(`.rv-t[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const flash = (el) => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('rv-flash');
    setTimeout(() => el.classList.remove('rv-flash'), 1200);
  };
  const startComment = (el) => {
    pending = el;
    replyTo = null;
    setOpen(true, true);
    render();
    list.scrollTop = 0;
    list.querySelector('[data-draft="new"]')?.focus();
  };

  const onListClick = async (e) => {
    const t = e.target.closest('.rv-t');
    const id = t?.dataset.id;
    const root = id && comments.find((c) => c.id === id);
    if (e.target.closest('.more')) { showResolved = !showResolved; render(); return; }
    if (e.target.closest('.del')) {
      const did = e.target.closest('.del').dataset.id;
      const doomed = [did, ...comments.filter((c) => c.parent === did).map((c) => c.id)];
      await act(async () => { for (const x of doomed) await store.remove(x); });
      return;
    }
    if (t?.classList.contains('rv-new')) {
      if (e.target.closest('.cancel')) { pending = null; drafts.new = ''; render(); return; }
      if (e.target.closest('.send')) {
        const text = (drafts.new || '').trim();
        if (!text) return;
        if (!me.name && (drafts.name || '').trim()) { me.name = drafts.name.trim(); localStorage.setItem(NAME_KEY, me.name); }
        const doc = { page: PAGE, anchor: anchorOf(pending), text, name: me.name, at: Date.now(), resolved: false };
        if (await act(() => store.add(doc))) { pending = null; drafts.new = ''; render(); }
      }
      return;
    }
    if (!root) return;
    if (e.target.closest('.rv-a')) { const el = nodeOf(root.anchor); if (el) flash(el); active = id; render(); return; }
    if (e.target.closest('.reply')) { replyTo = id; render(); list.querySelector(`[data-draft="${CSS.escape(id)}"]`)?.focus(); return; }
    if (e.target.closest('.cancel')) { replyTo = null; drafts[id] = ''; render(); return; }
    if (e.target.closest('.send')) {
      const text = (drafts[id] || '').trim();
      if (!text) return;
      if (await act(() => store.add({ page: PAGE, parent: id, text, name: me.name, at: Date.now() }))) { replyTo = null; drafts[id] = ''; render(); }
      return;
    }
    if (e.target.closest('.resolve')) await act(() => store.patch(id, { resolved: !root.resolved }));
  };

  // Comments made before the shared store existed live under the old per-page key; move them in once.
  const migrate = async () => {
    const oldKey = 'prd-review:' + location.pathname;
    let old = [];
    try { old = JSON.parse(localStorage.getItem(oldKey)) || []; } catch {}
    if (!old.length) return;
    for (const c of old) await store.add({ page: PAGE, anchor: { section: c.section, kind: c.kind, snippet: c.snippet, ...(c.src ? { src: c.src } : {}) }, text: c.text, name: c.name || me.name, at: c.at, resolved: false });
    localStorage.removeItem(oldKey);
  };

  const toXml = () => {
    const lines = [`<doc-review page="${esc(location.href.split('#')[0])}" copied="${new Date().toISOString()}">`];
    for (const r of roots().filter((c) => !c.resolved).sort(order)) {
      const a = r.anchor || {};
      lines.push(`  <comment id="${esc(r.id)}" section="${esc(a.section)}" kind="${esc(a.kind)}"${a.src ? ` src="${esc(a.src)}"` : ''}${nodeOf(a) ? '' : ' outdated="true"'} author="${esc(r.name)}">`);
      lines.push(`    <target>${esc(a.snippet)}</target>`);
      lines.push(`    <body>${esc(r.text)}</body>`);
      for (const c of repliesOf(r.id)) lines.push(`    <reply author="${esc(c.name)}">${esc(c.text)}</reply>`);
      lines.push('  </comment>');
    }
    lines.push('</doc-review>');
    return lines.join('\n');
  };
  const copyXml = async () => {
    const xml = toXml();
    try { await navigator.clipboard.writeText(xml); return true; } catch {}
    const t = document.createElement('textarea'); t.value = xml; document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    t.remove();
    return ok;
  };

  const init = async () => {
    nodes = [...document.querySelectorAll(SEL)].filter((el) => !el.closest('.top, footer, .rv-g'));
    let h2 = '', h3 = '';
    for (const el of document.querySelectorAll(`.wrap h1, ${SEL}`)) {
      if (el.tagName === 'H2' || el.tagName === 'H1') { h2 = el.textContent.trim(); h3 = ''; }
      if (el.tagName === 'H3') h3 = el.textContent.trim();
      if (nodes.includes(el)) info.set(el, { section: [h2, h3].filter(Boolean).join(' › '), snippet: clip(textOf(el)) });
    }
    gutter = document.createElement('aside');
    gutter.className = 'rv-g shut';
    gutter.innerHTML = '<div class="rv-gh"><b>Comments</b><span class="n">0</span><span class="sp"></span><button class="rv-btn copy" title="Copy open comments as XML">Copy</button><button class="rv-btn tg"></button></div><div class="rv-list"></div>';
    list = gutter.querySelector('.rv-list');
    countEl = gutter.querySelector('.n');
    document.body.appendChild(gutter);
    gutter.querySelector('.tg').addEventListener('click', (e) => { e.stopPropagation(); setOpen(!isOpen(), true); });
    gutter.addEventListener('click', (e) => { if (!isOpen()) { setOpen(true, true); return; } e.stopPropagation(); onListClick(e); });
    const copy = gutter.querySelector('.copy');
    copy.addEventListener('click', async (e) => { e.stopPropagation(); if (await copyXml()) { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1400); } });
    const top = document.querySelector('.top');
    const tip = document.createElement('span');
    tip.className = 'rv-tip';
    tip.textContent = 'Click any block to comment';
    top.insertBefore(tip, top.querySelector('.cta'));

    let hovered = null;
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('.rv-g, .rv-badge')) return;
      const el = e.target.closest(SEL);
      const node = el && nodes.includes(el) ? el : null;
      if (node === hovered) return;
      if (hovered) hovered.classList.remove('rv-hover');
      hovered = node;
      if (node) node.classList.add('rv-hover');
    });
    let down = null;
    document.addEventListener('mousedown', (e) => { down = { x: e.clientX, y: e.clientY }; });
    document.addEventListener('click', (e) => {
      if (e.target.closest('.rv-g, .mz-box')) return;
      // A drag, double/triple click, or live selection ends in a click too; opening the box there would drop the reader's highlight.
      const dragged = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4;
      const sel = window.getSelection();
      if (dragged || e.detail > 1 || (sel && !sel.isCollapsed && sel.toString().trim())) return;
      const found = e.target.closest(SEL);
      const el = found && nodes.includes(found) ? found : null;
      const link = e.target.closest('a');
      if (!el || (link && !link.querySelector('img') && el.tagName !== 'IMG')) return;
      e.preventDefault();
      startComment(el);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pending) { pending = null; render(); } });

    try { me = (await store.me()) || me; } catch {}
    if (!me.name) me.name = localStorage.getItem(NAME_KEY) || '';
    try { await migrate(); } catch (e) { error = 'Could not move older comments: ' + (e.message || e); }
    await reload();
    const saved = sessionStorage.getItem(OPEN_KEY);
    setOpen(saved ? saved === 'open' : roots().some((r) => !r.resolved), false);
    store.subscribe(reloadSoon);
    setInterval(() => { if (!document.activeElement?.dataset?.draft) render(); }, 60000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
