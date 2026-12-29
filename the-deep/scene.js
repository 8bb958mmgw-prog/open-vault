/* The main screen: a boat, the sea, and what lives under it.
   Everything is a painted cut-out from art/, placed in a world 390 wide and 844 tall, then bent by a small shader so it moves without going soft. */
const Deep = (() => {
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, TAU = 6.28318;
  const VS = `#version 300 es
  in vec2 a;uniform vec4 rect,p1,p2,uv;uniform vec3 cam;uniform vec2 R;uniform int mode;uniform float T;out vec2 v;
  float beat(float t){t=fract(t);return t<.28?sin(t/.28*1.5708):pow(cos((t-.28)/.72*1.5708),1.6);}
  void main(){v=uv.xy+a*uv.zw;vec2 p=rect.xy+a*rect.zw;
   if(mode==1){float w=(p.y-p1.y)/p1.z,d=max(0.,w),c=beat(T*.42+p1.w-d*.16);p.x=p1.x+(p.x-p1.x)*(1.-.10*c*clamp(w+.75,0.,1.)*(1.+d*.1))+p1.z*(sin(T*1.05-w*1.25+p1.w*9.)*.075*d+sin(T*.4+p1.w*5.)*.05*d+p2.x*d*d*.05);p.y+=p1.z*(w<.1?-c*.07*max(0.,.2-w):c*.06*min(1.,d));}
   if(mode==2){vec2 q=p-p1.xy;float e=exp(-dot(q,q)/(p1.z*p1.z))*p1.w,s=sin(e),k=cos(e);p=p1.xy+vec2(q.x*k-q.y*s,q.x*s+q.y*k);float h=clamp((700.-p.y)/330.,0.,1.);h*=h;p.x+=h*(p2.z*sin(T*.62+p2.w+h*1.8)+p2.x);p.y+=h*(p2.z*.45*sin(T*.5+p2.w*2.)+p2.y);}
   if(mode==3)p.y+=(sin(p.x*.031+T*1.25)*1.25+sin(p.x*.083-T*.9)*.6)*p1.x;
   if(mode==4){vec2 q=(p-p1.xy)*p2.zw;float s=sin(p1.z),k=cos(p1.z);p=p1.xy+vec2(q.x*k-q.y*s,q.x*s+q.y*k)+p2.xy;}
   vec2 z=(p*cam.z+cam.xy)/R*2.-1.;gl_Position=vec4(z.x,-z.y,0.,1.);}`;
  const FS = `#version 300 es
  precision highp float;in vec2 v;uniform sampler2D t;uniform vec4 tint;out vec4 o;void main(){vec4 c=texture(t,v);o=vec4(c.rgb*tint.rgb,c.a)*tint.a;}`;
  const CV = `#version 300 es
  in vec2 p;in vec4 c;uniform vec3 cam;uniform vec2 R;out vec4 k;void main(){k=c;vec2 z=(p*cam.z+cam.xy)/R*2.-1.;gl_Position=vec4(z.x,-z.y,0.,1.);}`;
  const CF = `#version 300 es
  precision highp float;in vec4 k;out vec4 o;void main(){o=vec4(k.rgb*k.a,k.a);}`;
  const GF = `#version 300 es
  precision highp float;in vec2 v;uniform vec4 tint;out vec4 o;void main(){vec2 q=v*2.-1.;float r=length(q),a=max(0.,1.-r);o=vec4(tint.rgb*tint.a*(a*a*.75+a*a*a*a*.6),0.);}`;

  const AV = `#version 300 es
  in vec2 p,q;in vec3 l;uniform vec3 cam;uniform vec2 R;out vec2 v;out vec3 k;void main(){v=q;k=l;vec2 z=(p*cam.z+cam.xy)/R*2.-1.;gl_Position=vec4(z.x,-z.y,0.,1.);}`;
  const AF = `#version 300 es
  precision highp float;in vec2 v;in vec3 k;uniform sampler2D t;out vec4 o;void main(){vec4 c=texture(t,v);o=vec4(c.rgb*k,c.a);}`;

  let gl, g2, cvs, P = {}, B = {}, W = 0, H = 0, D = 1, Q = 1, hooks = {}, T = 0, last = 0, slow = 0, raf = 0, force = 0, still = false, paused = false, view = 'write', lost = false, ready = false, tick = 0;
  const cam = { x: 0, y: 0, s: 1, wide: false, dy: 0, shake: 0 }, TX = {};
  const st = { n: null, look: [0, 0], to: [0, 0], sac: 0, lid: 0, blink: 0, next: 4, dil: 1, typing: 0, caret: 0, px: 0, py: 0, touch: 0, down: null, pokes: 0, pokeT: 0, ink: 9, gulp: 9, wake: 0, wakeTo: 0, start: 0 };
  let stage = 1, old = 0, morph = 1, jl = [], drop = null, snow = [], bub = [], grab = 0; const rope = { a: -.081, v: 0 };
  const TIP = [276, 95.9], LEN = 222, IRIS = [179.4, 447.6], EYE = [172, 452];
  const STAGES = [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100], pickStage = n => STAGES.filter(s => s <= Math.max(1, n)).pop();
  const armFile = (k, n) => k === 'L' ? 'L' + [1, 90, 100].filter(s => s <= n).pop() : 'R' + [1, 30, 60, 80, 90, 100].filter(s => s <= n).pop();
  /* the small eyes, so each can blink by itself: x, y, half width, tilt, notes it takes */
  const EYES = [[236, 389, 13, .28, 5], [146, 552, 17, -.1, 15], [276, 446, 10, 1.1, 10], [74, 520, 11, .5, 20], [214, 545, 12, .15, 25], [188, 374, 9, .1, 40], [104, 566, 9, -.3, 50], [182, 585, 10, .2, 50], [262, 407, 7, .6, 70], [252, 577, 8, -.2, 80], [60, 555, 6, .2, 90], [118, 590, 7, 0, 70], [221, 580, 5, 0, 90]];
  const depth = n => n <= 0 ? 200 : Math.round((200 + 10735 * Math.pow(Math.min(n, 60) / 60, .8)) / (n >= 60 ? 1 : 10)) * (n >= 60 ? 1 : 10);

  /* ---- graphics card ---- */
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u, a: n => gl.getAttribLocation(p, n) }; };
  function setup() {
    P = { tex: prog(VS, FS), col: prog(CV, CF), glow: prog(VS, GF), arm: prog(AV, AF) }; const N = 26, M = 40, v = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) v.push(i / N, j / M); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    B = { n: ix.length, v: gl.createBuffer(), i: gl.createBuffer(), c: gl.createBuffer(), grid: gl.createVertexArray(), col: gl.createVertexArray(), r: gl.createBuffer(), arm: gl.createVertexArray() };
    gl.bindVertexArray(B.grid); gl.bindBuffer(gl.ARRAY_BUFFER, B.v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); for (const k of ['tex', 'glow']) { const a = P[k].a('a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(B.col); gl.bindBuffer(gl.ARRAY_BUFFER, B.c); const p = P.col.a('p'), c = P.col.a('c'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 24, 8); gl.bindVertexArray(null);
    gl.bindVertexArray(B.arm); gl.bindBuffer(gl.ARRAY_BUFFER, B.r); [['p', 2, 0], ['q', 2, 8], ['l', 3, 16]].forEach(([n, c, o]) => { const a = P.arm.a(n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c, gl.FLOAT, false, 28, o); }); gl.bindVertexArray(null);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const k in TX) TX[k].t = null;
  }
  /* a painting: starts loading the first time it is asked for */
  function art(n) { const x = TX[n] ??= { i: Jelly.pic(n), t: null }; if (x.t) return x; if (!x.i.complete || !x.i.naturalWidth) { x.i.ok.then(i => { if (!i) delete TX[n]; wake(); }); return null; } if (gl) { x.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x.i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); } else x.t = 1; return x; }
  const free = n => { const x = TX[n]; if (x) { if (gl && x.t) gl.deleteTexture(x.t); delete TX[n]; } };
  const F0 = [0, 0, 0, 0], ONE = [1, 1, 1, 1];
  function spr(n, { rect = ART[n], mode = 0, p1 = F0, p2 = F0, tint = ONE, dy = 0, uv = [0, 0, 1, 1] } = {}) {
    const x = art(n); if (!x) return false; const r = [rect[0], rect[1] + dy, rect[2], rect[3]];
    if (!gl) { g2.globalAlpha = tint[3]; g2.drawImage(x.i, r[0] * cam.s + cam.x, r[1] * cam.s + cam.y, r[2] * cam.s, r[3] * cam.s); g2.globalAlpha = 1; return true; }
    const p = P.tex, u = p.u; gl.useProgram(p.p); gl.bindVertexArray(B.grid); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(u.t, 0); common(u, r, mode, p1, p2, tint, uv); gl.drawElements(gl.TRIANGLES, B.n, gl.UNSIGNED_SHORT, 0); return true;
  }
  function common(u, r, mode, p1, p2, tint, uv) { gl.uniform4fv(u.rect, r); gl.uniform1i(u.mode, mode); gl.uniform4fv(u.p1, p1); gl.uniform4fv(u.p2, p2); gl.uniform4fv(u.tint, tint); gl.uniform4fv(u.uv, uv); gl.uniform3f(u.cam, cam.x + cam.sx, cam.y + cam.sy, cam.s); gl.uniform2f(u.R, W, H); gl.uniform1f(u.T, T); }
  function glow(x, y, r, c, a) { if (!gl) return; gl.useProgram(P.glow.p); gl.bindVertexArray(B.grid); common(P.glow.u, [x - r, y - r, r * 2, r * 2], 0, F0, F0, [...c, a], [0, 0, 1, 1]); gl.blendFunc(gl.ONE, gl.ONE); gl.drawElements(gl.TRIANGLES, B.n, gl.UNSIGNED_SHORT, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
  /* flat shapes, cut fresh every frame */
  let V = []; const C = {}; const rgb = h => C[h] ??= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  function poly(p, h, a = 1) { const c = rgb(h); for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) V.push(q[0], q[1], c[0], c[1], c[2], a); }
  const turn = (p, x, y, r, s = 1) => { const c = Math.cos(r) * s, k = Math.sin(r) * s; return p.map(q => [x + q[0] * c - q[1] * k, y + q[0] * k + q[1] * c]); };
  function line(p, w, h, a = 1) { for (let i = 0; i < p.length - 1; i++) { const [x, y] = p[i], [z, q] = p[i + 1], l = Math.hypot(z - x, q - y) || 1, nx = -(q - y) / l * w / 2, ny = (z - x) / l * w / 2; poly([[x + nx, y + ny], [z + nx, q + ny], [z - nx, q - ny], [x - nx, y - ny]], h, a); } }
  function flush() { if (!V.length) return; if (gl) { gl.useProgram(P.col.p); gl.bindVertexArray(B.col); gl.bindBuffer(gl.ARRAY_BUFFER, B.c); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); gl.uniform3f(P.col.u.cam, cam.x + cam.sx, cam.y + cam.sy, cam.s); gl.uniform2f(P.col.u.R, W, H); gl.drawArrays(gl.TRIANGLES, 0, V.length / 6); } else for (let i = 0; i < V.length; i += 18) { g2.fillStyle = `rgba(${V[i + 2] * 255},${V[i + 3] * 255},${V[i + 4] * 255},${V[i + 5]})`; g2.beginPath(); for (let k = 0; k < 18; k += 6) g2.lineTo(V[i + k] * cam.s + cam.x, V[i + k + 1] * cam.s + cam.y); g2.fill(); } V = []; }

  /* ---- where things go ---- */
  let tallest = 0, seenW = 0, wx = 0;
  /* Installed on an iPad, the page can be told it is shorter than the screen by the clock's strip. How much is missing, or 0 */
  /* iPadOS blurs the top of an installed app, about 70 px down. Everything moves below that, by this much */
  const blur = () => navigator.standalone === true && innerWidth > 720 && innerHeight > 560 ? 38 : 0;
  function short() { if (innerWidth < 721 || !(navigator.standalone || matchMedia('(display-mode: standalone)').matches)) return 0; const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height), g = (innerWidth > innerHeight ? b : a) - innerHeight; return innerWidth === (innerWidth > innerHeight ? a : b) && g > 0 && g <= 60 ? g : 0; }
  function size() {
    if (seenW !== innerWidth) { seenW = innerWidth; tallest = 0; } tallest = Math.max(tallest, innerHeight);  // a keyboard must not squash the sea
    W = innerWidth; const gap = short(); H = W > 720 ? innerHeight + gap : tallest; document.documentElement.style.setProperty('--gap', gap + 'px'); wx = 0; const sky = blur(); document.documentElement.style.setProperty('--sky', sky + 'px'); D = Math.min(devicePixelRatio || 1, 3); cam.wide = W > 720 && W / H >= .72;
    if (cam.wide && H > 560) { const f = W > 1300 ? .61 : .62; cam.s = Math.max(H / 772, W / 1160); cam.x = W * f - 192 * cam.s; cam.y = -Math.min(36, Math.max(0, 844 - H / cam.s)) * cam.s + sky; cam.dy = Math.max(0, (H - cam.y) / cam.s - 692); wx = Math.max(0, cam.x / cam.s - 425 + 6); }
    else if (cam.wide) { const f = W > 1300 ? .61 : .64; cam.s = Math.max(H / 660, W * f / 610, W * (1 - f) / 600); cam.x = W * f - 192 * cam.s; cam.y = -36 * cam.s; cam.dy = 0; }
    else { cam.s = Math.min(H / 844, W / 390); const low = hooks.boxTop?.() ?? H * .7; if (H / 844 < W / 390) cam.s = Math.max(cam.s, W / 390 * (W > 720 ? .69 : .74)); cam.x = W / 2 - 195 * cam.s; cam.y = -Math.max(0, 508 * cam.s - low) + sky; cam.dy = Math.max(0, (H / cam.s - 844) * .45); if (508 * cam.s + cam.y + cam.dy * cam.s > low) cam.dy = Math.max(0, (low - cam.y) / cam.s - 508); if (W > 720) cam.dy = Math.max(cam.dy, (H - cam.y) / cam.s - 692); }
    cvs.style.width = W + 'px'; cvs.style.height = H + 'px'; const q = D * Q; cvs.width = Math.round(W * q); cvs.height = Math.round(H * q); if (gl) gl.viewport(0, 0, cvs.width, cvs.height); else g2.setTransform(q, 0, 0, q, 0, 0);
    const n = Math.round(clamp(W * H / 3600, 90, 260)); snow = Array.from({ length: n }, (_, i) => ({ x: rnd(i) * W, y: rnd(i + .5) * H, z: .5 + rnd(i * 1.7), vx: 0, vy: 0, p: rnd(i * 2.3) * TAU })); place(); force = Math.max(force, 2); wake();
  }
  const big = () => W / cam.s > 397;
  /* jelly, its size, then where its flag hangs. The first place is for the biggest animal */
  const SLOT = { tall: [[84, 214, 34, 58, 327], [344, 228, 20, 348, 284], [168, 262, 18, 172, 338], [207, 174, 15, 210, 219], [318, 160, 13.5, 334, 205]], wide: [[84, 214, 34, 66, 327], [344, 228, 20, 352, 286], [-66, 232, 22, -60, 306], [-178, 206, 23, -172, 280], [-292, 236, 21, -286, 306], [470, 262, 21, 476, 334], [-6, 174, 14, 2, 222]] };
  function place() { const L = SLOT[cam.wide ? 'wide' : 'tall'], x0 = -cam.x / cam.s, x1 = (W - cam.x) / cam.s; const ok = L.filter(s => s[3] - 34 > x0 && s[3] + 34 < x1 || s === L[0]).filter(s => !hooks.covered?.(s[3] * cam.s + cam.x, s[4] * cam.s + cam.y)); jl.forEach((j, i) => { const o = ok[i], q = JELLY_BOX[j.kind]; j.slot = !o ? null : i ? [...o.slice(0, 4), Math.min(o[4], o[1] + (q[1] + q[3]) * o[2] + 14)] : o; }); hooks.flags?.(jl.map(j => !!j.slot)); }
  function jellies(l) { const a = jl; jl = l.map((j, i) => ({ ...j, ph: Jelly.hash(j.dir) % 97 / 97, hop: a.find(o => o.dir === j.dir)?.hop || 0 })); if (cvs) place(); wake(); }
  const at = j => { const s = j.slot; return [s[0] + Math.sin(T * .19 + j.ph * 20) * (s[2] > 30 ? 4 : 7), s[1] + Math.sin(T * .31 + j.ph * 11) * (s[2] > 30 ? 4 : 6) - j.hop * 16]; };
  const boatAt = () => ({ a: Math.sin(T * .9) * .022 + Math.sin(T * .53) * .016, y: Math.sin(T * 1.05) * 1.3 }); const tip = () => { const b = boatAt(), x = TIP[0] - 258, y = TIP[1] - 129; return [258 + x * Math.cos(b.a) - y * Math.sin(b.a), 129 + x * Math.sin(b.a) + y * Math.cos(b.a) + b.y]; };
  const lampAt = () => { const t = tip(); return [t[0] + Math.sin(rope.a) * LEN, t[1] + Math.cos(rope.a) * LEN]; };
  const toWorld = (x, y) => [(x - cam.x) / cam.s, (y - cam.y) / cam.s];

  /* ---- time ---- */
  function step(dt) {
    T += dt; tick++; const k = r => 1 - Math.exp(-dt * r); st.start = Math.min(1, st.start + dt * .9); if (view !== 'write') return;
    st.wake += (st.wakeTo - st.wake) * (force ? 1 : k(1.6)); morph = force ? 1 : Math.min(1, morph + dt / 1.6);
    // where it looks: at the note going down, at your finger, at what you write, or around
    const l = st.to; if (drop) { const e = drop.now || EYE; l[0] = clamp((e[0] - EYE[0]) / 90, -1, 1); l[1] = clamp((e[1] - EYE[1] - cam.dy) / 150, -1, 1); } else if (st.touch > 0) { st.touch -= dt; const [x, y] = toWorld(st.px, st.py); l[0] = clamp((x - EYE[0]) / 110, -1, 1); l[1] = clamp((y - EYE[1] - cam.dy) / 130, -1, 1); } else if (st.typing > 0) { st.typing -= dt; if (cam.wide) { l[0] = -1; l[1] = .35; } else { l[0] = -.5 + st.caret; l[1] = document.body.classList.contains('up') ? -1 : 1; } } else if ((st.sac -= dt) < 0) { st.sac = 1.6 + rnd(T) * 4; const c = rnd(T * 2.1) < .5; l[0] = c ? 0 : (rnd(T * 3.7) - .5) * 1.5; l[1] = c ? 0 : (rnd(T * 4.9) - .5) * 1.2; }
    st.look[0] += (l[0] - st.look[0]) * k(9); st.look[1] += (l[1] - st.look[1]) * k(9); st.dil += ((drop ? 1.5 : st.touch > 0 ? .62 : 1 + .12 * Math.sin(T * .4)) - st.dil) * k(4);
    if (drop && st.next < 1) st.next = 1.2; if ((st.next -= dt) < 0) { st.blink = 1; st.next = 4 + rnd(T * 1.9) * 7; } st.blink = Math.max(0, st.blink - dt * 2.6); const asleep = (1 - st.wake) * (st.touch > 0 ? .62 : .84 + .04 * Math.sin(T * .7)), b = Math.sin(st.blink * Math.PI); st.lid = Math.max(asleep, b * b, st.gulp < .5 ? Math.sin(st.gulp / .5 * Math.PI) : 0); if (st.stare) st.lid = asleep;
    st.gulp += dt; st.ink += dt; if (st.pokeT > 0 && (st.pokeT -= dt) <= 0) st.pokes = 0; cam.shake *= Math.exp(-dt * 6); cam.sx = Math.sin(T * 47) * cam.shake; cam.sy = Math.cos(T * 53) * cam.shake;
    // the lantern hangs on its line, pulled a little by the current
    if (st.down?.lamp) { const t = tip(), [x, y] = toWorld(st.px, st.py), a = clamp(Math.atan2(x - t[0], Math.max(40, y - t[1])), -.75, .5), w = rope.a; rope.a += (a - rope.a) * k(14); rope.v = (rope.a - w) / Math.max(dt, .008); } else { rope.v += ((-.081 + Math.sin(T * .7) * .014 - rope.a) * 5.2) * dt; rope.v *= Math.exp(-dt * .55); rope.a += rope.v * dt; }
    for (const j of jl) j.hop *= Math.exp(-dt * 1.5); const dr = Math.exp(-dt * 1.8); for (const p of snow) { p.vx *= dr; p.vy *= dr; p.x += (p.vx + Math.sin(T * .4 + p.p) * 3 * p.z) * dt; p.y += (p.vy + 5 * p.z) * dt; if (p.y > H + 5) { p.y = 0; p.x = rnd(p.p + T) * W; } if (p.x < -5) p.x = W + 4; if (p.x > W + 5) p.x = -4; }
    if (rnd(T * 7.7) < dt * .5) puff(EYE[0] + (rnd(T) - .5) * 190, 380 + cam.dy, 1, 3); for (const p of bub) { p.y -= p.v * dt; p.x += Math.sin(T * 3 + p.p) * 6 * dt; } bub = bub.filter(p => p.y > 146); if (drop) stepDrop(dt);
  }
  function puff(x, y, n, r) { for (let i = 0; i < n && bub.length < 70; i++) bub.push({ x: x + (rnd(T + i * 3.1) - .5) * n * 4, y: y + (rnd(T + i * 5.3) - .5) * n * 1.5, r: r * (.3 + rnd(i + T * 2)), v: 24 + rnd(i * 2.2 + T) * 34, p: i * 1.7 }); }

  /* ---- saving a note: it goes over the side in a bottle. Something comes up from below, winds round it, and takes it down ---- */
  const LAND = [160, 150], TIMES = { fly: .8, rise: 1.0, touch: 1.75, wound: 2.45, pull: 2.95, gone: 4.25 };
  function feed({ from, flag, done }) { if (drop && !drop.fed) drop.done?.(); if (still || !ready || view !== 'write') { drop = null; done?.(); wake(); return; } art('grab'); art('bottle'); const [x, y] = toWorld(...from); drop = { t: 0, x, y, flag, done, mouth: stage >= 60, fed: 0, wet: 0, r: 0, s: 1, now: [x, y], reach: 0, wind: 0 }; document.body.classList.add('grab'); st.blink = 0; wake(); }
  function stepDrop(dt) {
    const d = drop, t = d.t += dt, K = TIMES, end = d.mouth ? [184, 462 + cam.dy] : [222, 800 + cam.dy], bob = [LAND[0] + Math.sin(t * 1.3) * 2, LAND[1] + Math.sin(t * 3.1) * 2.6];
    if (t < K.fly) { const k = t / K.fly, e = ease(k), top = Math.min(d.y, LAND[1]) - 74; d.now = [mix(d.x, LAND[0], e), (1 - k) * (1 - k) * d.y + 2 * k * (1 - k) * top + k * k * LAND[1]]; d.r = -k * 6.9; d.s = mix(.7, 1, e); }
    else if (t < K.wound) { if (!d.wet) { d.wet = 1; puff(LAND[0], 172, 10, 3.4); d.splash = t; } const q = Math.exp(-(t - K.fly) * 3.2); d.now = [bob[0], bob[1] + Math.sin((t - K.fly) * 9) * 13 * q]; d.r = -.62 + Math.sin(t * 2.3) * .08 + Math.sin((t - K.fly) * 7) * .3 * q - d.wind * .1; }
    else if (t < K.pull) { const k = (t - K.wound) / (K.pull - K.wound); if (!d.tug) { d.tug = 1; cam.shake = 1.6; rope.v += .25; puff(LAND[0], 176, 8, 3); } d.now = [bob[0] + k * 2, bob[1] + Math.sin(k * Math.PI) * 17]; d.r = -.72 + Math.sin(k * Math.PI) * .22; d.from = d.now; }
    else { const k = clamp((t - K.pull) / (K.gone - K.pull)), e = k * k * (1.5 - .5 * k); d.from ||= [...LAND]; d.now = [mix(d.from[0], end[0], ease(k)), mix(d.from[1], end[1], e)]; d.r = mix(-.72, d.mouth ? -.1 : .35, ease(k)); d.s = d.mouth ? mix(1, .74, k * k) : 1; if (!d.under) { d.under = 1; d.splash = t; puff(LAND[0], 170, 14, 4); } if (k < .9 && rnd(t * 91) < dt * 26) puff(d.now[0], d.now[1] - 20, 2, 3); }
    d.reach = ease(clamp((t - K.rise) / (K.touch - K.rise))); d.wind = clamp((t - K.touch) / (K.wound - K.touch)); if (d.mouth && t > K.gone) d.reach = 1 - ease(clamp((t - K.gone) / .6)), d.wind = 0;
    if (!d.fed && t > K.gone - (d.mouth ? 0 : .12)) { d.fed = t; st.gulp = 0; cam.shake = 2.4; puff(184, 392 + cam.dy, 14, 3.8); d.done?.(); }
    if (t > K.gone + .7) { drop = null; document.body.classList.remove('grab'); }
  }
  function bottle() { const d = drop; if (d.fed && t0(d) > .24) return; const [x, y] = d.now, l = shade(x, y); spr('bottle', { mode: 4, p1: [0, 0, d.r, 0], p2: [x, y, d.s * 1.14, d.s * 1.14], tint: [...l, 1] }); }
  const t0 = d => d.t - d.fed;
  /* how much of the lantern and the evening reaches a place under water */
  function shade(x, y) { const L = lampAt(), g = Math.exp(-((x - L[0]) ** 2 + (y - L[1]) ** 2) / 15000), up = clamp(1.05 - (y - 150) / 420, .13, .8), k = Math.min(1.15, up * .8 + g * .62); return [k, k * (.93 + g * .07), k * (.9 - g * .06)]; }
  /* the arm is one long painting, bent along a line and then round the bottle. The far side of each turn goes behind the glass */
  function armLine() {
    const d = drop, [x, y] = d.now, c = Math.cos(d.r), k = Math.sin(d.r), DY = cam.dy, loc = (a, b) => [x + (a * c - b * k) * d.s * 1.14, y + (a * k + b * c) * d.s * 1.14], R = 14, TURNS = 2.6, on = loc(R, 21), base = [386, 900 + DY], far = Math.max(60, base[1] - on[1]), sway = Math.sin(d.t * 2.4) * 16 * (1 - d.wind * .7);
    const hug = clamp(far / 420), c1 = [300 + sway * 1.6, base[1] - far * .5], c2 = [on[0] + 40 + 128 * hug - sway * .6, on[1] + 14 + far * .1], out = [], n = 64; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push({ x: u * u * u * base[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * on[0], y: u * u * u * base[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * on[1], near: 1 }); }
    out.forEach((p, i) => { const q = i / n, w = Math.sin(q * Math.PI) ** 2 * 15 * hug; p.x += Math.sin(q * 9.5 - d.t * 3.4) * w; p.y += Math.cos(q * 8 - d.t * 3) * w * .3; });
    let px = 0, py = 0; out.forEach((p, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; px = -(b.y - a.y) / l; py = (b.x - a.x) / l; p.nx = px; p.ny = py; });
    // round the glass the arm lies flat, so its width follows the bottle
    const s = (-k * px + c * py) < 0 ? -1 : 1, ax = [-k * s, c * s], m = 78; if (d.wind > 0) for (let i = 1; i <= m; i++) { const q = i / m, a = q * TURNS * TAU, slim = q > .8 ? 1 - (q - .8) * .4 : 1, [X, Y] = loc(Math.cos(a) * (R + 1.5) * slim, 21 - 33 * q), b = Math.min(1, i / 9), nx = mix(px, ax[0], b), ny = mix(py, ax[1], b), l = Math.hypot(nx, ny) || 1; out.push({ x: X, y: Y, nx: nx / l, ny: ny / l, near: Math.sin(a) > -.12, dim: .72 + .36 * Math.max(0, Math.sin(a)) }); }
    let len = 0; out.forEach((p, i) => { if (i) len += Math.hypot(p.x - out[i - 1].x, p.y - out[i - 1].y); p.s = len; }); const body = out[n].s, tip = d.wind > 0 ? body + (len - body) * ease(d.wind) : body * d.reach; return { p: out, tip };
  }
  let RB = []; function ribbon({ p, tip }, near) {
    const x = art('grab'); if (!x || tip < 4) return; const HW = 24, L = 860, q = []; for (let i = 0; i < p.length; i++) { if (p[i].s <= tip) q.push(p[i]); else { const a = p[i - 1], b = p[i], t = (tip - a.s) / (b.s - a.s || 1); q.push({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), nx: mix(a.nx, b.nx, t), ny: mix(a.ny, b.ny, t), s: tip, near: b.near, dim: b.dim }); break; } }
    const v = q.map(a => { const l = shade(a.x, a.y), m = a.dim || 1; return [a, Math.min(1, (tip - a.s) / L), l.map(c => c * m)]; });
    if (!gl) { for (let i = 1; i < v.length; i++) { const [a, w] = v[i - 1], [b, z] = v[i]; if (!!b.near !== near) continue; const h = Math.max(1, (w - z) * x.i.naturalHeight), l = Math.hypot(b.x - a.x, b.y - a.y); g2.save(); g2.translate(b.x * cam.s + cam.x, b.y * cam.s + cam.y); g2.transform(-b.nx, -b.ny, (a.x - b.x) / l, (a.y - b.y) / l, 0, 0); g2.drawImage(x.i, 0, z * x.i.naturalHeight, x.i.naturalWidth, h, -HW * cam.s, 0, HW * 2 * cam.s, l * cam.s + 1); g2.restore(); } return; }
    RB = []; for (let i = 1; i < v.length; i++) { if (!!v[i][0].near !== near) continue; const put = ([a, w, l], e) => RB.push(a.x + a.nx * HW * e, a.y + a.ny * HW * e, .5 - e * .5, w, ...l); put(v[i - 1], -1); put(v[i - 1], 1); put(v[i], -1); put(v[i - 1], 1); put(v[i], 1); put(v[i], -1); } if (!RB.length) return;
    gl.useProgram(P.arm.p); gl.bindVertexArray(B.arm); gl.bindBuffer(gl.ARRAY_BUFFER, B.r); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(RB), gl.DYNAMIC_DRAW); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(P.arm.u.t, 0); gl.uniform3f(P.arm.u.cam, cam.x + cam.sx, cam.y + cam.sy, cam.s); gl.uniform2f(P.arm.u.R, W, H); gl.drawArrays(gl.TRIANGLES, 0, RB.length / 7);
  }
  function taken() { const d = drop, a = d.reach > 0 ? armLine() : null; if (a) ribbon(a, false); if (!(d.mouth && d.fed)) bottle(); if (a) ribbon(a, true); }
  function splash() { const d = drop, t = d.t - (d.splash ?? 99); if (t < 0 || t > .75) return; const k = t / .75, big = d.under ? 1.35 : 1; for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i / 14 - .5) * 2.3, v = (34 + rnd(i * 3.3) * 46) * big, x = LAND[0] + Math.cos(a) * v * t * 1.25 + (i / 14 - .5) * 20, y = 143 + Math.sin(a) * v * t * 1.6 + 125 * t * t, r = (2 + rnd(i) * 4.4) * (1 - k) * Math.min(1, t * 9); poly([[x - r, y], [x - r * .2, y - r * 1.2], [x + r, y - r * .2], [x + r * .2, y + r]], i % 4 ? '#e6e3d7' : '#a9c4b4'); } for (const e of [-1, 1]) { const x = LAND[0] + e * (12 + 34 * k); poly([[x - 11, 145], [x - 3, 141.5 - 5 * (1 - k)], [x + 10, 145], [x + 1, 148]], '#e6e3d7', 1 - k * k); } }

  /* ---- one picture ---- */
  function paint() {
    if (gl) { gl.clearColor(.027, .043, .043, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else { g2.fillStyle = '#070b0b'; g2.fillRect(0, 0, W, H); }
    const wide = big(), far = n => ({ rect: [ART[n][0] - wx, ART[n][1], ART[n][2] + wx, ART[n][3]] }), sea = wide ? spr('sea-wide', far('sea-wide')) : spr('sea-tall'), up = cam.y / cam.s; if (wide && gl && up > .1) { const r = far('sea-wide').rect; spr('sea-wide', { rect: [r[0], -up - 2, r[2], up + 2.5], uv: [0, (up + 2.5) / 844, 1, -(up + 2.5) / 844] }); } if (wide) spr('sun', { dy: cam.wide ? 4 : 0, rect: [ART.sun[0] - (cam.wide ? 144 : 0), ...ART.sun.slice(1)] }); const touch = st.touch > 0 ? clamp(st.touch * 1.4) : 0, [tx, ty] = toWorld(st.px, st.py), DY = cam.dy;
    if (gl) { for (let i = 0; i < 4; i++) { const x = [30, 150, 300, -120][i] + Math.sin(T * .11 + i * 2) * 22, w = [26, 14, 34, 30][i]; poly([[x, 146], [x + w, 144], [x + w * 1.5 - 58, 400 + w * 3], [x - 62, 370 + w * 3]], '#a9c4a0', .045 + .025 * Math.sin(T * .5 + i * 1.7)); } flush(); }
    const swim = small => jl.forEach(j => { if (!j.slot || j.slot[2] < 30 !== small) return; const [x, y] = at(j), r = j.slot[2], key = j.kind === 'lion' ? 'lion-s' : j.kind, q = JELLY_BOX[key]; spr('j-' + key, { rect: [x + q[0] * r, y + q[1] * r, q[2] * r, q[3] * r], mode: 1, p1: [x, y, r, j.ph], p2: [rope.v * .4, 0, 0, 0] }); j.x = x; j.y = y; });
    swim(true); beast(DY, touch, tx, ty); if (drop) taken();
    const b = boatAt(); spr('boat', { mode: 4, p1: [258, 129, b.a, 0], p2: [0, b.y, 1, 1] }); spr(wide ? 'foam-wide' : 'foam-tall', { mode: 3, p1: [1, 0, 0, 0], ...(wide ? far('foam-wide') : {}) });
    const t = tip(), L = lampAt(), lag = clamp(-rope.v * 5, -14, 14), m = [mix(t[0], L[0], .55) + 7 + lag, mix(t[1], L[1] - 26, .5)], c = []; for (let i = 0; i <= 12; i++) { const k = i / 12, q = 1 - k; c.push([q * q * t[0] + 2 * q * k * m[0] + k * k * L[0], q * q * t[1] + 2 * q * k * m[1] + k * k * (L[1] - 26)]); } line(c, 1.5, '#120f10'); flush(); spr('lamp', { mode: 4, p1: [257, 296, -(rope.a + .081) * 1.1, 0], p2: [L[0] - 257, L[1] - 322, 1, 1] });
    swim(false); if (drop) { splash(); flush(); }
    const f = 1 + .05 * Math.sin(T * 7.3) * Math.sin(T * 3.1); glow(L[0], L[1], 105, [1, .81, .48], .62 * f); glow(224, 92 + b.y, 36, [1, .81, .48], .6 * f); if (st.lid < .9) glow(178, 452 + DY, 100, [.94, .54, .16], .17 * (1 - st.lid));
    for (const p of snow) { const [x, y] = toWorld(p.x, p.y); if (y < 152) continue; const r = p.z * .95, a = clamp(1.1 - Math.hypot(x - L[0], y - L[1]) / 230, .1, .8) * (.6 + .4 * Math.sin(T + p.p)); poly([[x - r, y], [x, y - r], [x + r, y + r * .3], [x, y + r]], '#e2cda0', a); }
    for (const p of bub) { const r = p.r, P = Array.from({ length: 7 }, (_, i) => [p.x + Math.cos(i / 7 * TAU) * r, p.y + Math.sin(i / 7 * TAU) * r]); poly(P, '#9fc4b4', .28); poly([[p.x - r * .5, p.y - r * .5], [p.x, p.y - r * .7], [p.x - r * .1, p.y - r * .2]], '#f1eee4', .9); }
    if (st.ink < 5) ink(DY); if (st.start < 1) { const a = 1 - ease(st.start), [x0, y0] = toWorld(0, 0), [x1, y1] = toWorld(W, H); poly([[x0 - 9, y0 - 9], [x1 + 9, y0 - 9], [x1 + 9, y1 + 9], [x0 - 9, y1 + 9]], '#070b0b', a); } flush(); return sea;
  }
  function beast(DY, touch, tx, ty) {
    const g = st.gulp < 1.1 ? Math.sin(st.gulp / 1.1 * Math.PI) * .035 : 0, br = 1 + .007 * Math.sin(T * .8) + g, rec = st.ink < 1.2 ? Math.sin(st.ink / 1.2 * Math.PI) * 14 : 0, sink = (1 - st.wake) * 14, dy = DY + rec + sink, head = { mode: 4, p1: [192, 620 + dy, 0, 0], p2: [0, 0, br, br], dy };
    const sub = (n, x, y, sx = 1, sy = 1, piv = IRIS) => { const q = [192 + (piv[0] - 192) * br + x, 620 + dy + (piv[1] - 620) * br + y]; spr(n, { mode: 4, p1: [piv[0], piv[1], 0, 0], p2: [q[0] - piv[0], q[1] - piv[1], br * sx, br * sy] }); };
    const lx = st.look[0] * 19, ly = st.look[1] * 9; sub('eye-white', lx * .18, ly * .18, 1, 1, EYE); sub('eye-iris', lx, ly); sub('eye-pupil', lx, ly, 1.02 - .05 * (st.dil - 1), st.dil); sub('eye-glint', lx * .75, ly * .75); spr('eye-shade', head); if (drop?.mouth && drop.fed) bottle();
    const d = st.lid * 86, tooth = [50, 60, 70, 80, 90, 100].filter(s => s <= stage).pop(), up = [80, 90, 100].filter(s => s <= stage).pop(); if (tooth) spr('low' + tooth, { ...head, dy: dy - st.lid * 6, tint: morph < 1 && old < 50 ? [1, 1, 1, morph] : ONE });
    if (st.lid > .01) { const c = 1 - .22 * st.lid; spr('lid2', { ...head, dy: dy - st.lid * 11, tint: [c, c, c, 1] }); spr('lid', { ...head, dy: dy + d, tint: [c, c, c, 1] }); } if (up) spr('up' + up, { ...head, dy: dy + d, tint: morph < 1 && old < 80 ? [1, 1, 1, morph] : ONE });
    const h = 'head' + stage; if (morph < 1 && old && art(h)) { spr('head' + old, head); spr(h, { ...head, tint: [1, 1, 1, ease(morph)] }); } else if (!spr(h, head)) spr('head' + (old || 1), head);
    // each small eye blinks when it feels like it
    EYES.forEach(([x, y, r, t, n], i) => { if (n > stage) return; const c = (T * (.11 + rnd(i) * .07) + rnd(i * 3.3)) % 1, shut = Math.max(c < .03 ? 1 : 0, st.gulp < .7 ? 1 : 0, n === stage && morph < .75 ? 1 : 0); if (!shut) return; const X = 192 + (x - 192) * br, Y = 620 + dy + (y - 620) * br, z = p => turn(p, X, Y, t, r); poly(z([[-1.12, .02], [-.6, -.5], [.1, -.66], [.75, -.45], [1.12, .05], [.6, .52], [-.1, .66], [-.7, .48]]), '#38262a'); poly(z([[-1.1, .02], [-.6, -.5], [.1, -.66], [.75, -.45], [.4, -.1], [-.4, -.06]]), y < 430 ? '#5e4038' : '#453033'); poly(z([[-1.05, .1], [-.3, .3], [.5, .28], [1.05, .1], [.45, .42], [-.35, .44]]), '#140d10'); }); flush();
    const lean = (x, y) => { if (!touch) return [0, 0]; const a = tx - x, b = ty - y - DY, l = Math.hypot(a, b) || 1, k = Math.min(26, l * .22) * touch; return [a / l * k, b / l * k]; }, fl = st.ink < 2 ? 1 + 3 * (1 - st.ink / 2) : 1, ex = g * 8;
    const arm = (n, cx, cy, R, amp, ph, tw) => { const [a, b] = lean(cx, cy); spr(n, { mode: 2, dy: DY + rec, p1: [cx, cy + DY + rec, R, tw * Math.sin(T * .8 * fl + ph) + ex * .5 + touch * .12], p2: [a, b, amp * fl, ph] }); };
    arm(armFile('L', stage), 58, 352, 42, 7, 0, .22); arm(armFile('R', stage), 312, 388, 46, 8, 2.1, -.2); arm('M', 276, 524, 34, 6, 4, .26);
  }
  function ink(DY) { const t = st.ink, a = t < .35 ? t / .35 : clamp((5 - t) / 3.6); for (let i = 0; i < 26; i++) { const r = (26 + rnd(i) * 46) * clamp(t * 1.9 + .15), an = rnd(i * 2.7) * TAU, q = rnd(i * 4.1) * 150 * clamp(t * 1.3 + .1), x = 190 + Math.cos(an) * q * 1.25 + Math.sin(t + i) * 5, y = 470 + DY + Math.sin(an) * q * .8 - t * 8; poly(Array.from({ length: 7 }, (_, k) => [x + Math.cos(k / 7 * TAU + i) * r * (.7 + rnd(i * 7 + k) * .5), y + Math.sin(k / 7 * TAU + i) * r * (.6 + rnd(i * 5 + k) * .4)]), ['#0a0809', '#130d14', '#1c1220'][i % 3], a * .9); } }

  /* Nothing is shown until every painting on the first screen is here and the note count is known, so it can only ever appear whole.
     After ten seconds it opens with whatever has arrived */
  let born = 0, late = false;
  function whole() {
    if (!born) { born = 1; setTimeout(() => { late = true; wake(); }, 10000); } if (st.n == null && !late) { ['boat', 'lamp', 'eye-white', 'eye-iris', 'eye-pupil', 'eye-shade'].forEach(art); return false; }
    const s = n => [50, 60, 70, 80, 90, 100].filter(k => k <= stage && k >= n), low = s(50).pop(), up = s(80).pop(), list = [...(big() ? ['sea-wide', 'sun', 'foam-wide'] : ['sea-tall', 'foam-tall']), 'boat', 'lamp', 'eye-white', 'eye-iris', 'eye-pupil', 'eye-glint', 'eye-shade', 'lid', 'lid2', 'head' + stage, armFile('L', stage), armFile('R', stage), 'M', ...(low ? ['low' + low] : []), ...(up ? ['up' + up] : []), ...jl.filter(j => j.slot).map(j => 'j-' + (j.kind === 'lion' ? 'lion-s' : j.kind))];
    const missing = list.filter(n => !art(n)); return !missing.length || late && !missing.includes(list[0]) && !missing.includes('head' + stage);
  }
  function frame() { if (view === 'write') { if (!ready && !whole()) return; paint(); if (!ready) { ready = true; st.start = 1; cvs.dataset.ok = 1; hooks.ready?.(); setTimeout(() => { art('grab'); art('bottle'); }, 900); } hooks.tick?.(jl.map(j => j.slot && { x: (j.slot[3] + (j.x - j.slot[0]) * .7) * cam.s + cam.x, y: (j.slot[4] + (j.y - j.slot[1]) * .7) * cam.s + cam.y })); } hooks.page?.(T); }
  function loop(now) {
    raf = 0; if (document.hidden || paused) return; const raw = now - last, busy = st.touch > 0 || drop || st.down || morph < 1 || st.ink < 5 || Math.abs(rope.v) > .1; if (!still && !force && raw < (busy ? 12 : 29)) { raf = requestAnimationFrame(loop); return; } last = now; const dt = clamp(raw / 1000, 0, .05); step(still ? (force ? .001 : 0) : dt); if (!lost) frame(); if (force) force--; if (still && !force && !st.down) return;
    if (raw < 200) { slow = slow * .95 + (raw > 46 ? .05 : 0); if (slow > .5 && Q > .5) { Q = Math.max(.5, Q - .17); slow = 0; size(); } } raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (still) force = Math.max(force, 1); if (!raf && !paused) raf = requestAnimationFrame(loop); };

  function init(canvas, h) {
    hooks = h; cvs = canvas; cam.sx = cam.sy = 0; const mq = matchMedia('(prefers-reduced-motion: reduce)'); still = mq.matches; mq.addEventListener?.('change', () => { still = mq.matches; wake(); });
    gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (gl) try { setup(); } catch (e) { console.error(e); gl = null; const c = canvas.cloneNode(); canvas.replaceWith(c); cvs = canvas = c; } if (!gl) g2 = canvas.getContext('2d'); size();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { setup(); lost = false; size(); });
    let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 80); }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
    canvas.addEventListener('pointerdown', e => { const x = st.px = e.clientX, y = st.py = e.clientY, w = toWorld(x, y), l = lampAt(); st.touch = 1.6; st.down = { x, y, lamp: Math.hypot(w[0] - l[0], w[1] - l[1]) < 34, far: 0 }; canvas.setPointerCapture?.(e.pointerId); wake(); });
    canvas.addEventListener('pointermove', e => { const x = e.clientX, y = e.clientY, dx = x - st.px, dy = y - st.py; stir(x, y, dx, dy); if (st.down) st.down.far += Math.hypot(dx, dy); st.px = x; st.py = y; if (st.down || e.pointerType === 'mouse') st.touch = 1.4; const w = toWorld(x, y), l = lampAt(); canvas.style.cursor = Math.hypot(w[0] - l[0], w[1] - l[1]) < 34 ? 'grab' : ''; wake(); });
    const up = e => { const d = st.down; st.down = null; if (d && !d.lamp && d.far < 10 && e.type === 'pointerup') { const [x, y] = toWorld(e.clientX, e.clientY), q = Math.hypot((x - EYE[0]) / 78, (y - EYE[1] - cam.dy) / 44); if (q < 1.1) poke(); } wake(); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); wake();
  }
  /* poke it in the eye often enough and it inks you */
  function poke() { st.blink = 1; cam.shake = 1.6; st.pokes++; st.pokeT = 5; puff(EYE[0], 400 + cam.dy, 4, 3); if (st.pokes >= 4 && st.ink > 6) { st.pokes = 0; st.ink = 0; cam.shake = 5; puff(EYE[0], 420 + cam.dy, 30, 5); hooks.inked?.(); } wake(); }
  function stir(x, y, dx, dy) { const v = Math.hypot(dx, dy); if (still || v < .5) return; for (const p of snow) { const a = p.x - x, b = p.y - y, d = a * a + b * b; if (d < 9000) { const k = 1 - d / 9000; p.vx += dx * k * 2.2 * p.z; p.vy += dy * k * 2.2 * p.z; } } }
  function notes(n) { const s = pickStage(n), first = st.n == null || !ready; st.n = n; st.wakeTo = n > 0 ? 1 : 0; if (first) { stage = s; st.wake = st.wakeTo; } else if (s !== stage) { old = stage; stage = s; morph = 0; cam.shake = 2; const keep = new Set(['head' + s, 'head' + old, 'head1']); for (const k in TX) if (/^head/.test(k) && !keep.has(k)) free(k); } wake(); }

  return { init, notes, jellies, feed, depth, wake, stir, poke, cam, st, lampAt, go(v) { if (v !== view) { view = v; force = Math.max(force, 2); wake(); } }, typing(k) { st.typing = 2.5; st.caret = k; wake(); }, hop(d) { const j = jl.find(j => j.dir === d); if (j) { j.hop = 1; wake(); } }, relay: () => cvs && size(),
    get view() { return view; }, get still() { return still; }, get ready() { return ready; }, get dropping() { return !!drop; }, get stage() { return stage; }, get T() { return T; },
    test: { pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, play() { paused = false; wake(); }, run(s, dt = 1 / 30) { for (let t = 0; t < s - 1e-6; t += dt) step(dt); frame(); gl?.finish(); force = 0; }, settle() { force = 3; st.start = 1; step(.001); force = 0; }, get gl() { return !!gl; } } };
})();
