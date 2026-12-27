/* Which jellyfish belongs to which project, and how one swims on a flat page.
   The animals are painted once by bake/ and live in art/. Here a painting is cut into thin rows and each row is moved, so the hard edges stay hard. */
const Jelly = (() => {
  const KIND = {
    lion: { name: 'Lion’s mane jellyfish', latin: 'Cyanea capillata', fact: 'Bell up to 2 m across. That’s a diver next to it.', flag: '#b0371f', diver: 1 },
    moon: { name: 'Moon jellyfish', latin: 'Aurelia aurita', fact: 'The four horseshoes are what it breeds with, seen straight through it.', flag: '#1b6a94' },
    crystal: { name: 'Crystal jelly', latin: 'Aequorea victoria', fact: 'Its green glow is what labs now use to light up living cells.', flag: '#22705f' },
    phantom: { name: 'Giant phantom jelly', latin: 'Stygiomedusa gigantea', fact: 'Four arms like bedsheets, over ten metres long. No tentacles at all.', flag: '#7a2440' },
    compass: { name: 'Compass jellyfish', latin: 'Chrysaora hysoscella', fact: 'Named for the brown marks, laid out like a compass card.', flag: '#7c5f22' },
    egg: { name: 'Fried egg jellyfish', latin: 'Cotylorhiza tuberculata', fact: 'Mediterranean. Young fish hide between its arms.', flag: '#8f5a14' },
    mauve: { name: 'Mauve stinger', latin: 'Pelagia noctiluca', fact: 'Its Latin name means night light. It glows when something bumps it.', flag: '#7b3a8c' },
    atolla: { name: 'Atolla jellyfish', latin: 'Atolla wyvillei', fact: 'When something grabs it, it spins blue light to call in something bigger.', flag: '#8a2740' },
    nettle: { name: 'Pacific sea nettle', latin: 'Chrysaora fuscescens', fact: 'Twenty-four maroon tentacles, and it never stops swimming.', flag: '#96501c' },
    blue: { name: 'Blue jellyfish', latin: 'Cyanea lamarckii', fact: 'The lion’s mane’s small blue cousin.', flag: '#3b3487' }
  }; for (const k in KIND) KIND[k].key = k;
  const PINNED = { ideas: 'lion', study: 'moon', poe2: 'phantom', inbox: 'crystal', '': 'compass' }, POOL = ['egg', 'mauve', 'blue', 'atolla', 'nettle', 'compass'];
  const hash = s => { let h = 2166136261; for (const c of s.toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
  let given = {}; const guess = d => { const n = POOL.length - 1, i = hash(d) % n, l = [...POOL.slice(0, n).map((_, k) => POOL[(i + k) % n]), POOL[n]], used = Object.values(given); return l.find(k => !used.includes(k)) || l[0]; };
  /* a project keeps its animal for good, so what was dealt before comes first */
  function deal(dirs, kept = {}) { given = {}; const mine = dirs.filter(d => !(d.toLowerCase() in PINNED)); for (const d of mine) if (POOL.includes(kept[d])) given[d] = kept[d]; for (const d of mine) given[d] ??= guess(d); return given; }
  const of = d => KIND[PINNED[(d || '').toLowerCase()] || given[d] || guess(d)];
  const url = n => window.ART_DATA?.[n] || 'art/' + n + '.webp', pics = {};
  const pic = n => pics[n] ??= (() => { const i = new Image(); i.decoding = 'async'; i.ok = new Promise(r => { i.onload = () => r(i); i.onerror = () => { delete pics[n]; r(null); }; }); i.src = url(n); return i; })();
  /* a beat: quick squeeze, slow opening */
  const beat = t => { t -= Math.floor(t); return t < .28 ? Math.sin(t / .28 * 1.5708) : Math.pow(Math.cos((t - .28) / .72 * 1.5708), 1.6); };
  function swim(g, key, x, y, r, t, seed = 0, still) {
    const i = pic('j-' + key), b = JELLY_BOX[key]; if (!i.complete || !i.naturalWidth) return false; const H = b[3] * r, top = b[1] * r, dpr = g.getTransform().a, n = Math.max(24, Math.min(220, Math.round(H * dpr / 3))), sh = i.naturalHeight / n, T = still ? 0 : t;
    for (let k = 0; k < n; k++) { const v = (top + (k + .5) / n * H) / r, w = Math.max(0, v), c = still ? 0 : beat(T * .42 + seed - w * .16), sq = 1 - .10 * c * Math.min(1, Math.max(0, v + .75)) * (1 + w * .1), dx = still ? 0 : (Math.sin(T * 1.05 - v * 1.25 + seed * 9) * .075 * w + Math.sin(T * .4 + seed * 5) * .05 * w) * r, dy = (v < .1 ? -c * .07 * (1 - Math.max(0, v) * 8) * Math.max(0, -v + .2) : c * .06 * Math.min(1, w)) * r; g.drawImage(i, 0, k * sh, i.naturalWidth, Math.min(sh * 1.25, i.naturalHeight - k * sh), x + b[0] * r * sq + dx, y + v * r - H / n / 2 + dy, b[2] * r * sq, H / n * 1.3); }
    return true;
  }
  return { KIND, of, deal, hash, pic, url, swim, beat };
})();
