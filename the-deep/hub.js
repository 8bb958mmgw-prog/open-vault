/* Talks to the private vault on GitHub, straight from this device, with the key you pasted in. No server in between and no Claude.
   The key only ever goes to api.github.com. Every change is one commit on top of what is there: never forced, so the phone's own changes are safe. */
const own = 'the-deep-', mem = {
  get(k) { try { return localStorage.getItem(own + k); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(own + k) : localStorage.setItem(own + k, v); return true; } catch { if (k !== 'copy') try { localStorage.removeItem(own + 'copy'); localStorage.setItem(own + k, v); return true; } catch {} return false; } }   // if it is ever full, the copy of the vault goes first, never your notes
};
const Paths = (() => {
  const dirOf = p => p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '', baseOf = p => p.slice(p.lastIndexOf('/') + 1).replace(/\.md$/, ''), isFront = p => p === 'Home.md' || !!dirOf(p) && dirOf(p).split('/').pop() === baseOf(p);
  const norm = p => { const o = []; for (const s of p.split('/')) if (s === '..' && o.length && o[o.length - 1] !== '..') o.pop(); else if (s && s !== '.') o.push(s); return o.join('/'); };
  const rel = (from, to) => { const a = from ? from.split('/') : [], b = to.split('/'); let i = 0; while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++; return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/'); };
  const split = t => { const m = /^\uFEFF?---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/.exec(t); return m ? [m[0], t.slice(m[0].length)] : ['', t]; };
  const OURS = new Set(['CLAUDE.md', 'README.md']), ok = f => typeof f === 'string' && f.length < 240 && /\.md$/.test(f) && !OURS.has(f) && !/[\\:*?"<>|#^[\]\u0000-\u001f]/.test(f) && f.split('/').every(s => s && s.trim() === s && !s.startsWith('.'));
  const seen = f => /\.md$/.test(f) && !OURS.has(f) && f.split('/').every(s => s !== '_fit' && !s.startsWith('.'));
  return { dirOf, baseOf, isFront, norm, rel, split, ok, seen };
})();

/* ---- putting one waiting thing into the vault. F is the vault: Map of path to text. Nothing here touches the network ---- */
const Filing = (() => {
  const { dirOf, baseOf, isFront, norm, rel, split, ok } = Paths;
  const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}|\bsk-[A-Za-z0-9_-]{24,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{35}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\./;
  const sha = async t => { const b = new TextEncoder().encode(t), h = new TextEncoder().encode('blob ' + b.length + '\0'), a = new Uint8Array(h.length + b.length); a.set(h); a.set(b, h.length); return [...new Uint8Array(await crypto.subtle.digest('SHA-1', a))].map(x => x.toString(16).padStart(2, '0')).join(''); };
  const free = (F, f) => { const all = new Set([...F.keys(), ...(F.big || [])].map(x => x.toLowerCase())); let g = f, i = 1; while (all.has(g.toLowerCase())) g = f.replace(/\.md$/, ` ${++i}.md`); return g; };
  const link = (from, to) => { const r = rel(dirOf(from), to); return /[\s()]/.test(r) ? `<${r}>` : r; }, frontOf = d => d ? `${d}/${d.split('/').pop()}.md` : 'Home.md';
  function addLink(F, f) {
    const ix = frontOf(isFront(f) ? dirOf(dirOf(f)) : dirOf(f)); if (!F.has(ix) || ix === f) return; const t = F.get(ix), l = link(ix, f); if (t.includes(`](${l})`) || t.includes(`[[${baseOf(f)}]]`)) return;
    const row = `- [${baseOf(f)}](${l})`, L = t.split('\n'); let at = -1; L.forEach((x, i) => { if (/^- \[/.test(x)) at = i; });
    if (at >= 0) L.splice(at + 1, 0, row); else { const b = L.findIndex(x => /^Back to \[/.test(x)); if (b >= 0) L.splice(b, 0, row, ''); else L.push(row, ''); } F.set(ix, L.join('\n'));
  }
  const dropLink = (F, ix, f) => { if (!F.has(ix)) return; const l = link(ix, f); F.set(ix, F.get(ix).split('\n').filter(x => !(/^- \[/.test(x) && x.includes(`](${l})`))).join('\n')); };
  function relink(F, from, to) {
    for (const [f, t] of [...F]) { const here = f === to ? from : f; const n = t.replace(/\]\((<[^>\n]+>|[^)\s]+)\)/g, (m, raw) => { const u = raw.replace(/^<|>$/g, ''); if (/^[a-z]+:|^#|^\//i.test(u)) return m; let [p, h] = u.split('#'); try { p = decodeURI(p); } catch {} if (!/\.md$/.test(p)) return m; const full = norm(dirOf(here) + '/' + p), dest = full === from ? to : full; if (dest === full && here === f) return m; return `](${link(f, dest)}${h ? '#' + h : ''})`; }); if (n !== t) F.set(f, n); }
  }
  /* returns { why } if it can't go in, or { at: where it ended up } */
  async function one(F, o, moved, say) {
    if (o.kind === 'undo') {
      const main = o.changes.filter(([p]) => !isFront(p) || p === o.file); if (main.some(([p, , after]) => (F.get(p) ?? null) !== after)) { say.push('It changed in Obsidian first, so it was left alone.'); return {}; }
      for (const [p, before, after] of o.changes) { const now = F.get(p) ?? null; if (now === after) before == null ? F.delete(p) : F.set(p, before); else if (now != null && after != null) { const had = new Set((before || '').split('\n')), put = new Set(after.split('\n').filter(l => /^- \[/.test(l) && !had.has(l))); F.set(p, now.split('\n').filter(l => !put.has(l)).join('\n')); } }
      return {};
    }
    const f = moved.get(o.file) || o.file, d = new Date(o.at || Date.now()), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'), text = String(o.text ?? '').replace(/\r\n/g, '\n').trim();
    if (!ok(f) || o.to && !ok(o.to)) return { why: 'the name can’t be used in Obsidian' }; if (SECRET.test(text)) return { why: 'it looks like it has a key or password in it' };
    const fresh = (g, body) => { g = free(F, g); F.set(g, `---\ncreated: ${day}\nsource: the-deep\n---\n${body}\n`); addLink(F, g); if (g !== o.file) moved.set(o.file, g); return { at: g }; };
    if (o.kind === 'new') return fresh(f, text);
    if (o.kind === 'add') { if (!F.has(f)) return fresh(f, text); const t = F.get(f).replace(/\s+$/, ''); F.set(f, (t ? t + '\n\n' : '') + text + '\n'); const w = F.was?.get(f); if (w) w.adds.push(text); return { at: f }; }
    if (o.kind === 'edit') {
      if (!F.has(f)) return fresh(f, text); const now = F.get(f), [head, body] = split(now), w = F.was?.get(f); if (w && w.sha === o.rev) { F.set(f, head + [text, ...w.adds].join('\n\n') + '\n'); return { at: f }; } if (await sha(now) === o.rev) { F.set(f, head + text + '\n'); return { at: f }; }
      if (body.trim() !== text) { const m = moved.get(o.file), r = fresh(f.replace(/\.md$/, ' (from The deep).md'), text); m ? moved.set(o.file, m) : moved.delete(o.file); say.push('You changed that note in Obsidian too, so both versions are kept.'); return r; } return { at: f };
    }
    if (o.kind === 'move') { if (!F.has(f)) return { why: 'the note is no longer in the vault' }; if (isFront(f)) return { why: 'front pages stay where they are' }; const t = F.get(f); dropLink(F, frontOf(dirOf(f)), f); F.delete(f); const to = free(F, o.to); F.set(to, t); relink(F, f, to); addLink(F, to); if (F.was?.has(f)) { F.was.set(to, F.was.get(f)); F.was.delete(f); } moved.set(o.file, to); moved.set(o.to, to); return { at: to }; }
    if (o.kind === 'project') { if (!F.has(f)) { F.set(f, `---\ntags: [moc]\n---\n# ${baseOf(f)}\n\n${text ? text + '\n\n' : ''}Back to [Home](${link(f, 'Home.md')})\n`); addLink(F, f); } return { at: f }; }
    return { why: 'this app doesn’t know that kind of change' };
  }
  return { one, sha, SECRET };
})();

const Hub = (() => {
  let key = mem.get('key'), at = null, S = { head: '', files: {} };   // S: the vault as last seen. files: path to { sha, raw, at }
  try { at = JSON.parse(mem.get('repo')); } catch {} try { const c = JSON.parse(mem.get('copy')); if (c?.files && key) S = c; } catch {}
  const keep = () => mem.set('copy', JSON.stringify(S)), fail = (code, m) => Object.assign(new Error(m || code), { code });
  async function call(path, body, method = body ? 'POST' : 'GET', k = key) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000); let r, j;
    try { r = await fetch('https://api.github.com' + path, { method, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal, headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + k, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }); j = await r.json().catch(() => null); } catch { throw fail('offline'); } finally { clearTimeout(t); }
    if (r.ok && j) return j; const s = r.status; throw fail(s === 401 ? 'key' : s === 429 || s === 403 && /rate limit|abuse/i.test(j?.message || '') ? 'busy' : s === 403 ? 'denied' : s === 404 ? 'gone' : s === 409 || s === 422 ? 'stale' : 'server', j?.message);
  }
  const R = () => '/repos/' + at.repo, enc = p => p.split('/').map(encodeURIComponent).join('/');
  const pool = async (l, f, n = 6) => { const q = l.slice(); await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); };
  /* checks a key before keeping it: is it the safe kind, can it see the vault, can it write */
  async function connect(k, name) {
    k = k.replace(/\s+/g, ''); name = name.trim().replace(/^.*\//, '') || 'vault';
    if (/^gh[pousr]_/.test(k)) throw fail('bad', 'That’s the older kind of key, which opens everything on your GitHub. Make a “fine-grained” one with the link above.'); if (!/^github_pat_\w{20,}$/.test(k)) throw fail('bad', 'That doesn’t look like a GitHub key. It starts with github_pat_');
    const me = await call('/user', null, 'GET', k); let r; try { r = await call('/repos/' + me.login + '/' + encodeURIComponent(name), null, 'GET', k); } catch (e) { throw e.code === 'gone' ? fail('bad', 'This key can’t see “' + name + '”. When you make it, choose “Only select repositories” and pick your vault.') : e; }
    if (!r.private) throw fail('bad', 'That repository is public, so anyone could read your notes. Make it private on GitHub first.');
    try { await call('/repos/' + r.full_name + '/git/blobs', { content: 'The deep', encoding: 'utf-8' }, 'POST', k); } catch (e) { throw e.code === 'denied' || e.code === 'gone' ? fail('bad', 'This key can read your vault but not write to it. Set Contents to “Read and write”.') : e; }
    if (at?.repo !== r.full_name) S = { head: '', files: {} }; key = k; at = { repo: r.full_name, branch: r.default_branch }; if (!mem.set('key', k) || !mem.set('repo', JSON.stringify(at))) throw fail('bad', 'This browser won’t let the page remember anything. Turn off private browsing and try again.');
  }
  function forget() { key = at = null; S = { head: '', files: {} }; for (const k of ['key', 'repo', 'copy']) mem.set(k, null); }
  const text = b => new TextDecoder('utf-8', { ignoreBOM: true }).decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function pull() {
    const head = (await call(R() + '/git/ref/heads/' + enc(at.branch))).object.sha; if (head === S.head) return false;
    const c = await call(R() + '/git/commits/' + head), tree = await call(R() + '/git/trees/' + c.tree.sha + '?recursive=1'); if (tree.truncated) throw fail('big');
    const files = {}, bySha = new Map(Object.values(S.files).map(x => [x.sha, x])), get = []; for (const t of tree.tree) if (t.type === 'blob' && Paths.seen(t.path)) { const o = S.files[t.path]; if (o?.sha === t.sha) files[t.path] = o; else { files[t.path] = { sha: t.sha, raw: bySha.get(t.sha)?.raw, at: 0, big: t.size > 9e5 }; get.push(t.path); } }
    await pool(get, async p => { const f = files[p]; if (f.big) f.raw = null; else if (f.raw == null) f.raw = text((await call(R() + '/git/blobs/' + f.sha)).content); if (!Paths.isFront(p) && get.length < 500) f.at = Date.parse((await call(R() + '/commits?per_page=1&sha=' + head + '&path=' + encodeURIComponent(p)))[0]?.commit.committer.date) || 0; });
    S = { head, tree: c.tree.sha, files }; keep(); return true;
  }
  /* files everything in l and pushes it as one commit. If the phone got in first, it starts again on top of that */
  async function send(l) {
    for (let go = 0; ; go++) {
      await pull(); const tried = new Set(JSON.parse(mem.get('tried') || '[]')), out = [], said = []; let past = new Set();
      if (l.some(o => tried.has(o.id))) past = new Set((await call(R() + '/commits?per_page=100&sha=' + S.head)).flatMap(c => [...c.commit.message.matchAll(/^Deep-Item: (\S+)$/gm)].map(m => m[1])));
      const F = new Map(Object.entries(S.files).filter(([, f]) => f.raw != null).map(([p, f]) => [p, f.raw])), big = new Set(Object.keys(S.files).filter(p => S.files[p].raw == null)), start = new Map(F), moved = new Map(); F.big = big; F.was = new Map([...F.keys()].map(p => [p, { sha: S.files[p].sha, adds: [] }]));   // so changing a note and adding to it in one go don't look like a clash
      for (const o of l) {
        if (past.has(o.id)) { out.push({ o, at: o.to || o.file, changes: [] }); continue; } if (big.has(o.file)) { out.push({ o, why: 'the note is too long for this app' }); continue; }
        const was = new Map(F), r = await Filing.one(F, o, moved, said); if (r.why) { out.push({ o, why: r.why }); continue; }
        const changes = []; for (const p of new Set([...was.keys(), ...F.keys()])) if (was.get(p) !== F.get(p)) changes.push([p, was.get(p) ?? null, F.get(p) ?? null]); out.push({ o, at: r.at, changes });
      }
      const put = [...new Set([...start.keys(), ...F.keys()])].filter(p => start.get(p) !== F.get(p)); if (put.some(p => !Paths.seen(p) || big.has(p))) throw fail('server');
      if (put.length) {
        const ids = out.filter(x => !x.why && !past.has(x.o.id)).map(x => x.o.id);
        try {
          const tree = await call(R() + '/git/trees', { base_tree: S.tree, tree: put.map(p => F.has(p) ? { path: p, mode: '100644', type: 'blob', content: F.get(p) } : { path: p, mode: '100644', type: 'blob', sha: null }) });
          const c = await call(R() + '/git/commits', { message: 'Add notes written in The deep\n\n' + ids.map(i => 'Deep-Item: ' + i).join('\n'), tree: tree.sha, parents: [S.head] });
          mem.set('tried', JSON.stringify([...new Set([...tried, ...ids])].slice(-200))); await call(R() + '/git/refs/heads/' + enc(at.branch), { sha: c.sha, force: false }, 'PATCH');
          const files = { ...S.files }; for (const p of put) if (F.has(p)) files[p] = { raw: F.get(p), sha: await Filing.sha(F.get(p)), at: Paths.isFront(p) ? 0 : S.files[p]?.at && !out.some(x => x.at === p) ? S.files[p].at : Date.now() }; else delete files[p]; S = { head: c.sha, tree: tree.sha, files }; keep();
        } catch (e) { if (e.code === 'stale' && go < 4) { await new Promise(r => setTimeout(r, 250 * 2 ** go)); continue; } throw e; }
      }
      const shas = {}; for (const x of out) if (x.at && S.files[x.at]) shas[x.at] = S.files[x.at].sha; return { out, said, moved, shas };
    }
  }
  return { connect, forget, pull, send, get linked() { return !!key && !!at; }, get repo() { return at?.repo || ''; }, get files() { return S.files; }, get head() { return S.head; } };
})();
