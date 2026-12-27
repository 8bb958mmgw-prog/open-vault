/* What the vault holds and what is waiting to go into it. No drawing here.
   The vault itself is on GitHub (hub.js). "note" items are copies of it, "out" items are waiting to go in. */
const Vault = (() => {
  let box = {}, items = [], undone = [], ready = false, error = '', code = '', busy = false, again = false, seen = +mem.get('seen') || 0, tell = () => {}, news = () => {}, timer;
  try { box = JSON.parse(mem.get('unsent')) || {}; undone = JSON.parse(mem.get('undo')) || []; } catch {}
  const START = ['Home.md', 'Inbox/Inbox.md', 'Ideas/Ideas.md'], MAX = 60000, done = new Map(), bodies = new Map();
  const get = id => items.find(i => i.id === id), of = t => items.filter(i => i.type === t), strip = ({ id, ...d }) => d, J = JSON.stringify;
  /* ---- saving: a note is written down on this device first, then sent to the vault, and only forgotten here once the vault has it ---- */
  const keep = () => { const a = mem.set('unsent', Object.keys(box).length ? J(box) : null), b = mem.set('undo', undone.length ? J(undone) : null); if (!a || !b) error = 'This device is out of room, so keep this open until your notes have gone in.'; };
  function build() {
    const files = { ...Hub.files }; for (const u of undone) for (const [p, before, after] of u.changes) if ((files[p]?.raw ?? null) === after) { if (before == null) delete files[p]; else files[p] = { ...files[p], sha: null, raw: before, at: files[p]?.at || u.at }; }   // an undo shows straight away
    items = []; if (Hub.head) items.push({ id: 'v_tree', type: 'tree', files: Object.keys(files).sort() }); if (mem.get('name')) items.push({ id: 'vault', type: 'set', text: mem.get('name') });
    for (const [p, f] of Object.entries(files)) if (!Paths.isFront(p)) { let t = bodies.get(f.raw); if (t == null) { t = f.raw == null ? '' : Paths.split(f.raw)[1].trim(); bodies.set(f.raw, t); } items.push({ id: 'n:' + p, type: 'note', src: p, text: t.slice(0, MAX), rev: f.sha, at: f.at, ...(f.raw == null || t.length > MAX ? { cut: 1 } : {}) }); }
    for (const [id, d] of Object.entries(box)) items.push({ ...d, id });
  }
  const draw = () => { build(); tell(); }, newId = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  function save(d, id = newId()) {
    if (id === 'vault') { mem.set('name', d.text || null); draw(); return id; } const was = done.get(id);
    if (d) box[id] = JSON.parse(J(d)); else delete box[id];
    if (was) { done.delete(id); for (const i of was.next) delete box[i]; if (was.changes.length) undone.push({ id: newId(), type: 'undo', kind: 'undo', file: was.file, changes: was.changes, at: Date.now() }); if (d) { delete box[id]; box[newId()] = { ...JSON.parse(J(d)), at: Date.now() + 1 }; } }   // it had already gone in, so taking it back is a change of its own
    keep(); draw(); clearTimeout(timer); timer = setTimeout(sync, 350); return id;
  }
  const WHY = { offline: 'No internet right now. Your notes are kept here and go in by themselves.', key: 'GitHub says your key has run out or been deleted. Make a new one below. Your notes are safe here.', denied: 'Your key isn’t allowed to write to the vault. Make a new one below. Your notes are safe here.', gone: 'Can’t find your vault on GitHub with this key. Your notes are safe here.', busy: 'GitHub wants a short break. Your notes are kept here and go in by themselves.', big: 'Your vault is too big for this app to read.', stale: 'Your vault kept changing. Your notes are kept here, and it tries again by itself.' };
  /* sends what is waiting and picks up what changed. Only one tab does it at a time */
  async function sync() {
    if (!Hub.linked) return false; if (busy) { again = true; return busy; }
    const run = async () => {
      const l = [...Object.entries(box).filter(([, d]) => d.type === 'out' && !d.sent && !d.held).map(([id, d]) => ({ ...d, id })), ...undone].sort((a, b) => a.at - b.at), sentAs = new Map(l.map(o => [o.id, J(strip(o))]));
      if (l.length) { const r = await Hub.send(l); settle(r, sentAs); } else await Hub.pull();
      for (const [id, o] of Object.entries(box)) if (o.sent && Hub.files[o.file] && (Hub.files[o.file].raw || '').includes(o.text)) delete box[id];   // sent straight to Obsidian, and now it is in the vault
      seen = Date.now(); mem.set('seen', seen); ready = true; error = code = ''; keep();
    };
    busy = (async () => { let good = true; tell(); try { await (navigator.locks ? navigator.locks.request('the-deep-sync', run) : run()); } catch (e) { good = false; code = e.code || 'server'; error = WHY[code] || 'GitHub didn’t answer properly. Your notes are kept here, and it tries again by itself.'; if (!e.code) console.warn(e); } busy = false; draw(); return good; })();
    const good = await busy; if (again) { again = false; return sync(); } return good;
  }
  function settle({ out, said, moved, shas }, sentAs) {
    for (const { o, at, why, changes } of out) {
      if (o.kind === 'undo') { undone = undone.filter(u => u.id !== o.id); continue; } const now = box[o.id]; if (why) { if (now) box[o.id] = { ...now, held: why }; continue; }
      const rec = { changes, file: at, next: [] }; delete box[o.id];
      if (!now) { if (changes.length) undone.push({ id: newId(), type: 'undo', kind: 'undo', file: at, changes, at: Date.now() }); done.set(o.id, { ...rec, changes: [] }); continue; }   // taken back while it was on its way
      if (J(now) !== sentAs.get(o.id)) {   // changed while it was on its way: the difference goes next
        const put = d => { const id = newId(); box[id] = { type: 'out', at: Date.now(), ...d }; rec.next.push(id); };
        if (o.kind !== 'move' && now.text !== o.text) put({ kind: 'edit', file: at, text: now.text, rev: shas[at] }); if (o.kind === 'move' ? now.to !== o.to : now.file !== o.file) put({ kind: 'move', file: at, to: now.to || now.file, text: '' });
      }
      done.set(o.id, rec); if (done.size > 40) done.delete(done.keys().next().value);
    }
    for (const [id, d] of Object.entries(box)) { if (sentAs.has(id) || d.type !== 'out') continue; const f = moved.get(d.file); if (f) box[id] = { ...d, file: f }; }
    keep(); said.forEach(m => news(m));
  }
  async function start(onChange, onNews) {
    tell = onChange; news = onNews; ready = !!Hub.head || !Hub.linked; draw(); navigator.storage?.persist?.().catch(() => {}); let last = 0; const look = () => { if (document.hidden || !Hub.linked || Date.now() - last < 2000) return; last = Date.now(); sync(); };
    addEventListener('online', look); document.addEventListener('visibilitychange', look); addEventListener('pageshow', look); setInterval(look, 60000); setInterval(() => { if (code && code !== 'key' && code !== 'denied') look(); }, 20000); look();
    addEventListener('storage', e => { if (e.key === own + 'unsent' || e.key === own + 'undo') { try { box = JSON.parse(mem.get('unsent')) || {}; undone = JSON.parse(mem.get('undo')) || []; } catch {} draw(); } });
  }
  async function connect(k, name) { await Hub.connect(k, name); if (!mem.get('name')) mem.set('name', Hub.repo.split('/')[1]); error = code = ''; return sync(); }
  const forget = () => { Hub.forget(); error = code = ''; draw(); };
  /* ---- paths ---- */
  const { dirOf, baseOf, isFront } = Paths, dirName = d => d || 'Loose';
  const outs = () => of('out').sort((a, b) => a.at - b.at), waiting = () => outs().filter(o => !o.sent), moves = () => new Map(outs().filter(o => o.kind === 'move').map(o => [o.file, o.to]));
  const at = o => o.kind === 'move' ? o.to : moves().get(o.file) || o.file, from = f => { for (const [a, b] of moves()) if (b === f) return a; return f; };
  const all = () => { const m = moves(); return [...new Set([...(get('v_tree')?.files || START), ...outs().filter(o => o.kind !== 'move').map(o => o.file)].map(f => m.get(f) || f))]; };
  const files = () => all().filter(f => !isFront(f)), dirs = () => [...new Set(all().map(dirOf))].filter(d => d || files().some(f => !dirOf(f))).sort((a, b) => (a === '') - (b === '') || (b === 'Inbox') - (a === 'Inbox') || a.localeCompare(b));
  const copyOf = f => of('note').find(i => i.src === from(f)), forFile = f => outs().filter(o => at(o) === f), edit = f => waiting().find(o => o.kind === 'edit' && at(o) === f);
  const when = f => { const w = outs().find(o => o.kind === 'new' && at(o) === f); return w ? w.at : copyOf(f)?.at || 0; };
  /* the words of a note as they will be after the next sync, without anything still being added */
  const body = f => { const e = edit(f), n = copyOf(f), w = outs().find(o => o.kind === 'new' && at(o) === f); return (e ? e.text : n ? n.text : w ? w.text : '').trim(); };
  const canEdit = f => { const n = copyOf(f); return !!n?.rev && !n.cut && !n.part; };
  const clean = s => s.replace(/[\\/:*?"<>|#^[\]\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 80).trim();
  const nameFrom = x => { const l = clean((x.trim().split('\n').find(s => clean(s)) || '').replace(/^\s*(#+|[-*]|\d+\.)\s+/, '')); if (l.length <= 52) return l; const c = l.slice(0, 52), i = c.lastIndexOf(' '); return c.slice(0, i > 20 ? i : 52).replace(/[\s,;:.(–-]+$/, ''); };
  const free = (d, n) => { const have = new Set(all().map(f => f.toLowerCase())); let f, i = 1; do f = (d ? d + '/' : '') + n + (i > 1 ? ' ' + i : '') + '.md'; while (have.has(f.toLowerCase()) && ++i); return f; };
  const RESERVED = /^(claude|readme|home)$/i;
  /* ---- the things you can do. Each returns how to take it back ---- */
  function write({ name, text, dir, sent }) { let n = clean(name || '') || nameFrom(text) || 'Note'; if (!dir && RESERVED.test(n) || dir && n.toLowerCase() === dir.toLowerCase()) n += ' note'; const file = free(dir, n), id = save({ type: 'out', kind: 'new', file, text: text.trim() || '# ' + n, at: Date.now(), ...(sent ? { sent: Date.now() } : {}) }); return { id, file, undo: () => save(0, id) }; }
  function add(file, text) { const id = save({ type: 'out', kind: 'add', file, text: text.trim(), at: Date.now() }); return () => save(0, id); }
  function change(file, text, rev) { const w = waiting().find(o => o.kind === 'new' && at(o) === file); const o = w || edit(file), was = o && strip(o), id = save(o ? { ...was, held: undefined, text: text.trim(), at: w ? o.at : Date.now() } : { type: 'out', kind: 'edit', file, text: text.trim(), rev: rev || copyOf(file).rev, at: Date.now() }, o?.id); return () => save(was || 0, id); }
  function move(file, dir) { const to = free(dir, baseOf(file)), old = outs(), w = old.find(o => o.kind === 'move' && o.to === file), mk = old.find(o => o.kind === 'new' && o.file === file && !o.sent), was = old.map(o => [o.id, strip(o)]); let made = null;
    if (mk) { for (const o of old) if (o.file === file) save({ ...strip(o), file: to }, o.id); } else if (w) save(to === w.file ? 0 : { ...strip(w), to }, w.id); else made = save({ type: 'out', kind: 'move', file, to, text: '', at: Date.now() });
    const real = w && dirOf(w.file) === dir ? null : to; if (w && real === null) { save(0, w.id); } return { file: real || w.file, undo() { if (made) return save(0, made); for (const [id, d] of was) if (JSON.stringify(strip(get(id) || {})) !== JSON.stringify(d)) save(d, id); } }; }
  function project(name, text) { const n = clean(name), id = save({ type: 'out', kind: 'project', file: n + '/' + n + '.md', text: text.trim(), at: Date.now() }); return { dir: n, undo: () => save(0, id) }; }
  const projectProblem = n => { n = clean(n); return !n ? 'Give it a name' : all().some(f => f.toLowerCase().startsWith(n.toLowerCase() + '/')) ? 'You already have a project called ' + n : ''; };
  const drop = o => { const d = strip(o), id = o.id; save(0, id); return () => save(d, id); };
  /* ---- links that open Obsidian itself ---- */
  const vaultName = () => get('vault')?.text ?? 'vault', q = (go, o) => 'obsidian://' + go + '?' + Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const openUrl = f => q('open', { vault: vaultName(), file: f && f.replace(/\.md$/, '') }), putUrl = (f, x) => q('new', { vault: vaultName(), file: f.replace(/\.md$/, ''), content: x });
  return { start, save, sync, connect, forget, get, of, files, dirs, all, dirOf, baseOf, dirName, isFront, outs, waiting, at, copyOf, forFile, edit, when, body, canEdit, clean, nameFrom, free, write, add, change, move, project, projectProblem, drop, openUrl, putUrl, vaultName, get ready() { return ready; }, get error() { return error; }, get code() { return code; }, get busy() { return !!busy; }, get linked() { return Hub.linked; }, get repo() { return Hub.repo; }, get last() { return seen; }, get undos() { return undone.length; } };
})();
