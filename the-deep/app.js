/* The pages: what you see, tap and type */
const $ = i => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const V = Vault, num = (n, w) => n.toLocaleString('en-GB') + ' ' + w + (n === 1 ? '' : 's'), short = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
const day = t => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), clock = t => new Date(t).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
let view = 'write', dir = mem.get('dir') ?? 'Inbox', shelf = null, file = null, mode = null, rev = null, shown = null, scrollAt = 0;

/* on the boat a message sits in the strip at the top of the note box, so nothing ever covers the sea. Only a long one floats */
let tt; function toast(m, undo) { clearTimeout(tt); const t = $('toast'), b = t.querySelector('button'), strip = view === 'write' && m.length < 52, home = strip ? $('wf').querySelector('.head') : document.body; if (t.parentElement !== home) home.append(t); t.querySelector('span').textContent = m; b.hidden = !undo; b.onclick = () => { undo(); t.hidden = true; }; t.hidden = false; tt = setTimeout(() => t.hidden = true, undo ? 8000 : 4200); }

/* ---- every panel, button and page is cut with a knife: straight lines, corners a little off, never the same twice ---- */
const Cut = (() => {
  const NS = 'http://www.w3.org/2000/svg'; let s = 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647, j = a => (R() - .5) * 2 * a;
  const P = (p, f, o = '') => `<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}z" fill="${f}" ${o}/>`, L = (p, c, w) => `<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const quad = (x, y, w, h, a) => [[x + j(a), y + j(a)], [x + w + j(a), y + j(a)], [x + w + j(a), y + h + j(a)], [x + j(a), y + h + j(a)]];
  const nicks = (x, y, w, h, c) => { let o = ''; for (let i = 0; i < 6; i++) { const e = [0, 1, 3][i % 3], t = .1 + R() * .8, X = e === 0 ? x : e === 1 ? x + w : x + w * t, Y = e === 2 ? y : e === 3 ? y + h : y + h * t; o += L(e < 2 ? [[X - 3, Y], [X + 3, Y + 4 + j(4)]] : [[X, Y + 3], [X + 7 + j(3), Y - 3]], c, 3); } return o; };
  const draw = {
    box(w, h) { const hd = 63, still = this.classList.contains('still') ? this.querySelector('.head').offsetHeight + 32 : 63; return P([[3, 32], [w - 3, 30], [w - 1, h - 3], [1, h - 1]], '#0a0909') + P([[14, 31], [17, 3], [112, 2], [117, 31]], '#5a2024') + P([[4, 32], [w - 4, 31], [w - 4, still - 1], [4, still]], '#4a1c20') + L([[14, 31], [17, 3], [112, 2], [117, 31]], '#c9b48c', 1.6) + L([[4, still], [w - 4, still - 1]], '#c9b48c', 1.4) + L([[117, 31], [w - 2, 30], [w - 1, h - 2], [1, h - 1], [2, 32], [14, 31]], '#5b432d', 5) + L([[117, 33], [w - 5, 32], [w - 4, h - 5], [4, h - 4], [4, 33], [14, 33]], '#b0905f', 1.2) + nicks(1, 40, w - 2, h - 41, '#0a0909'); },
    red: (w, h) => { const q = quad(2, 1.5, w - 4, h - 3, 1.5); return P(q, '#8a2a26') + P([q[0], q[1], [w - 3, h * .3], [2, h * .4]], '#a83a2e') + P(q, 'none', 'stroke="#e2c99a" stroke-width="2"'); },
    wine: (w, h) => { const q = quad(2, 2, w - 4, h - 4, 1.8); return P(q, '#6d2020') + P([q[0], q[1], [w - 3, h * .3], [2, h * .38]], '#8a2a26') + P(q, 'none', 'stroke="#2a1d18" stroke-width="2.4"'); },
    ink: (w, h) => { const q = quad(2, 2, w - 4, h - 4, 1.6); return P(q, '#241a17') + P([q[0], q[1], [w - 3, h * .26], [2, h * .36]], '#3b2b24') + P(q, 'none', 'stroke="#8d7a54" stroke-width="1.6"'); },
    slip: (w, h) => { const q = [[4, 3], [w - 5, 1], [w - 1, h + 2], [0, h + 2]]; return P(q, '#1a1112') + L([[0, h], [4, 3], [w - 5, 1], [w - 1, h]], '#8d6e50', 1.6); },
    panel: (w, h) => { const q = quad(2, 2, w - 4, h - 4, 1.4); return P(q, '#0a0909') + P(q, 'none', 'stroke="#5b432d" stroke-width="4"') + P(quad(4.5, 4.5, w - 9, h - 9, .6), 'none', 'stroke="#b0905f" stroke-width="1.1"'); },
    plate: (w, h) => P(quad(0, 0, w, h, 1.4), '#8d7a54') + `<rect x="4" y="5" width="${w - 8}" height="${h - 10}" fill="#14201f"/>`,
    page(w, h) { const m = innerWidth > 720, r = m ? 0 : 23, l = m ? 0 : -9, y = h, x = w - r; let o = P([[l - 6, -1], [x + 8, -6], [x + 13, y - 2], [l - 6, y + 8]], '#4b2320') + P([[x + 2, -5], [x + 8, -6], [x + 13, y - 2], [x + 6, y]], '#7a3a2c') + P([[l - 6, y], [x + 13, y - 5], [x + 13, y - 2], [l - 6, y + 8]], '#2c1413') + P([[l, 5], [x + 3, 2], [x + 5, y - 9], [l, y - 6]], '#a8956c') + P([[l, 4], [x, 3], [x + 1, y - 13], [l, y - 11]], '#d9caa2');
      if (m && w > 900 && !this.classList.contains('one')) { const c = w / 2; o += P([[c - 26, 4], [c, 9], [c + 1, y - 8], [c - 22, y - 12]], '#c9b88d') + P([[c, 9], [c + 30, 4], [c + 25, y - 12], [c + 1, y - 8]], '#b8a578') + L([[c, 9], [c + 1, y - 8]], '#7c6a48', 2); } else o += P([[l, 4], [x, 3], [x, Math.min(56, h)], [x * .55, 116], [l, 86]], '#e2d5b0') + P([[l, 4], [16, 4], [9, y * .45], [17, y - 12], [l, y - 11]], '#b8a578');
      o += P([[m ? 0 : l, y * .78], [w * .36, y * .74], [x, y * .84], [x, y - 13], [l, y - 11]], '#cdbc90', 'opacity=".75"'); return o + P([[x - 40, 2], [x + 1, 2], [x + 1, 44]], '#1a1413') + P([[x - 40, 2], [x - 32, 37], [x + 1, 44]], '#f1e7c8') + P([[x - 40, 2], [x - 32, 37], [x - 21, 21]], '#b8a578'); }
  };
  function one(e) { const w = e.offsetWidth, h = e.offsetHeight; if (!w || !h) return; const k = w + '|' + h + '|' + innerWidth + '|' + (e.classList.contains('still') ? e.querySelector('.head').offsetHeight : ''); if (e._k === k) return; e._k = k; s = 7 + Jelly.hash(e.id || e.dataset.cut) % 9973; let v = e._v; if (!v) { v = e._v = document.createElementNS(NS, 'svg'); v.setAttribute('class', 'cut'); v.setAttribute('aria-hidden', 'true'); e.prepend(v); } v.setAttribute('width', w); v.setAttribute('height', h); v.innerHTML = draw[e.dataset.cut].call(e, w, h); }
  const ro = new ResizeObserver(l => l.forEach(x => one(x.target))); document.querySelectorAll('[data-cut]').forEach(e => ro.observe(e)); return { one };
})();
const label = (b, t) => { const s = b.querySelector('span') || b; if (s.textContent !== t) s.textContent = t; };

/* ---- the boat and the box ---- */
const draft = () => mem.set('draft', $('wt').value || $('wn').value ? JSON.stringify({ t: $('wt').value, n: $('wn').value }) : null);
const flag = d => Jelly.of(d).flag;
function drawDirs() {
  const ds = V.dirs(); if (!ds.includes(dir)) dir = ds.includes('Inbox') ? 'Inbox' : ds[0] ?? ''; $('intot').textContent = 'Into ' + short(V.dirName(dir), 26); $('ico').style.fill = `color-mix(in srgb,${flag(dir)} 72%,#ffd9a8)`; $('into').ariaLabel = 'Into ' + V.dirName(dir) + '. Change project';
  const key = JSON.stringify([ds, dir]); if (drawDirs.key === key) return; drawDirs.key = key;
  $('dirs').replaceChildren(...ds.map(d => { const b = el('button', { type: 'button', ariaPressed: d === dir, onclick() { dir = d; mem.set('dir', d); choose(0); drawDirs(); typed(); Deep.hop(d); } }); const i = el('i'); i.style.backgroundImage = `url(${Jelly.url('j-' + (Jelly.of(d).key === 'lion' ? 'lion-s' : Jelly.of(d).key))})`; b.style.setProperty('--f', flag(d)); b.append(i, short(V.dirName(d), 24)); return b; }), el('button', { type: 'button', className: 'plus', textContent: 'New project', onclick() { choose(0); go('project'); } }));
}
function choose(on) { $('dirs').hidden = !on; $('write').hidden = !!on; $('into').ariaExpanded = !!on; $('wf').querySelector('.head label').textContent = on ? 'Which jellyfish gets it?' : 'What did you drag up?'; if (on) $('dirs').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); }
$('into').onclick = () => choose($('dirs').hidden);
function typed() {
  const x = $('wt').value.trim(), n = V.clean($('wn').value), has = !!(x || n); $('sink').disabled = !has; $('sink').ariaLabel = 'Sink it into ' + V.dirName(dir); $('now').hidden = !has; $('goes').hidden = has;
  if (has) $('now').href = V.putUrl(V.free(dir, n || V.nameFrom(x) || 'Note'), x || '# ' + n); $('wn').placeholder = x && !n && V.nameFrom(x) ? 'Name: ' + V.nameFrom(x) : 'Name it, or it uses your first words';
}
for (const i of ['wt', 'wn']) $(i).addEventListener('input', () => { draft(); typed(); const t = $('wt'), l = t.value.slice(0, t.selectionStart).split('\n').pop().length; Deep.typing((l % 38) / 38); });
$('wt').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $('wf').requestSubmit(); } }); $('wn').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('sink').disabled && $('wt').value.trim()) return; if (e.key === 'Enter') { e.preventDefault(); $('wt').focus(); } });
/* on a phone the keyboard would cover the box, so the box moves to the top while you write */
const touchy = matchMedia('(hover:none)'), lift = on => { document.body.classList.toggle('up', on); if (on) scrollTo(0, 0); }; for (const i of ['wt', 'wn']) { $(i).addEventListener('focus', () => { if (touchy.matches) lift(true); }); } $('wf').addEventListener('focusout', () => setTimeout(() => { if (!['wt', 'wn'].includes(document.activeElement?.id)) { lift(false); $('wt').scrollTop = 0; } }, 120));
function clearBox() { $('wt').value = $('wn').value = ''; draft(); typed(); }
$('wf').onsubmit = e => {
  e.preventDefault(); const text = $('wt').value, name = $('wn').value; if (!text.trim() && !V.clean(name)) return; choose(0);
  const b = $('sink').getBoundingClientRect(), busy = Deep.dropping, into = dir; if (!busy) held = 1; const r = V.write({ name, text, dir }); clearBox();
  if (touchy.matches) document.activeElement?.blur();
  const back = () => { r.undo(); $('wt').value = text; $('wn').value = name; draft(); typed(); };
  toast(V.linked ? 'Sunk into ' + short(V.dirName(dir), 24) : 'Kept here until you connect your vault', back);
  if (!busy) Deep.feed({ from: [b.x + b.width / 2, b.y + b.height / 2], flag: flag(into), done() { held = 0; feedNotes(); Deep.hop(into); } });
};
$('now').onclick = () => { const text = $('wt').value, name = $('wn').value; setTimeout(() => { const r = V.write({ name, text, dir, sent: 1 }); clearBox(); toast('Sent to Obsidian', () => { r.undo(); $('wt').value = text; $('wn').value = name; draft(); typed(); }); }, 80); };
let held = 0, tick; function feedNotes() {
  const fs = V.files(), n = fs.length, ds = V.dirs(), cnt = d => fs.filter(f => V.dirOf(f) === d).length; if (held) return; if (V.ready || V.error || V.get('v_tree')) Deep.notes(n);
  const l = ds.map(d => ({ dir: d, kind: Jelly.of(d).key, n: cnt(d) })).sort((a, b) => (b.kind === 'lion') - (a.kind === 'lion') || (b.dir === dir) - (a.dir === dir) || b.n - a.n), k = JSON.stringify(l); if (k !== feedNotes.k) { feedNotes.k = k; flagsFor(l); Deep.jellies(l); }
  $('count').textContent = n ? num(n, 'note') : 'No notes yet'; const to = Deep.depth(n), a = shown ?? to; shown = to; clearInterval(tick); const put = v => $('metres').textContent = Math.round(v).toLocaleString('en-GB') + ' m down'; if (a === to || Deep.still || !Deep.ready) return put(to); const t0 = performance.now(); tick = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 1400); put(a + (to - a) * (1 - Math.pow(1 - k, 3))); if (k === 1) clearInterval(tick); }, 33);
}
function flagsFor(l) { $('flags').replaceChildren(...l.map(j => { const b = el('button', { type: 'button', ariaLabel: V.dirName(j.dir) + ', ' + num(j.n, 'note'), className: j.kind === 'lion' ? 'big' : '', onclick() { shelf = j.dir; $('find').value = ''; go('notes'); } }, el('span', {}, short(V.dirName(j.dir), 12), el('b', { textContent: j.n }))); b.style.setProperty('--f', Jelly.KIND[j.kind].flag); b.hidden = true; return b; })); }

/* ---- the logbook ---- */
const waits = f => V.forFile(f).filter(o => !o.sent);
function row(f, all) {
  const w = waits(f), x = V.body(f).replace(/^#+\s.*\n?/, '').replace(/[#*_`>|]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim(), base = V.baseOf(f), same = x.toLowerCase().startsWith(base.toLowerCase()), snip = same && x.length <= base.length + 1 ? '' : x, when = V.when(f), now = Date.now(), d = new Date(when);
  const date = !when ? '' : d.toDateString() === new Date().toDateString() ? 'Today' : now - when < 6 * 864e5 ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return el('li', {}, el('button', { className: 'o', onclick() { openNote(f); } }, el('b', { textContent: base }), el('i', { textContent: date }), ...(w.length ? [el('em', { textContent: 'Not in the vault yet ' })] : []), ...(all ? [el('em', { textContent: V.dirName(V.dirOf(f)) })] : []), el('small', { textContent: short(snip.replace(/\s+/g, ' '), 120) || (x ? '' : 'Empty') })));
}
const stub = d => { d = V.dirName(d); return d.length > 7 ? d.slice(0, innerWidth > 720 ? 9 : 5).trim() + (d.length > (innerWidth > 720 ? 9 : 5) ? '.' : '') : d; };
function drawNotes() {
  const ds = V.dirs(), fs = V.files(), q = $('find').value.trim().toLowerCase(); if (shelf == null || !ds.includes(shelf)) shelf = ds.includes(dir) ? dir : ds[0]; const k = Jelly.of(shelf);
  const key = ds.join('|') + '#' + shelf + q + (innerWidth > 720); if ($('tabs').dataset.k !== key) { $('tabs').dataset.k = key; $('tabs').replaceChildren(...ds.map(d => { const b = el('button', { ariaPressed: !q && d === shelf, ariaLabel: V.dirName(d), textContent: stub(d), onclick() { shelf = d; $('find').value = ''; drawNotes(); } }); b.style.setProperty('--f', flag(d)); return b; }), el('button', { className: 'plus', textContent: '+ New', ariaLabel: 'New project', onclick: () => go('project') })); $('v-notes').querySelector('.book').style.minHeight = Math.max(innerHeight - 60, 430 + 53 * (ds.length + 1)) + 'px'; }
  const hit = q ? fs.filter(f => (f + ' ' + V.body(f)).toLowerCase().includes(q)) : fs.filter(f => V.dirOf(f) === shelf); hit.sort((a, b) => V.when(b) - V.when(a) || a.localeCompare(b));
  $('nt').textContent = q ? 'Search' : V.dirName(shelf); $('nk').textContent = q ? 'Every project' : k.name; $('nk').title = k.latin; $('ns').textContent = q ? num(hit.length, 'note') + ' found' : hit.length ? num(hit.length, 'note') + ' caught' : 'Nothing yet'; $('ns').style.setProperty('--f', q ? '#2a1d18' : k.flag); $('nf').textContent = q ? '' : k.fact; label($('nnew'), 'New note in ' + short(V.dirName(shelf), 16)); $('nnew').parentElement.hidden = !!q; $('nplate').hidden = !!q;
  $('nl').replaceChildren(...hit.slice(0, 300).map(f => row(f, q))); $('n0').hidden = !!hit.length; $('n0').textContent = q ? 'No note says that.' : V.ready || V.error ? 'No notes in here yet. Sink the first one.' : 'Opening your notes.';
}
$('find').oninput = drawNotes; $('nnew').onclick = () => { dir = shelf; mem.set('dir', dir); go('write'); $('wt').focus(); };

/* ---- one note ---- */
function rich(x) { // just enough Markdown to read a note. Everything goes in as text, never as HTML
  const out = [], inline = (s, p) => { let i = 0; for (const m of s.matchAll(/\*\*(.+?)\*\*|`([^`]+)`|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\((<[^>]+>|[^)]+)\)/g)) { p.append(s.slice(i, m.index)); i = m.index + m[0].length; p.append(m[1] ? el('b', { textContent: m[1] }) : m[2] ? el('code', { textContent: m[2] }) : m[3] ? m[4] || m[3] : /^https:\/\//.test(m[6]) ? el('a', { href: m[6], textContent: m[5], target: '_blank', rel: 'noopener', style: 'color:inherit' }) : m[5]); } p.append(s.slice(i)); return p; };
  const L = x.split('\n'); for (let i = 0; i < L.length; i++) { const l = L[i]; let m; if (!l.trim() || /^(-{3,}|\*{3,})$/.test(l.trim())) continue; if (/^```/.test(l)) { const b = []; while (++i < L.length && !/^```/.test(L[i])) b.push(L[i]); out.push(el('pre', {}, el('code', { textContent: b.join('\n') }))); } else if (m = /^(#+)\s+(.*)/.exec(l)) out.push(inline(m[2], el(m[1].length < 3 ? 'h3' : 'h4'))); else if (/^\s*\|/.test(l)) { const t = el('table'); for (; i < L.length && /^\s*\|/.test(L[i]); i++) { if (/^[\s|:-]+$/.test(L[i])) continue; t.append(el('tr', {}, ...L[i].trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim(), el(t.rows.length ? 'td' : 'th'))))); } i--; out.push(el('div', { className: 'scroll' }, t)); } else if (m = /^\s*([-*]|\d+\.)\s+/.exec(l)) { const o = /\d/.test(m[1]), u = el(o ? 'ol' : 'ul'); for (; i < L.length && (m = /^\s*([-*]|\d+\.)\s+(.*)/.exec(L[i])) && /\d/.test(m[1]) === o; i++) u.append(inline(m[2].replace(/^\[( |x)\]\s/i, (_, c) => c === ' ' ? '☐ ' : '☑ '), el('li'))); i--; out.push(u); } else if (/^>/.test(l)) out.push(inline(l.replace(/^>\s?/, ''), el('blockquote'))); else { const p = el('p'); for (let f = 1; i < L.length && L[i].trim() && !/^(#|\s*\||```|>|\s*([-*]|\d+\.)\s)/.test(L[i]); i++) { if (!f) p.append(el('br')); f = 0; inline(L[i], p); } i--; out.push(p); } } return out;
}
const fdraft = () => { try { return JSON.parse(mem.get('fd')) || {}; } catch { return {}; } }, setFd = (k, v) => { const d = fdraft(); if (v) d[k] = v; else delete d[k]; mem.set('fd', Object.keys(d).length ? JSON.stringify(d) : null); };
function openNote(f, m = null) { if (view === 'notes') scrollAt = scrollY; file = f; setMode(m, 0); go('note'); }
function setMode(m, draw = 1) { mode = m; if (m) { const d = fdraft()[m + ':' + file]; $('rx').value = d?.x ?? (m === 'edit' ? V.body(file) : ''); rev = d?.r || V.edit(file)?.rev || V.copyOf(file)?.rev || null; } if (draw) { drawNote(); if (m) { $('rq').scrollIntoView({ block: 'start', behavior: Deep.still ? 'auto' : 'smooth' }); $('rx').focus({ preventScroll: true }); } } }
function drawNote() {
  if (!file) return; const n = V.copyOf(file), w = V.forFile(file), mine = w.find(o => o.kind === 'new' && !o.sent), d = V.dirOf(file), x = V.body(file), ed = V.canEdit(file) || !!mine; $('rt').textContent = V.baseOf(file); $('rf0').textContent = V.dirName(d); $('rf0').style.setProperty('--f', flag(d)); $('rs').textContent = V.when(file) ? day(V.when(file)) : ''; $('nback').textContent = 'Back to ' + short(V.dirName(d), 24);
  $('rbody').hidden = mode === 'edit'; const said = x ? rich(x) : []; if (said.length > 1 && /^H/.test(said[0].tagName) && said[0].textContent.trim().toLowerCase() === V.baseOf(file).toLowerCase()) said.shift(); $('rbody').replaceChildren(...(x ? said : [el('p', { className: 'none', textContent: 'This note is empty.' })])); if (n?.part && !V.edit(file)) $('rbody').append(el('p', { className: 'help', textContent: 'The rest shows once your notes have loaded.' })); else if (n?.cut) $('rbody').append(el('p', { className: 'help', textContent: 'Too long to show in full. Open it in Obsidian for the rest.' }));
  $('rwait').replaceChildren(...w.filter(o => o.kind !== 'new' || o.held || o.sent).map(waitRow)); $('ract').hidden = !!mode; $('rf').hidden = !mode; $('rchg').hidden = !ed; link($('robs'), V.openUrl(file)); $('robs').hidden = !!mine;
  const ds = V.dirs().filter(k => k !== d); $('rmovew').hidden = !ds.length; const s = $('rmove'), k = ds.join('|'); if (s.dataset.k !== k) { s.dataset.k = k; s.replaceChildren(el('option', { value: '~', textContent: 'Move it to' }), ...ds.map(y => el('option', { value: y, textContent: V.dirName(y) }))); } s.value = '~';
  if (mode) { $('rq').textContent = mode === 'add' ? 'Add to the end of this note' : 'You are changing this note'; label($('rsave'), mode === 'add' ? 'Add it' : 'Save changes'); $('rhelp').textContent = mode === 'add' ? 'It goes under what is already there.' : 'If you also changed it in Obsidian in the meantime, both versions are kept.'; rtype(); }
}
function rtype() { const x = $('rx').value.trim(); $('rsave').disabled = !x || mode === 'edit' && x === V.body(file); }
$('rx').oninput = () => { rtype(); const x = $('rx').value; setFd(mode + ':' + file, x.trim() && !(mode === 'edit' && x.trim() === V.body(file)) ? { x, r: rev } : null); };
$('radd').onclick = () => setMode('add'); $('rchg').onclick = () => setMode('edit'); $('rcancel').onclick = () => { setFd(mode + ':' + file, null); setMode(null); };
$('rf').onsubmit = e => { e.preventDefault(); const x = $('rx').value; if ($('rsave').disabled) return; const mine = V.waiting().find(o => o.kind === 'new' && V.at(o) === file), m = mode, f = file; const undo = m === 'add' ? mine ? V.change(file, V.body(file) + '\n\n' + x.trim()) : V.add(file, x) : V.change(file, x, rev); setFd(m + ':' + f, null); setMode(null); scrollTo({ top: 0, behavior: Deep.still ? 'auto' : 'smooth' }); toast(m === 'add' ? 'Added.' : 'Changed.', undo); };
$('rmove').onchange = () => { const v = $('rmove').value; if (v === '~') return; const was = file, r = batch(() => V.move(file, v)); file = r.file; shelf = v; drawAll(); toast('Moving to ' + V.dirName(v), () => { batch(r.undo); file = was; shelf = V.dirOf(was); drawAll(); }); };
$('nback').onclick = () => { shelf = V.dirOf(file); go('notes'); };

/* ---- things waiting ---- */
const WORD = { new: 'New note', add: 'Added to the end', edit: 'Changed', move: 'Moving', project: 'New project' };
const waitText = o => { const f = V.at(o); return o.held ? 'Held back: ' + o.held + '.' : o.sent ? 'Sent straight to Obsidian. Not seen in the vault yet.' : (WORD[o.kind] || 'Change') + (o.kind === 'move' ? ' from ' + V.dirName(V.dirOf(o.file)) + ' to ' + V.dirName(V.dirOf(o.to)) : o.kind === 'project' ? '' : ' in ' + V.dirName(V.dirOf(f)) + (o.kind === 'add' ? ': “' + short(o.text.replace(/\s+/g, ' '), 60) + '”' : '')); };
function waitBtn(o) {
  const f = V.at(o), t = V.baseOf(f); if (o.sent) return el('button', { textContent: 'It never arrived', onclick() { const { id, sent, ...d } = o; V.save(d, id); toast('Sending it to the vault'); } });
  if (o.kind === 'project' && V.files().some(x => x.startsWith(o.file.slice(0, o.file.lastIndexOf('/') + 1)))) return '';
  return el('button', { textContent: o.kind === 'new' ? 'Delete' : 'Undo', ariaLabel: (o.kind === 'new' ? 'Delete ' : 'Undo the change to ') + t, onclick() { const wasOn = view === 'note' && f === file, extra = o.kind === 'new' ? V.waiting().filter(x => x.id !== o.id && V.at(x) === f) : []; const backs = batch(() => [o, ...extra].map(V.drop)); if (wasOn && o.kind === 'move') file = o.file; if (wasOn && o.kind === 'new') go('notes'); drawAll(); toast(o.kind === 'new' ? 'Deleted' : 'Undone', () => { batch(() => backs.forEach(b => b())); if (wasOn) file = f; drawAll(); }); } });
}
const waitRow = o => el('li', { className: 'w d' }, el('div', {}, el('p', { textContent: V.baseOf(V.at(o)) }), el('small', { textContent: waitText(o) })), waitBtn(o));

/* ---- sync: the page sends notes to the vault itself, the moment they are written. This page shows how that is going ---- */
const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
/* iPhones ask before a web page may open another app, unless the link belongs to an app. Obsidian has no such link but Scriptable does,
   so with a one-line script in there the whale goes page > Scriptable > Obsidian without a question. Nothing about the notes is in that link */
let was = 0;
const QUICK = 'https://open.scriptable.app/run?scriptName=Obsidian', quick = () => !!mem.get('quick'), script = () => `Safari.open("obsidian://open?vault=${encodeURIComponent(V.vaultName())}")\nScript.complete()`;
function drawQuick() { const on = quick(); label($('qon'), on ? 'Turn it off' : 'Turn it on'); $('qon').ariaPressed = on; $('qs').textContent = on ? 'It’s on. If tapping the whale opens a web page instead, turn it off.' : ''; }
$('qcopy').onclick = async () => { try { await navigator.clipboard.writeText(script()); $('qs').textContent = 'Copied. Paste it into Scriptable.'; } catch { $('qs').textContent = 'Couldn’t copy. Type this in instead: ' + script().replace('\n', '; '); } };
$('qon').onclick = () => { mem.set('quick', quick() ? null : 1); drawQuick(); drawSync(); }; $('whale').onclick = () => { dive = 0; Deep.wake(); };
const link = (a, u) => { a.href = u; if (/^https/.test(u)) a.target = '_blank'; else a.removeAttribute('target'); };
function drawSync() {
  const w = V.waiting(), held = w.filter(o => o.held).length, n = w.length, on = V.linked, bad = on && V.error, quietly = V.busy && !bad && !held; $('badge').hidden = !n || quietly; $('badge').textContent = n; $('to-sync').ariaLabel = n ? 'Sync, ' + n + ' waiting' : 'Sync';
  $('wait').hidden = quietly || on && !bad && !n; $('wait').replaceChildren(...(!on ? ['Not connected', el('b', { textContent: 'Connect' })] : bad ? [V.code === 'offline' ? 'Offline, kept here' : 'Not in the vault yet', el('b', { textContent: 'Why?' })] : [n + ' waiting', el('b', { textContent: held ? 'Why?' : 'Send now' })]));
  $('st').textContent = !on ? 'Not connected to your vault' : V.busy ? n ? 'Sending to your vault' : 'Checking your vault' : n ? n + ' waiting to go in' : bad ? 'Can’t reach your vault' : 'Everything is in your vault';
  $('ss').textContent = !on ? (n ? num(n, 'thing') + ' waiting on this device. ' : '') + 'Connect your vault below and your notes go in by themselves.' : bad ? V.error : (V.last ? 'Last checked ' + clock(V.last) + '. ' : '') + 'Notes go in the moment you sink them.' + (held ? ' ' + num(held, 'note') + ' can’t go in as ' + (held === 1 ? 'it is' : 'they are') + '.' : '');
  if (!$('qon').dataset.ok) { $('qon').dataset.ok = 1; drawQuick(); } $('sgo').disabled = V.busy; label($('sgo'), !on ? 'Connect' : V.busy ? 'Syncing' : 'Sync now'); for (const a of [$('sobs'), $('whale')]) link(a, quick() ? QUICK : V.openUrl()); $('sl').replaceChildren(...V.outs().map(waitRow)); if (document.activeElement !== $('vn')) $('vn').value = V.vaultName(); was = V.busy;
  const bad2 = V.code === 'key' || V.code === 'denied'; $('kt').textContent = on ? 'Your vault' : 'Connect your vault'; $('kon').hidden = !on; $('kwhere').textContent = 'Connected to ' + V.repo + ' on GitHub.'; $('kset').hidden = on && !bad2; $('kfirst').hidden = !ios || app || on; $('home').hidden = app;
}
const toKey = () => { $('kt').scrollIntoView({ block: 'start', behavior: Deep.still ? 'auto' : 'smooth' }); };
async function sync() { if (!V.linked) return toKey(); const n = V.waiting().filter(o => !o.held).length; const good = await V.sync(); if (good) toast(n ? 'In your vault. Now run Fit Sync in Obsidian.' : 'Up to date'); }
$('sgo').onclick = sync; $('wait').onclick = () => { if (!V.linked) { go('sync'); return toKey(); } V.error || V.waiting().some(o => o.held) ? go('sync') : sync(); };
/* the key: pasted once on each device, checked, then kept on this device only */
$('kf').onsubmit = async e => { e.preventDefault(); const b = $('ksave'), k = $('kk').value; if (!k.trim()) return $('ks').textContent = 'Paste the key first.'; b.disabled = true; label(b, 'Checking'); $('ks').textContent = ''; try { const good = await V.connect(k, $('kv').value); $('kk').value = ''; $('ks').textContent = ''; scrollTo({ top: 0, behavior: Deep.still ? 'auto' : 'smooth' }); toast(good ? 'Connected. ' + num(V.files().length, 'note') + ' found.' : V.error); } catch (x) { $('ks').textContent = x.code === 'bad' ? x.message : x.code === 'offline' ? 'Couldn’t reach GitHub. Check your internet and try again.' : x.code === 'key' ? 'GitHub doesn’t know that key. Copy the whole thing and try again.' : 'GitHub didn’t answer properly. Try again in a minute.'; } b.disabled = false; label(b, 'Connect'); };
let sure = 0; $('koff').onclick = () => { if (Date.now() - sure > 5000) { sure = Date.now(); $('koff').textContent = 'Tap again to disconnect'; setTimeout(() => $('koff').textContent = 'Disconnect this device', 5000); return; } sure = 0; $('koff').textContent = 'Disconnect this device'; V.forget(); toast('Disconnected. Your vault hasn’t changed.'); };
/* installing it */
let offer; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; $('inst').hidden = false; $('isteps').hidden = true; }); addEventListener('appinstalled', () => $('home').hidden = true); $('inst').onclick = () => { offer?.prompt(); }; $('isteps').textContent = ios ? 'In Safari, tap Share, then Add to Home Screen, then Add.' : /Android/.test(navigator.userAgent) ? 'Open your browser’s menu and tap Install app or Add to Home screen.' : /Macintosh/.test(navigator.userAgent) && !window.chrome ? 'In Safari, choose File, then Add to Dock.' : 'Look for the install icon in the address bar, or in the browser’s menu.';
$('vf').onsubmit = e => { e.preventDefault(); V.save({ type: 'set', text: $('vn').value.trim(), at: Date.now() }, 'vault'); $('vn').blur(); toast('Vault name saved'); };

/* ---- a new project: its jelly grows as you type the name ---- */
let pt = 0, born = 0, grown = 0; function ptype() { const n = $('pn').value, c = V.clean(n), why = V.projectProblem(n), k = Jelly.of(c); $('psave').disabled = !!why; $('ps').textContent = n.trim() && why ? why + '.' : c ? 'It gets its own folder in Obsidian, and this one looks after it.' : 'Type a name and something swims in.'; born = why && !n.trim() ? 0 : Math.min(1, .35 + c.length / 9); $('pk').textContent = c ? k.name : ''; mem.set('pd', n || $('px').value ? JSON.stringify([n, $('px').value]) : null); Deep.wake(); }
$('pn').oninput = $('px').oninput = ptype; $('pf').onsubmit = e => { e.preventDefault(); if (V.projectProblem($('pn').value)) return; const p = V.project($('pn').value, $('px').value); $('pn').value = $('px').value = ''; ptype(); dir = shelf = p.dir; mem.set('dir', dir); go('write'); toast(p.dir + ' is ready. Write its first note.', () => { p.undo(); dir = shelf = 'Inbox'; drawAll(); }); };

/* ---- moving between pages ---- */
function go(v, push = 1) { if (v === 'note' && !file) v = 'notes'; const old = view; view = v; lift(false); document.body.dataset.view = v; for (const m of document.querySelectorAll('main')) m.hidden = m.id !== 'v-' + v; $('toast').hidden = true; if (v === 'project') grown = 0; Deep.go(v); drawAll(); scrollTo(0, v === 'notes' && old === 'note' ? scrollAt : 0); if (push && v !== old) try { history.pushState({ v, file, shelf }, '', '#' + v); } catch {} }
addEventListener('popstate', e => { const s = e.state; if (s?.file) file = s.file; mode = null; go(s?.v || 'write', 0); }); addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (view === 'write') return choose(0); if (mode) return $('rcancel').click(); go(view === 'note' || view === 'project' ? 'notes' : 'write'); });
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); $('to-notes').onclick = () => { shelf = null; $('find').value = ''; go('notes'); }; $('to-sync').onclick = () => go('sync');
let quiet = 0; const batch = f => { quiet++; try { return f(); } finally { quiet--; } };   // several saves that belong together are drawn once, at the end
function drawAll() { if (quiet) return; { let kept = {}; try { kept = JSON.parse(mem.get('species')) || {}; } catch {} const g = Jelly.deal(V.dirs(), kept); if (V.ready) mem.set('species', Object.keys(g).length ? JSON.stringify(g) : null); } drawDirs(); typed(); feedNotes(); drawSync(); if (view === 'notes') drawNotes(); if (view === 'note') { if (!V.all().includes(file) && V.ready) return go('notes'); drawNote(); } }

/* ---- the moving pictures on the inner pages ---- */
const fit = (c, d = 2) => { const w = c.clientWidth, h = c.clientHeight, r = Math.min(devicePixelRatio || 1, d); if (c.width !== Math.round(w * r)) c.width = Math.round(w * r); if (c.height !== Math.round(h * r)) c.height = Math.round(h * r); const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return [g, w, h]; };
const cover = (g, n, w, h, ax = .5, ay = .5) => { const i = Jelly.pic(n); if (!i.complete || !i.naturalWidth) { i.ok.then(Deep.wake); g.fillStyle = '#14201f'; g.fillRect(0, 0, w, h); return null; } const s = Math.max(w / i.naturalWidth, h / i.naturalHeight), x = (w - i.naturalWidth * s) * ax, y = (h - i.naturalHeight * s) * ay; g.drawImage(i, x, y, i.naturalWidth * s, i.naturalHeight * s); return [x, y, s * i.naturalWidth / 520]; };
const flakes = (g, w, h, t, n = 34) => { g.fillStyle = '#e2cda0'; for (let i = 0; i < n; i++) { const a = Math.abs(Math.sin(i * 91.7) * 9973) % 1, b = Math.abs(Math.sin(i * 37.3) * 7919) % 1, x = (a * w + Math.sin(t * .3 + i) * 9 + w) % w, y = (b * h + t * (3 + a * 5)) % h, r = .7 + b * 1.2; g.globalAlpha = .2 + .4 * Math.abs(Math.sin(t * .5 + i)); g.beginPath(); g.moveTo(x - r, y); g.lineTo(x, y - r); g.lineTo(x + r, y + r * .3); g.lineTo(x, y + r); g.fill(); } g.globalAlpha = 1; };
const corners = (g, w, h) => { g.strokeStyle = '#f1eee4'; g.lineWidth = 3; for (const [x, y, a, b] of [[1.5, 1.5, 1, 1], [w - 1.5, 1.5, -1, 1], [1.5, h - 1.5, 1, -1], [w - 1.5, h - 1.5, -1, -1]]) { g.beginPath(); g.moveTo(x, y + 16 * b); g.lineTo(x, y); g.lineTo(x + 16 * a, y); g.stroke(); } };
function plate(c, k, t, grow = 1) {
  const [g, w, h] = fit(c); if (!w) return; cover(g, 'plate', w, h); const st = Deep.still, z = Math.min(h / 244, w / 330) * (h > 330 ? .92 : 1), lion = k.key === 'lion', b = JELLY_BOX[k.key], R = lion ? 58 * z : Math.min(h * .76 / b[3], w * .27), r = R * (.25 + .75 * grow), x = w * (lion ? .36 : .5) + (st ? 0 : Math.sin(t * .23) * 9 * z), y = (lion ? 62 * z + (h - 244 * z) * .16 : h * .47 - (b[1] + b[3] / 2) * R) + (1 - grow) * 60 + (st ? 0 : Math.sin(t * .37) * 5 * z); flakes(g, w, h, st ? 0 : t);
  if (grow > .02) { if (!Jelly.swim(g, k.key, x, y, r, t, .3, st)) Jelly.pic('j-' + k.key).ok.then(Deep.wake); }
  if (k.diver) { const i = Jelly.pic('diver'); if (i.complete && i.naturalWidth) { const q = 114 * z, dw = q * i.naturalWidth / i.naturalHeight, dx = w * .81 + (st ? 0 : Math.sin(t * .5) * 3), dy = 34 * z + (h - 244 * z) * .16 + (st ? 0 : Math.sin(t * .62) * 5); g.strokeStyle = '#120e10'; g.lineWidth = 3 * z; g.beginPath(); g.moveTo(dx + 9, -4); g.lineTo(dx + dw * .17, dy + 5 * z); g.stroke(); g.save(); g.translate(dx, dy); g.rotate(st ? 0 : Math.sin(t * .5 + 1) * .035); g.drawImage(i, -dw / 2, 0, dw, q); g.restore(); } else i.ok.then(Deep.wake); }
  corners(g, w, h);
}
/* the lighthouse. The sky and sea are one painting, the rock another in front, so the sea can roll. The lamp turns faster while a sync is running */
let turnA = 1.1, turnT = 0;
/* the sperm whale: stands up out of the sea with its face to the lamp, breathes now and then, and ducks under when you tap it */
let dive = 9, blow = 6;
function whale(g, w, h, s, side, T, dt, still) {
  const a = $('whale'), img = Jelly.pic('whale'), foam = Jelly.pic('collar'); for (const i of [img, foam]) if (!i.complete || !i.naturalWidth) { i.ok.then(Deep.wake); return; }
  if (!still) { dive += dt; blow = (blow + dt) % 10; } const d = !still && dive < 2 ? Math.pow(Math.sin(dive / 2 * Math.PI), 2) : 0;
  const f = side ? -1 : 1, k = side ? Math.min(.72, h / 1250, w / 1700) : Math.min(.31, w / 1240), x = side ? w * .105 : w * .868, y = side ? h * .83 : h * .848, up = Math.sin(T * .8) * 9 * k - d * 330 * k, tilt = (side ? 67 : 66) * Math.PI / 180 + Math.sin(T * .55) * .03, line = X => y + Math.sin(X * .06 / k + T * 1.3) * 3 * k;
  g.save(); g.beginPath(); g.moveTo(x - 600 * k, y - 900 * k); g.lineTo(x + 600 * k, y - 900 * k); for (let X = 600; X >= -600; X -= 40) g.lineTo(x + X * k, line(X * k) + 14 * k); g.clip();
  g.translate(x, y - up); g.scale(f * k, k); g.rotate(tilt); g.drawImage(img, -470, -172, 860, 420);
  // the breath: lumps of mist pushed up and forward, flat colour, they shrink away and never fade
  if (blow < 3 && !d && !still) for (const [c, o] of [['#a89f96', 4], ['#e6dccb', 0]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 90; i++) { const q = (blow - i * .015) / 1.7; if (q <= 0 || q >= 1) continue; const H = n => { const v = Math.sin(i * n) * 4375.85; return v - Math.floor(v); }, r = H(12.99), u = H(78.23) - .5, m = 1 - Math.pow(1 - q, 2.2), px = -396 - m * (70 + 190 * r), py = -78 + u * (12 + 150 * m) + 60 * q * q, z = (4 + 20 * Math.sqrt(q)) * (1 - Math.pow(q, 2)) * (.35 + .8 * H(37.7)); g.moveTo(px + o + z, py + o); g.ellipse(px + o, py + o, z, z * .86, 0, 0, 7); } g.fill(); }
  g.restore(); g.save(); g.translate(x, y); g.scale(f * k, k * (1 + .06 * Math.sin(T * 1.7) + d * .5)); g.drawImage(foam, -290 + Math.sin(T * .9) * 5, -116, 560, 190); g.restore();
  const W2 = (side ? 400 : 360) * k, H2 = 470 * k, L = x - W2 * (f > 0 ? .68 : .32), p = [L, y - H2 + 40 * k, W2, H2].map(Math.round).join(); if (a.dataset.p !== p) { a.dataset.p = p; const v = p.split(','); a.style.cssText = `left:${v[0]}px;top:${v[1]}px;width:${v[2]}px;height:${v[3]}px`; }
}
function night(t) {
  const [g, w, h] = fit($('night')), side = innerWidth > 720 && innerWidth / innerHeight >= .72, still = Deep.still, dt = Math.min(.1, Math.max(0, t - turnT)); turnT = t; if (!w) return; const T = still ? 0 : t, far = Jelly.pic('dusk'), rock = Jelly.pic('rock');
  if (!far.complete || !far.naturalWidth) { far.ok.then(Deep.wake); g.fillStyle = '#3a2a28'; g.fillRect(0, 0, w, h); return; }
  const s = Math.max(w / 1560, h / 900), x0 = Math.max(w - 1560 * s, Math.min(0, w * (side ? .26 : w < 350 ? .57 : .47) - 598 * s)), y0 = (h - 900 * s) * .6, X = x => x0 + x * s, Y = y => y0 + y * s, k = far.naturalWidth / 1560; if (!still) turnA += dt * (was ? 1.9 : .55);
  g.drawImage(far, 0, 0, 1560 * k, 606 * k, X(0), Y(0), 1560 * s, 606 * s);
  for (let y = 604; y < 900;) { const d = (y - 604) / 296, n = 2 + d * 3, a = still ? 0 : 1, dx = a * (Math.sin(T * .7 + y * .05) * (1 + 7 * d) + Math.sin(T * .37 + y * .021) * 6 * d), up = a * Math.sin(T * 1.1 - y * .06 / (.4 + d)) * (.4 + 4 * d), q = Math.max(604, Math.min(898 - n, y + up)); g.drawImage(far, 0, q * k, 1560 * k, n * k, X(-14 + dx), Y(y), 1588 * s, n * s + 1); y += n; }
  // the beam, soft at the far end, and the glow round the lamp
  const lx = X(598), ly = Y(184), f = 1 + .05 * Math.sin(T * 7.3) * Math.sin(T * 3.1); g.globalCompositeOperation = 'screen';
  for (const a of [turnA, turnA + Math.PI]) { const p = Math.cos(a), z = Math.sin(a), l = 1050 * s * p, o = 12 * s + 74 * s * Math.max(0, z); if (Math.abs(p) < .03) continue; for (const [m, q] of [[1, .45], [.62, .7], [.3, 1]]) { const c = g.createLinearGradient(lx, 0, lx + l, 0), al = (.14 + .5 * Math.abs(p)) * q * .55; c.addColorStop(0, `rgba(255,232,176,${al})`); c.addColorStop(.4, `rgba(255,204,128,${al * .5})`); c.addColorStop(1, 'rgba(210,140,70,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(lx, ly - 13 * s); g.lineTo(lx + l, ly - o * m - 46 * s); g.lineTo(lx + l, ly + o * m - 20 * s); g.lineTo(lx, ly + 13 * s); g.fill(); } }
  g.globalCompositeOperation = 'source-over'; if (rock.complete && rock.naturalWidth) g.drawImage(rock, X(320), Y(60), 560 * s, 670 * s); else rock.ok.then(Deep.wake); g.globalCompositeOperation = 'screen';
  const front = Math.max(0, Math.sin(turnA), -Math.sin(turnA)); for (const [r, al] of [[250, .34], [70, .5 + .35 * Math.pow(front, 6)]]) { const c = g.createRadialGradient(lx, ly, 0, lx, ly, r * s); c.addColorStop(0, `rgba(255,226,166,${al * f})`); c.addColorStop(.3, `rgba(240,166,90,${al * .4 * f})`); c.addColorStop(1, 'rgba(160,80,40,0)'); g.fillStyle = c; g.fillRect(lx - r * s, ly - r * s, 2 * r * s, 2 * r * s); } g.globalCompositeOperation = 'source-over';
  if (!side) { const c = g.createLinearGradient(0, h * .76, 0, h); c.addColorStop(0, 'rgba(21,16,15,0)'); c.addColorStop(1, '#15100f'); g.fillStyle = c; g.fillRect(0, h * .75, w, h * .25 + 1); }
  whale(g, w, h, s, side, T, dt, still);
}
const hooks = {
  boxTop: () => { const b = $('wf'); return b.offsetHeight ? innerHeight - b.offsetHeight - 14 : 0; },
  covered(x, y) { if (innerWidth < 721) return false; const r = $('wf').getBoundingClientRect(); return r.width > 0 && x > r.left - 50 && x < r.right + 40 && y > r.top - 30 && y < r.bottom; },
  flags(l) { const k = [...$('flags').children]; k.forEach((b, i) => b.hidden = !l[i]); },
  tick(l) { const k = $('flags').children; l.forEach((p, i) => { const b = k[i]; if (!p || !b) return; const w = b._w ||= b.offsetWidth; b.style.transform = `translate(${Math.max(4, Math.min(innerWidth - w + 12, p.x - w / 2 + 10)).toFixed(1)}px,${p.y.toFixed(1)}px)`; }); },
  ready() { document.body.classList.remove('loading'); },
  inked() { toast('It didn’t like that.'); },
  page(t) { if (view === 'notes') { const f = document.querySelector('.foot'), a = $('nl').getBoundingClientRect(); f.classList.toggle('stuck', a.height > 0 && a.bottom > f.getBoundingClientRect().top + 2); } if (view === 'notes' && !$('nplate').hidden) plate($('nplate').querySelector('canvas'), Jelly.of(shelf), t); else if (view === 'project') { grown += (born - grown) * (Deep.still ? 1 : 1 - Math.exp(-4 * Math.min(.1, Math.max(0, t - pt)))), pt = t; plate($('pplate').querySelector('canvas'), Jelly.of(V.clean($('pn').value)), t, grown); } else if (view === 'sync') night(t); else if (view === 'note' && file) { const [g, w, h] = fit($('drift')); g.clearRect(0, 0, w, h); const k = Jelly.of(V.dirOf(file)); if (!Jelly.swim(g, k.key, w * .6, h * .3, h * .13, t, .5, Deep.still)) Jelly.pic('j-' + k.key).ok.then(Deep.wake); } }
};

try { const d = JSON.parse(mem.get('draft')); if (d) { $('wt').value = d.t; $('wn').value = d.n; } const p = JSON.parse(mem.get('pd')); if (p) [$('pn').value, $('px').value] = p; } catch {} ptype();
Deep.init($('sea'), hooks); history.replaceState({ v: 'write' }, ''); { const h = location.hash.slice(1); if (['notes', 'sync', 'project'].includes(h)) go(h, 0); }
Promise.race([Promise.all(['800 17px Smooch', '500 19px Vollkorn', '29px Bebas'].map(f => document.fonts?.load(f))).catch(() => 0), new Promise(r => setTimeout(r, 1500))]).then(() => document.body.classList.remove('bare'));
document.fonts?.ready.then(() => { for (const b of $('flags').children) b._w = 0; Deep.wake(); });
setTimeout(() => ['dusk', 'rock', 'whale', 'collar'].forEach(Jelly.pic), 1200);   // so the lighthouse is there the moment you open it
V.start(drawAll, toast); if (matchMedia('(hover:hover) and (min-width:721px)').matches && view === 'write') $('wt').focus({ preventScroll: true });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
