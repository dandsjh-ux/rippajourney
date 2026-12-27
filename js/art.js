/* Cel-shaded drawing. Every shape is: flat colour + one hard shadow + dark outline. */
const OUT = '#1f1930';
let _p = new Map(); const P = d => { let p = _p.get(d); if (!p) { if (_p.size > 4000) _p = new Map(); _p.set(d, p = new Path2D(d)); } return p; };
let tint = null; // when set, cel() uses these colours (hit flash, frozen)
const TINTS = { hit: { b: '#fff', s: '#ffd9d9' }, ice: { b: '#bfeffa', s: '#7cc5e6' }, sleep: { b: '#c9b6e8', s: '#9a83c4' } };
function cel(c, d, base, shade, o = {}) {
  const p = typeof d === 'string' ? P(d) : d;
  if (tint) { base = tint.b; shade = tint.s; }
  c.fillStyle = shade; c.fill(p);
  c.save(); c.clip(p); c.translate(o.sx ?? -4, o.sy ?? -5); c.fillStyle = base; c.fill(p);
  if (o.hi && !tint) { c.translate((o.sx ?? -4) * -1.2, (o.sy ?? -5) * -1.4); c.fillStyle = o.hi; c.beginPath(); const [x, y, rx, ry, r] = o.hp; c.ellipse(x, y, rx, ry, r || 0, 0, TAU); c.fill(); }
  c.restore();
  if (o.lw !== 0) { c.lineWidth = o.lw || 3; c.strokeStyle = o.line || OUT; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
}
function line(c, d, col = OUT, w = 3) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(typeof d === 'string' ? P(d) : d); }
function dot(c, x, y, r, col, ry) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry ?? r, 0, 0, TAU); c.fill(); }
function eye(c, x, y, r, look = 0, mad = 0, iris = OUT) {
  dot(c, x, y, r, '#fff', r * 1.15); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke(); dot(c, x + look, y + r * .15, r * .55, iris, r * .7); dot(c, x + look - r * .15, y - r * .2, r * .2, '#fff');
  if (mad) { c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * 1.2, y - r * (1.1 + mad * .5)); c.lineTo(x + r * 1.2, y - r * (1.1 - mad * .5)); c.stroke(); }
}
function star(c, x, y, r, col, rot = 0, n = 4, inner = .32) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
let baking = false; // lights are never baked into the ground pictures, they are drawn live
function glow(c, x, y, r, col, a = .5) { if (baking) return; // two flat rings, not a soft blur: this keeps the cartoon look
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.globalAlpha *= a * .45; dot(c, x, y, r, col); c.globalAlpha *= 1.1; dot(c, x, y, r * .62, col); c.restore();
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/* ---------- pictures cut from the character sheet ---------- */
const IMG = {};
function loadImages() {
  const names = ['r_head', 'r_top', 'r_cape', 'r_tunic', 'r_arm', 'r_thigh', 'r_boot', 'p_front', 'p_happy', 'p_angry', 'p_wow', 'p_calm'];
  return Promise.all(names.map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => no(new Error('Could not load ' + n)); i.src = 'assets/' + n + '.webp'; }))).then(() => {
    for (const n in RIG) { // a fat dark copy of each part gives one clean outline around the whole puppet
      const i = IMG[n], o = 9, c = mk(i.width + o * 2, i.height + o * 2), g = c.getContext('2d');
      for (let k = 0; k < 16; k++) g.drawImage(i, o + Math.cos(k / 16 * TAU) * 6, o + Math.sin(k / 16 * TAU) * 6);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = OUT; g.fillRect(0, 0, c.width, c.height); RIG[n].ol = c; RIG[n].o = o; RIG[n].img = i;
      if (n === 'r_thigh' || n === 'r_boot') { const d = mk(i.width, i.height), q = d.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(38,26,58,.42)'; q.fillRect(0, 0, d.width, d.height); RIG[n].dark = d; }
    }
  });
}

/* ---------- Rippa, as a jointed paper puppet ---------- */
const Rippa = (() => {
  const K = .118; let buf, bctx, bs = 0;
  function part(c, name, x, y, rot, pass, sx = 1, sy = 1, skew = 0) {
    const r = RIG[name]; c.save(); c.translate(x, y); c.rotate(rot); if (skew) c.transform(1, 0, skew, 1, 0, 0); c.scale(sx / r.s, sy / r.s);
    if (pass === 0) c.drawImage(r.ol, -r.px - r.o, -r.py - r.o); else c.drawImage(pass === 2 && r.dark ? r.dark : r.img, -r.px, -r.py); c.restore();
  }
  // pose: numbers that say how each joint is turned
  function pose(h) {
    const t = h.at || 0, p = { hipY: 0, lean: 0, head: 0, arm: 0, cape: 0, capeS: 1, l1: 0, k1: 0, l2: 0, k2: 0, sq: 1 };
    const sp = Math.abs(h.vx || 0);
    if (h.pose === 'run') {
      const a = h.run; p.l1 = Math.sin(a) * .85; p.k1 = Math.max(0, -Math.cos(a)) * 1.1; p.l2 = Math.sin(a + Math.PI) * .85; p.k2 = Math.max(0, Math.cos(a)) * 1.1;
      p.hipY = -Math.abs(Math.cos(a)) * 34 + 14; p.lean = .1; p.head = -.05 + Math.sin(a * 2) * .025; p.arm = Math.sin(a) * .16 - .1; p.cape = .34 + Math.sin(a * 2 - 1) * .1 + sp * .0004;
    } else if (h.pose === 'jump') { p.l1 = -.75; p.k1 = 1.15; p.l2 = .35; p.k2 = .5; p.lean = .05; p.arm = -.35; p.cape = .05; p.head = -.08; p.capeS = 1.04; p.sq = 1.04; }
    else if (h.pose === 'fall') { p.l1 = -.35; p.k1 = .35; p.l2 = .3; p.k2 = .3; p.lean = -.03; p.arm = -.55 + Math.sin(t * 14) * .05; p.cape = .62 + Math.sin(t * 16) * .06; p.head = .06; p.capeS = 1.06; }
    else if (h.pose === 'glide') { p.l1 = -.25 + Math.sin(t * 6) * .1; p.k1 = .5; p.l2 = .15 + Math.sin(t * 6 + 1) * .1; p.k2 = .5; p.lean = .1; p.arm = -.9; p.cape = 1.05 + Math.sin(t * 18) * .07; p.capeS = 1.15; }
    else if (h.pose === 'fly') { p.l1 = .75 + Math.sin(t * 5) * .1; p.k1 = .3; p.l2 = 1 + Math.sin(t * 5 + 1) * .1; p.k2 = .35; p.lean = .5; p.arm = -.65; p.cape = .85 + Math.sin(t * 14) * .12; p.head = -.38; p.capeS = 1.1; }
    else if (h.pose === 'hurt') { p.l1 = -.6; p.k1 = .5; p.l2 = .4; p.k2 = .4; p.lean = -.35; p.arm = -1; p.head = .25; p.cape = -.1; }
    else { const b = Math.sin(t * 2.4); p.hipY = b * 3; p.head = b * .015; p.arm = b * .03; p.cape = .02 + Math.sin(t * 1.7) * .04; p.k2 = 0; p.l2 = 0; }
    if (h.cast > 0) { const k = Math.min(1, h.cast * 5); p.arm = lerp(p.arm, -.72, k); p.lean -= .06 * k; p.head -= .05 * k; p.cape += .25 * k; }
    else if (h.swing > 0) { const k = Math.sin(Math.min(1, h.swing / .22) * Math.PI); p.arm = lerp(p.arm, -.62, k); p.lean += .1 * k; }
    return p;
  }
  function puppet(c, h, pass) {
    const p = pose(h);
    const body = f => { c.save(); c.translate(0, -215 + p.hipY); c.rotate(p.lean); f(); c.restore(); };
    const leg = (x, a, k, dark) => { c.save(); c.translate(x, -218 + p.hipY); c.rotate(a); part(c, 'r_thigh', 0, 0, 0, pass && (dark ? 2 : 1)); c.translate(-3, 70); c.rotate(k); part(c, 'r_boot', 0, 0, 0, pass && (dark ? 2 : 1)); c.restore(); };
    const J = (n, r, sx, sy, sk) => part(c, n, RIG[n].ax - 735, RIG[n].ay - 788, r, pass, sx, sy, sk);
    body(() => J('r_cape', p.cape, 1, p.capeS, -p.cape * .25));
    leg(26, p.l2, p.k2, true); leg(-14, p.l1, p.k1, false);
    body(() => { J('r_tunic', 0); J('r_arm', p.arm); J('r_top', Math.sin((h.at || 0) * 3) * .008, 1, 1); J('r_head', p.head); });
    return p;
  }
  function staffTip(h) { // where the crystal is, in world units from the feet
    const p = pose(h), a = p.arm, dx = 872 - 716, dy = 595 - 545, x = 716 - 735 + dx * Math.cos(a) - dy * Math.sin(a), y = 545 - 788 + dx * Math.sin(a) + dy * Math.cos(a);
    const l = p.lean; return [(x * Math.cos(l) - y * Math.sin(l)) * K * (h.dir || 1) * (h.scale || 1), (-215 + p.hipY + x * Math.sin(l) + y * Math.cos(l)) * K * (h.scale || 1)];
  }
  function draw(c, h) { // c is already in world space
    const s = view.s * (view.zoom || 1), S = h.scale || 1, W = 230, H = 190;
    const need = Math.min(3, s * S); if (!buf || Math.abs(bs - need) > .01) { bs = need; buf = mk(W * bs, H * bs); bctx = buf.getContext('2d'); }
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalCompositeOperation = 'source-over'; bctx.clearRect(0, 0, buf.width, buf.height); bctx.imageSmoothingQuality = 'high';
    bctx.setTransform(bs * K, 0, 0, bs * K, W / 2 * bs, (H - 30) * bs);
    puppet(bctx, h, 0); puppet(bctx, h, 1);
    if (h.tint) { bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalCompositeOperation = 'source-atop'; bctx.fillStyle = h.tint; bctx.fillRect(0, 0, buf.width, buf.height); }
    c.save(); c.translate(h.x, h.y); if (h.alpha !== undefined) c.globalAlpha *= h.alpha; if (h.rot) { c.translate(0, -45 * S); c.rotate(h.rot); c.translate(0, 45 * S); }
    const q = h.squash || 1; c.scale((h.dir || 1) * S / q, S * q);
    if (h.rim) { c.shadowColor = h.rim; c.shadowBlur = 5 * view.s; } c.drawImage(buf, -W / 2, -(H - 30), W, H); c.restore();
  }
  return { draw, staffTip };
})();

/* ---------- enemies: feet at 0,0 and facing right ---------- */
const PAL = { forest: ['#5a4a8c', '#3b2f66'], cave: ['#2f7f8a', '#1c5566'], marsh: ['#7a8a35', '#505f22'], castle: ['#8a3a55', '#5d2340'], snow: ['#6f8fc4', '#4b659c'], lava: ['#c2502d', '#85301f'], ghost: ['#6b5a99', '#463a70'], tower: ['#3a3052', '#231c38'] };
const Foe = {
  blot(c, e) {
    const [b, s] = PAL[e.pal] || PAL.forest, q = e.onG ? 1 + Math.sin(e.t * 6) * .06 - (e.crouch || 0) * .3 : 1.18; c.scale(1 / q, q);
    cel(c, 'M-27 0 C-36 -6 -30 -34 -8 -38 C-4 -46 2 -50 7 -47 C5 -43 8 -40 10 -37 C30 -32 37 -6 27 0 C18 4 -18 4 -27 0 Z', b, s, { hi: 'rgba(255,255,255,.4)', hp: [-14, -27, 6, 4, -.5] });
    eye(c, -3, -19, 7, 2, .5); eye(c, 14, -19, 7, 2, -.5); line(c, 'M0 -7 Q6 -3 12 -7', OUT, 2.5);
  },
  bat(c, e) {
    const f = Math.sin(e.t * (e.dive ? 26 : 13)), [b, s] = e.pal === 'snow' ? ['#7e9bd0', '#53699f'] : e.pal === 'lava' ? ['#8f3b3b', '#5e2130'] : ['#6d5490', '#463463'];
    c.translate(0, -22); for (const k of [-1, 1]) { c.save(); c.scale(k, 1); c.rotate(-f * .5); cel(c, 'M6 -4 C20 -26 38 -24 48 -14 C42 -12 40 -6 41 0 C34 -5 30 -2 28 5 C22 -1 16 0 12 6 Z', b, s, { sy: -6, sx: 0 }); c.restore(); }
    cel(c, 'M-15 -12 L-17 -27 L-7 -18 Q0 -21 7 -18 L17 -27 L15 -12 C20 2 12 14 0 14 C-12 14 -20 2 -15 -12 Z', b, s);
    eye(c, -5, -4, 5.5, 1, .7, '#a3172f'); eye(c, 8, -4, 5.5, 1, -.7, '#a3172f'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-3, 5); c.lineTo(0, 10); c.lineTo(3, 5); c.moveTo(5, 5); c.lineTo(8, 10); c.lineTo(11, 5); c.fill();
  },
  beetle(c, e) {
    const w = Math.sin(e.t * 12) * 4; for (const [x, k] of [[-18, 1], [0, -1], [17, 1]]) line(c, P(`M${x} -10 L${x + w * k} 0`), OUT, 6);
    if (e.flip > 0) { c.translate(0, -30); c.scale(1, -1); }
    cel(c, 'M14 -8 C16 -26 38 -26 40 -14 C42 -4 26 -2 14 -6 Z', '#7a5540', '#533529'); eye(c, 30, -16, 5.5, 1.5, .6); line(c, 'M36 -10 L46 -16 M36 -8 L47 -6', OUT, 4);
    const [b, s] = e.pal === 'cave' ? ['#3fa1a8', '#256d7c'] : e.pal === 'lava' ? ['#4a4458', '#2c2738'] : ['#c1623c', '#8a3d2a'];
    cel(c, 'M-34 -6 C-36 -38 -10 -48 4 -44 C20 -40 26 -22 24 -6 Z', b, s, { hi: 'rgba(255,255,255,.45)', hp: [-10, -36, 9, 4, -.4], sx: -5, sy: -7 });
    line(c, 'M-6 -44 Q-14 -24 -10 -6 M-24 -34 Q-28 -20 -26 -8 M12 -38 Q8 -20 11 -7', OUT, 2);
  },
  spitter(c, e) {
    const o = e.wind || 0, a = Math.sin(e.t * 2) * .06; cel(c, 'M-30 0 C-34 -16 -14 -14 -4 -6 C4 -16 30 -18 32 0 Z', '#4f8b3f', '#2f6131');
    line(c, 'M0 -4 C-8 -18 6 -26 0 -40', OUT, 12); line(c, 'M0 -4 C-8 -18 6 -26 0 -40', '#5fa04a', 7); c.translate(0, -46); c.rotate(a - o * .4); const k = 1 + o * .22; c.scale(k, k);
    for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * TAU + .3); cel(c, 'M10 -9 C28 -16 34 0 28 6 C22 12 14 10 10 8 Z', '#e0567c', '#a5315c'); c.restore(); }
    cel(c, 'M-18 0 C-18 -24 18 -24 18 0 C18 22 -18 22 -18 0 Z', '#7fb850', '#4e8238'); eye(c, -5, -7, 5, 1.5, .6); eye(c, 8, -7, 5, 1.5, -.6); dot(c, 5, 7, 7 + o * 2, OUT, 5 + o * 5); 
  },
  knight(c, e) {
    const w = Math.sin(e.t * 9) * (Math.abs(e.vx) > 10 ? 6 : 0), ch = e.mode === 'charge', wd = e.wind || 0;
    line(c, P(`M-9 -20 L${-9 + w} -3`), OUT, 13); line(c, P(`M-9 -20 L${-9 + w} -4`), '#6e7389', 7); line(c, P(`M9 -20 L${9 - w} -3`), OUT, 13); line(c, P(`M9 -20 L${9 - w} -4`), '#8d93ab', 7);
    c.translate(0, ch ? 3 : 0); c.rotate(ch ? .18 : -wd * .15);
    cel(c, 'M-20 -52 C-34 -46 -38 -20 -30 -12 L-16 -22 Z', '#8f2f45', '#611d33'); cel(c, 'M-20 -18 L-22 -48 Q0 -58 22 -48 L20 -18 Q0 -10 -20 -18 Z', '#a5abc2', '#6d7390', { hi: 'rgba(255,255,255,.5)', hp: [-10, -40, 4, 9, 0] });
    line(c, 'M-20 -27 Q0 -20 20 -27', OUT, 5); line(c, 'M-20 -27 Q0 -20 20 -27', '#c79a4b', 2);
    cel(c, 'M-19 -52 L-19 -74 Q0 -96 21 -74 L21 -52 Q0 -44 -19 -52 Z', '#b4bad0', '#777d9b', { hi: 'rgba(255,255,255,.6)', hp: [-8, -78, 6, 4, -.6] }); c.fillStyle = OUT; c.fill(P('M0 -70 L22 -72 L22 -63 L0 -62 Z')); dot(c, 13, -67, 3.4, '#ffcf4d'); cel(c, 'M-4 -84 C-14 -108 -32 -100 -34 -86 C-26 -92 -16 -88 -8 -80 Z', '#c63f55', '#8c2743');
    c.save(); c.translate(20, -38); c.rotate(ch ? 1.35 : -.5 - wd * 1.1); cel(c, 'M-4 6 L-4 -46 L0 -56 L5 -46 L5 6 Z', '#e6ebf5', '#9aa5c4', { sx: -3, sy: 0 }); line(c, 'M-10 -2 L11 -2', OUT, 7); line(c, 'M-10 -2 L11 -2', '#c79a4b', 3); c.restore();
    if (!ch) { c.translate(14, -34); cel(c, 'M-13 -18 L15 -18 L15 4 Q12 18 1 24 Q-11 18 -13 4 Z', '#4a5fa3', '#2f3d75'); line(c, 'M1 -14 L1 16 M-8 -4 L10 -4', '#e4c56b', 4); }
  },
  ghost(c, e) {
    c.globalAlpha *= e.shy ? .45 : .92; const w = i => Math.sin(e.t * 5 + i) * 4; c.translate(0, -30);
    const p = new Path2D(`M-24 20 C-30 -30 -14 -44 2 -44 C22 -44 30 -24 26 22 Q${20 + w(0)} 32 ${15 + w(1)} 20 Q${8 + w(2)} 34 ${1 + w(2)} 21 Q${-6 + w(3)} 34 ${-11 + w(4)} 20 Q${-18 + w(5)} 32 -24 20 Z`);
    cel(c, p, '#eef0ff', '#aab0e2', { sx: -6 }); if (e.shy) { line(c, 'M-6 -20 q5 5 10 0 M9 -20 q5 5 10 0', OUT, 3); } else { dot(c, 0, -20, 5, OUT, 7); dot(c, 15, -20, 5, OUT, 7); dot(c, 8, -4, 7, OUT, 8 + w(1)); dot(c, 8, 0, 4, '#d8506e', 3); } dot(c, -6, -10, 4, 'rgba(230,120,170,.5)', 2.5);
  },
  frost(c, e) {
    const w = Math.sin(e.t * 9) * 3; cel(c, P(`M-14 0 L-16 -16 L-4 -16 L-4 0 Z M4 0 L4 -16 L16 -16 L14 0 Z`), '#5d86c2', '#3c5f98'); cel(c, 'M-22 -10 C-28 -34 -16 -46 0 -46 C18 -46 28 -34 22 -10 Q0 0 -22 -10 Z', '#dff4ff', '#8dbfe4'); c.save(); c.translate(17, -28); c.rotate(-(e.wind || 0) * 2); cel(c, 'M-4 -5 L16 -9 L18 2 L-2 7 Z', '#dff4ff', '#8dbfe4'); if (e.wind) cel(c, 'M22 -16 l10 6 l0 10 l-10 6 l-8 -6 l0 -10 Z', '#9be7ff', '#55a9dc'); c.restore();
    cel(c, 'M-20 -38 L-26 -62 L-12 -52 L-4 -72 L6 -53 L18 -66 L22 -38 Q0 -28 -20 -38 Z', '#8fd8f8', '#4f9bd0', { hi: 'rgba(255,255,255,.7)', hp: [-8, -52, 3, 7, .3] }); eye(c, 1, -33, 6, 2, .6, '#1f5fa8'); eye(c, 15, -33, 6, 2, -.6, '#1f5fa8'); line(c, P(`M3 -20 Q9 ${-22 + w * .3} 15 -20`), OUT, 2.5);
  },
  ember(c, e) {
    const f = i => Math.sin(e.t * 14 + i * 2) * 4; const p = new Path2D(`M-20 0 C-34 -14 -26 -34 ${-20 + f(0)} -48 C-14 -40 -12 -38 -8 -40 C-8 -54 ${-2 + f(1)} -62 ${3 + f(1)} -72 C10 -56 12 -48 14 -42 C18 -44 20 -50 ${22 + f(2)} -54 C32 -34 34 -14 20 0 Q0 6 -20 0 Z`);
    cel(c, p, '#ff9a3d', '#e04f26', { sx: 0, sy: 9 }); c.fillStyle = tint ? tint.b : '#ffe07a'; c.beginPath(); c.moveTo(-12, -2); c.quadraticCurveTo(-18, -20, -4, -32 + f(3)); c.quadraticCurveTo(4, -26, 8, -34 + f(1)); c.quadraticCurveTo(20, -18, 12, -2); c.fill(); eye(c, -2, -18, 6, 1.5, .8); eye(c, 13, -18, 6, 1.5, -.8); line(c, 'M0 -7 L4 -4 L8 -7 L12 -4', OUT, 2.5);
  },
  scribe(c, e) {
    c.translate(0, -8 + Math.sin(e.t * 3) * 4); const f = Math.sin(e.t * 4) * 4, wd = e.wind || 0; glow(c, 24, -46, 16 + wd * 14, '#b06bff', .5 + wd * .4);
    cel(c, new Path2D(`M-22 ${-2 + f} C-30 -20 -20 -50 0 -54 C20 -50 26 -24 20 ${-4 - f} Q12 -12 6 ${f} Q-2 -10 -8 ${2 - f} Q-14 -8 -22 ${-2 + f} Z`), '#4a3a78', '#2e2352'); cel(c, 'M-6 -42 C-6 -60 22 -60 20 -42 C18 -32 -4 -32 -6 -42 Z', '#f2e6cc', '#cbb391', { lw: 2.5 }); dot(c, 4, -45, 3.2, OUT, 4.5); dot(c, 14, -45, 3.2, OUT, 4.5); line(c, 'M5 -36 L13 -37', OUT, 2);
    cel(c, 'M-22 -50 Q0 -62 28 -50 L16 -56 Q14 -86 -14 -92 Q-6 -78 -10 -56 Z', '#6a4fae', '#43307a'); line(c, 'M-10 -58 Q4 -64 16 -57', '#e4c56b', 4);
    c.save(); c.translate(22, -30 - wd * 10); c.rotate(-.3 - wd * .7); cel(c, 'M-2 10 L2 -6 C-2 -22 8 -34 16 -36 C18 -22 12 -8 5 -4 L1 10 Z', '#fff', '#b9b4dc', { lw: 2.5 }); c.restore();
  },
  golem(c, e) {
    const w = Math.sin(e.t * 5) * (Math.abs(e.vx) > 5 ? 5 : 1), a = e.wind || 0, [b, s, g] = e.pal === 'cave' ? ['#6f86a3', '#47597a', '#6ff0e4'] : e.pal === 'lava' ? ['#5c4a52', '#392c38', '#ff8a3a'] : e.pal === 'snow' ? ['#b9d6ee', '#7ea5cf', '#4ea8ff'] : ['#8a8794', '#5b586c', '#c78bff'];
    cel(c, P(`M-30 0 L-32 -26 L-8 -28 L-8 0 Z`), b, s); cel(c, P(`M10 0 L10 -28 L34 -26 L32 0 Z`), b, s);
    c.translate(0, w * .5); cel(c, 'M-40 -30 C-52 -60 -46 -96 -20 -106 L22 -106 C48 -96 54 -60 42 -30 L20 -20 L-18 -20 Z', b, s, { sx: -7, sy: -8, lw: 4 }); line(c, 'M-24 -40 l10 -12 l-6 -12 M28 -88 l-8 10 l8 8', s, 3); cel(c, 'M0 -66 L12 -52 L0 -36 L-12 -52 Z', g, g, { lw: 3 }); glow(c, 0, -51, 26, g, .4);
    cel(c, 'M-14 -96 L-10 -124 L22 -128 L30 -100 L14 -90 Z', b, s, { lw: 4 }); c.fillStyle = OUT; c.fill(P('M0 -114 L26 -117 L27 -106 L2 -103 Z')); dot(c, 9, -110, 3.5, g); dot(c, 20, -111, 3.5, g);
    for (const k of [-1, 1]) { c.save(); c.translate(k * 42, -88); c.rotate(-a * 2.2 * (k > 0 ? 1 : .9) + w * .02 * k); cel(c, 'M-15 -8 C-22 20 -20 40 -20 56 L-10 72 L12 72 L20 54 C20 30 16 6 12 -8 Z', b, s, { lw: 4 }); c.restore(); }
  },
};

/* ---------- bosses ---------- */
function drawThornwick(c, b) {
  const st = b.stage || 0, w = Math.sin(b.t * 6) * (Math.abs(b.vx) > 20 ? 12 : 0), br = Math.sin(b.t * 2) * 2; c.save(); if (b.stun > 0) c.rotate(Math.sin(b.t * 20) * .02);
  for (const [x, k, cb] of [[-30, 1, '#39503f'], [28, -1, '#4b6650']]) { cel(c, P(`M${x - 18 + w * k} 0 L${x - 14} -58 L${x + 16} -58 L${x + 22 + w * k} 0 Z`), cb, '#263a30', { lw: 4 }); cel(c, P(`M${x - 24 + w * k} 2 Q${x + w * k} -26 ${x + 30 + w * k} 2 Z`), '#7e6a48', '#554530', { lw: 4 }); }
  c.translate(0, br); c.rotate(b.lean || 0);
  cel(c, `M-50 -150 C-90 -130 -100 -60 -84 -20 L-66 -36 L-56 -16 L-40 -44 Z`, '#6a2c4b', '#431832', { lw: 4 });
  // back arm
  c.save(); c.translate(-52, -136); c.rotate(.25 + (b.arm2 || 0)); cel(c, 'M-16 -10 C-24 20 -20 46 -16 66 L14 66 C20 40 18 10 14 -8 Z', '#4b6650', '#2f4438', { lw: 4 }); cel(c, 'M-18 60 Q0 92 18 60 Q0 50 -18 60 Z', '#7e6a48', '#554530', { lw: 4 }); c.restore();
  cel(c, 'M-56 -60 C-70 -110 -62 -156 -34 -164 L36 -164 C66 -154 70 -110 54 -60 Q0 -34 -56 -60 Z', '#5f7f60', '#3b5644', { lw: 5, sx: -9, sy: -9, hi: 'rgba(255,255,255,.25)', hp: [-30, -138, 14, 8, -.6] });
  line(c, 'M-52 -96 Q0 -70 52 -96', OUT, 9); line(c, 'M-52 -96 Q0 -70 52 -96', '#b08a4a', 5); line(c, 'M0 -162 L0 -86', '#3b5644', 4);
  line(c, 'M-46 -70 C-20 -110 20 -90 44 -140', OUT, 11); line(c, 'M-46 -70 C-20 -110 20 -90 44 -140', '#7a4f3a', 6); for (const [x, y, r] of [[-26, -92, -1], [2, -101, .4], [28, -118, -.4]]) { c.save(); c.translate(x, y); c.rotate(r); cel(c, 'M-5 3 L0 -14 L5 3 Z', '#d9c79a', '#a08a5c', { lw: 2.5 }); c.restore(); }
  // the word seal on his chest
  if (b.seal) drawSeal(c, cs(b.seal), 0, -118, b.t);
  // head
  c.save(); c.translate(8, -170); c.rotate((b.stun > 0 ? .25 : 0) + Math.sin(b.t * 2) * .02);
  for (const k of [-1, 1]) { c.save(); c.scale(k, 1); line(c, 'M18 -46 C34 -62 40 -78 34 -100 M36 -70 C48 -74 56 -84 56 -96', OUT, 12); line(c, 'M18 -46 C34 -62 40 -78 34 -100 M36 -70 C48 -74 56 -84 56 -96', '#8a5c40', 7); c.restore(); }
  cel(c, 'M-34 0 L-38 -36 C-34 -66 34 -66 40 -36 L36 0 Q18 14 2 16 Q-18 14 -34 0 Z', '#7f9c78', '#4c6a54', { lw: 5, sx: -7, hi: 'rgba(255,255,255,.35)', hp: [-16, -44, 9, 6, -.5] }); c.fillStyle = OUT; c.fill(P('M-22 -28 L-2 -20 L10 -20 L34 -30 L30 -10 L10 -8 L10 10 L-2 10 L-2 -8 L-18 -10 Z'));
  const ec = st > 1 ? '#ff5a3a' : st > 0 ? '#ff9a3d' : '#ffe07a'; if (b.stun > 0) { line(c, 'M-15 -20 l8 6 m0 -6 l-8 6 M16 -20 l8 6 m0 -6 l-8 6', ec, 3); } else { dot(c, -11, -17, 5, ec, 4); dot(c, 20, -18, 5, ec, 4); glow(c, 4, -18, 28, ec, .35); } c.restore();
  // sword arm
  c.save(); c.translate(54, -140); c.rotate(b.arm ?? .3); cel(c, 'M-16 -12 C-22 20 -18 40 -14 62 L16 62 C22 36 20 8 16 -10 Z', '#5f7f60', '#3b5644', { lw: 4 }); c.translate(2, 70); c.rotate(-1.5);
  cel(c, 'M-10 -14 L-12 -150 L4 -186 L18 -150 L14 -14 Z', '#c9d7b8', '#7f9a7c', { lw: 5, sx: -7, sy: 0 }); for (let i = 0; i < 5; i++) { cel(c, P(`M${i % 2 ? 14 : -11} ${-40 - i * 24} l${i % 2 ? 16 : -16} -8 l${i % 2 ? -16 : 16} -10 Z`), '#a8bd97', '#6f8a6b', { lw: 3 }); } line(c, 'M-24 -10 L28 -10', OUT, 14); line(c, 'M-24 -10 L28 -10', '#b08a4a', 8); cel(c, 'M-16 -8 Q2 26 20 -8 Z', '#7e6a48', '#554530', { lw: 4 }); c.restore();
  c.restore();
}
function drawSeal(c, word, x, y, t) { // a paper seal with the word that breaks it
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * .05); const s = 1 + Math.sin(t * 6) * .04; c.scale(s, s); glow(c, 0, 0, 58, '#ffe07a', .35);
  cel(c, 'M-44 -20 L-36 -16 L-30 -22 L30 -22 L36 -16 L44 -20 L44 20 L36 16 L30 22 L-30 22 L-36 16 L-44 20 Z', '#fff3d2', '#e3c893', { lw: 4 }); c.fillStyle = '#b8283f'; c.font = '900 30px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, 0, 2); c.restore();
}
function drawBlot(c, b) { // King Blot floats: 0,0 is the middle of his body
  const t = b.t, h = b.hurtT > 0, f = i => Math.sin(t * 3 + i * 1.7) * 9; c.save(); c.scale(b.sc || 1, b.sc || 1);
  const p = new Path2D(`M-90 130 C-130 60 -120 -40 -70 -86 C-40 -112 40 -112 70 -86 C120 -40 130 60 92 130 Q${78 + f(0)} 176 ${62 + f(1)} 132 Q${46 + f(2)} 190 ${26 + f(2)} 138 Q${10 + f(3)} 184 ${-8 + f(3)} 138 Q${-26 + f(4)} 196 ${-42 + f(4)} 136 Q${-62 + f(5)} 176 -90 130 Z`);
  glow(c, 0, 10, 190, b.stage > 1 ? '#c0306a' : '#6a3ad0', .22); cel(c, p, '#2f2550', '#191230', { lw: 5, sx: -14, sy: -12, line: '#0d0920' });
  c.save(); c.clip(p); c.font = '900 26px ' + FONT; c.textAlign = 'center'; for (let i = 0; i < 12; i++) { const y = ((i * 37 + t * 22) % 250); c.globalAlpha = .5 * Math.sin(y / 250 * Math.PI); c.fillStyle = i % 3 ? '#7a62c9' : '#d08cff'; c.fillText('ABCDEFGHIKLNOPSTUWXYZ'[(i * 7) % 21], Math.sin(i * 2.4) * 76, 150 - y); } c.restore();
  cel(c, 'M-60 -78 C-40 -56 40 -56 60 -78 C66 -60 50 -40 0 -38 C-50 -40 -66 -60 -60 -78 Z', '#8c2f55', '#5c1a3c', { lw: 4 });
  c.save(); c.translate((b.look || 0) * 6, -112 + Math.sin(t * 2) * 3); c.rotate(h ? .1 : 0); cel(c, 'M-46 -30 C-46 -62 46 -62 46 -30 C46 10 24 44 0 50 C-24 44 -46 10 -46 -30 Z', '#f7eeda', '#cbb596', { lw: 5, sx: -8, sy: -4 });
  const ec = b.stage > 1 ? '#ff4d6d' : '#c78bff'; if (b.stun > 0) line(c, 'M-28 -22 l16 14 m0 -14 l-16 14 M12 -22 l16 14 m0 -14 l-16 14', OUT, 5); else { c.fillStyle = OUT; c.fill(P('M-34 -26 Q-16 -30 -8 -10 Q-24 2 -34 -26 Z M34 -26 Q16 -30 8 -10 Q24 2 34 -26 Z')); dot(c, -19 + (b.look || 0) * 2, -15, 4.5, ec); dot(c, 19 + (b.look || 0) * 2, -15, 4.5, ec); }
  if (b.mouth) { dot(c, 0, 20, 12, OUT, 10 * b.mouth + 2); } else line(c, 'M-16 18 Q0 10 16 18', OUT, 4); line(c, 'M-30 4 Q-32 20 -28 34 M28 2 Q30 16 27 28', OUT, 4);
  cel(c, 'M-44 -46 L-52 -92 L-26 -70 L0 -102 L26 -70 L52 -92 L44 -46 Q0 -60 -44 -46 Z', '#f0bf4c', '#b57f28', { lw: 5, hi: 'rgba(255,255,255,.6)', hp: [-22, -64, 6, 3, .6] }); dot(c, 0, -68, 7, OUT); dot(c, 0, -68, 4.5, '#d8506e'); c.restore();
  if (b.seal) drawSeal(c, cs(b.seal), 0, 24, t);
  c.restore();
}
function drawHand(c, h) { c.save(); c.scale(h.side, 1); const g = h.grip || 0; for (let i = 0; i < 4; i++) { c.save(); c.translate(-24 + i * 16, -10); c.rotate((i - 1.5) * .16 * (1 - g)); cel(c, P(`M-8 6 C-10 -20 -8 -34 0 -${44 - g * 22} C8 -34 10 -20 8 6 Z`), '#3b2f63', '#1f1738', { lw: 4, line: '#0d0920' }); c.restore(); } cel(c, 'M-34 -8 C-36 22 -18 40 2 40 C26 40 38 16 34 -10 Q0 -22 -34 -8 Z', '#3b2f63', '#1f1738', { lw: 4, line: '#0d0920' }); c.save(); c.translate(-32, 8); c.rotate(-.8 + g * .6); cel(c, 'M-8 8 C-12 -12 -8 -26 0 -30 C10 -24 10 -8 8 8 Z', '#3b2f63', '#1f1738', { lw: 4, line: '#0d0920' }); c.restore(); cel(c, 'M-22 34 Q2 46 26 32 L24 46 Q2 56 -20 46 Z', '#f0bf4c', '#b57f28', { lw: 3 }); c.restore(); }

/* ---------- friends ---------- */
function drawQuill(c, t, talk) { // the owl who helps Rippa
  c.save(); c.translate(0, Math.sin(t * 2.5) * 2); const f = Math.sin(t * 10) * (talk ? .22 : .04);
  line(c, 'M-8 0 l-4 5 m4 -5 l1 6 M8 0 l-3 6 m3 -6 l5 5', '#d9903a', 3.5);
  cel(c, 'M-24 -20 C-30 -58 -20 -72 0 -72 C20 -72 30 -58 24 -20 C20 2 -20 2 -24 -20 Z', '#b5673f', '#7e4130', { lw: 3.5, sx: -5 }); cel(c, 'M-14 -16 C-18 -36 18 -36 14 -16 C10 0 -10 0 -14 -16 Z', '#f6e3bf', '#dcbd8e', { lw: 0 }); line(c, 'M-6 -22 l4 4 l4 -4 M0 -13 l4 4 l4 -4 M-10 -12 l3 3 l3 -3', '#b98f5c', 2);
  for (const k of [-1, 1]) { c.save(); c.scale(k, 1); c.translate(22, -38); c.rotate(-f - .05); cel(c, 'M-3 -8 C12 -4 14 16 6 32 C-2 24 -6 8 -3 -8 Z', '#96502f', '#653222', { lw: 3 }); c.restore(); cel(c, P(`M${k * 10} -66 L${k * 26} -84 L${k * 24} -56 Z`), '#96502f', '#653222', { lw: 3 }); }
  const bl = (t % 3.4) < .12 ? .15 : 1; for (const k of [-1, 1]) { dot(c, k * 11, -51, 11.5, '#fff6df'); c.lineWidth = 3; c.strokeStyle = '#d9a640'; c.stroke(); dot(c, k * 11, -51, 5.5, OUT, 6.5 * bl); dot(c, k * 11 - 2, -53, 1.9, '#fff', 1.9 * bl); } line(c, 'M-2 -52 L2 -52', '#d9a640', 3); cel(c, 'M-5 -45 L5 -45 L0 -35 Z', '#f0a83e', '#c17a26', { lw: 2.5 });
  c.save(); c.translate(24, -70); c.rotate(.5); cel(c, 'M-2 16 L0 0 C-8 -16 0 -32 12 -40 C16 -24 12 -8 4 0 L1 16 Z', '#4fc3c9', '#2a8794', { lw: 2.5 }); c.restore(); c.restore();
}
const portraits = {};
function portrait(who, mood) { // a picture for the talk box
  const k = who + (mood || ''); if (portraits[k]) return portraits[k];
  const c = mk(300, 300), g = c.getContext('2d');
  const bg = { rippa: ['#f3dfb4', '#e9c987'], quill: ['#a9dcd6', '#7cc1bd'], thorn: ['#c98a8f', '#a55f6d'], blot: ['#6f5aa8', '#4d3c82'] }[who]; g.fillStyle = bg[0]; g.fillRect(0, 0, 300, 300); g.fillStyle = bg[1]; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(150, 170); g.arc(150, 170, 300, i / 9 * TAU, (i + .5) / 9 * TAU); g.fill(); }
  if (who === 'rippa') { const i = IMG['p_' + (mood || 'calm')], s = 318 / i.height; g.drawImage(i, 150 - i.width * s / 2, 4, i.width * s, 318); }
  else if (who === 'quill') { g.translate(150, 296); g.scale(3, 3); drawQuill(g, 1, false); }
  else if (who === 'thorn') { g.translate(140, 480); g.scale(1.35, 1.35); drawThornwick(g, { t: 1, vx: 0, arm: .3 }); }
  else { g.translate(150, 320); g.scale(1.45, 1.45); drawBlot(g, { t: 1, stage: 0 }); }
  return portraits[k] = c;
}

/* ---------- things to find ---------- */
function drawGem(c, x, y, t, k = 0) { const s = Math.abs(Math.cos(t * 2.6 + k)) * .75 + .25; c.save(); c.translate(x, y + Math.sin(t * 3 + k) * 3); c.scale(s, 1); cel(c, 'M0 -13 L10 -4 L6 11 L-6 11 L-10 -4 Z', '#5fe3df', '#2596ae', { lw: 2.5, sx: -4, sy: -3 }); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(P('M-5 -4 L0 -10 L1 -3 Z')); c.restore(); }
function drawHeart(c, x, y, s, full = 1) { c.save(); c.translate(x, y); c.scale(s, s); const d = 'M0 11 C-20 -3 -13 -15 -6 -13 C-2 -12 0 -8 0 -6 C0 -8 2 -12 6 -13 C13 -15 20 -3 0 11 Z'; if (full) { cel(c, d, '#f2516b', '#b02a50', { lw: 3 }); c.fillStyle = '#ffd5dc'; c.fill(P('M-9 -7 q1 -4 4 -3 q-2 1 -3 4 Z')); } else { c.fillStyle = 'rgba(31,25,48,.55)'; c.fill(P(d)); line(c, d, OUT, 3); } c.restore(); }
function drawTome(c, word, t) { c.save(); c.translate(0, -34 + Math.sin(t * 2) * 5); glow(c, 0, 0, 50 + Math.sin(t * 4) * 4, '#ffe07a', .4); c.rotate(Math.sin(t * 1.4) * .08); const col = SPELLS[word]; cel(c, 'M-24 -28 L20 -28 Q26 -28 26 -22 L26 28 L-20 28 Q-26 28 -26 22 L-26 -24 Q-26 -28 -24 -28 Z', col.col, col.dark, { lw: 4, sx: -5 }); c.fillStyle = '#fff3d2'; c.fillRect(-19, 20, 44, 6); line(c, 'M-18 -28 L-18 20', OUT, 2.5); c.fillStyle = '#fff'; c.font = '900 19px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = OUT; c.strokeText(word, 4, -3); c.fillText(word, 4, -3); c.restore(); }
function drawLantern(c, on, t) { // checkpoint
  line(c, 'M0 0 L0 -66', OUT, 11); line(c, 'M0 0 L0 -66', '#8a6242', 5); cel(c, 'M-16 2 Q0 -14 16 2 Z', '#7f8396', '#565a70', { lw: 3 }); line(c, 'M0 -66 Q18 -78 22 -60', OUT, 8); line(c, 'M0 -66 Q18 -78 22 -60', '#8a6242', 3.5);
  c.save(); c.translate(22, -56); c.rotate(Math.sin(t * 2) * .1); if (on) glow(c, 0, 14, 46 + Math.sin(t * 7) * 3, '#55f0e0', .6); cel(c, 'M-10 2 L10 2 L13 24 L-13 24 Z', on ? '#9ffbf0' : '#6b7086', on ? '#3fcfc9' : '#4a4e63', { lw: 3 }); if (on) star(c, 0, 13, 9, '#fff', t); line(c, 'M-12 1 L12 1 M-14 25 L14 25', OUT, 6); c.restore();
}
function drawSpring(c, k) { const q = 1 - k * .5; cel(c, 'M-8 0 L-10 -22 L10 -22 L8 0 Z', '#f2e2c4', '#cdb48c', { lw: 3 }); c.save(); c.translate(0, -18); c.scale(1 + k * .25, q); cel(c, 'M-32 0 C-34 -28 34 -28 32 0 Q0 10 -32 0 Z', '#e4574f', '#a8323f', { lw: 3.5 }); dot(c, -14, -12, 5, '#fff1da', 3.5); dot(c, 6, -16, 6, '#fff1da', 3.5); dot(c, 20, -7, 4, '#fff1da', 3); c.restore(); }
function drawPowerCrystal(c, on, t) { cel(c, 'M-18 0 L-14 -14 L14 -14 L18 0 Z', '#7f8396', '#565a70', { lw: 3 }); if (on) glow(c, 0, -34, 44, '#ffe95c', .5); cel(c, 'M0 -62 L13 -44 L8 -14 L-8 -14 L-13 -44 Z', on ? '#ffe95c' : '#77809c', on ? '#e8a72c' : '#515a78', { lw: 3.5, sx: -5, sy: 0 }); if (!on) { c.save(); c.translate(0, -36); c.globalAlpha *= .6 + Math.sin(t * 4) * .4; line(c, 'M3 -11 L-4 1 L3 1 L-3 12', '#ffe95c', 3); c.restore(); } }
function drawChest(c, open) { if (open) { cel(c, 'M-26 -22 L-24 -48 Q0 -58 24 -48 L26 -22 Z', '#7a4a2e', '#52301f', { lw: 3.5 }); } cel(c, 'M-26 0 L-28 -26 L28 -26 L26 0 Z', '#b57440', '#7d4a2b', { lw: 3.5 }); if (!open) cel(c, 'M-28 -24 C-28 -48 28 -48 28 -24 Z', '#c98548', '#8d5630', { lw: 3.5 }); line(c, 'M-15 -26 L-14 -1 M15 -26 L14 -1', '#e8bd55', 5); cel(c, 'M-6 -30 L6 -30 L6 -16 L0 -12 L-6 -16 Z', '#f3cf62', '#bd8f31', { lw: 2.5 }); }
function drawPortal(c, t, on) { // the end gate: an open book of light
  c.save(); cel(c, 'M-54 0 L-54 -84 C-54 -144 54 -144 54 -84 L54 0 L36 0 L36 -82 C36 -120 -36 -120 -36 -82 L-36 0 Z', '#d8d2e6', '#9a92b8', { lw: 4 }); line(c, 'M-54 -30 L-36 -30 M-54 -62 L-36 -62 M36 -30 L54 -30 M36 -62 L54 -62', OUT, 2.5); c.save(); c.clip(P('M-36 0 L-36 -82 C-36 -120 36 -120 36 -82 L36 0 Z')); c.fillStyle = on ? '#2f7fb5' : '#40385c'; c.fillRect(-40, -130, 80, 130);
  if (on) for (let i = 0; i < 4; i++) { c.fillStyle = ['#46b4d6', '#7ee6e4', '#c8fff2', '#fff'][i]; c.save(); c.translate(0, -56); c.rotate(t * (1 + i * .4)); c.scale(1, 1.4); star(c, 0, 0, 46 - i * 11, c.fillStyle, 0, 5, .62); c.restore(); } c.restore(); if (on) glow(c, 0, -60, 78, '#7ee6e4', .3); cel(c, 'M0 -148 L10 -134 L0 -120 L-10 -134 Z', '#5fe3df', '#2596ae', { lw: 3.5 }); c.restore();
}
function drawLetterTile(c, ch, x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 2.4) * 4); glow(c, 0, 0, 34, '#ffd34d', .4); c.rotate(Math.sin(t * 1.7) * .12); cel(c, 'M-18 -14 Q-18 -18 -14 -18 L14 -18 Q18 -18 18 -14 L18 14 Q18 18 14 18 L-14 18 Q-18 18 -18 14 Z', '#ffd86b', '#d5952f', { lw: 3.5 }); c.fillStyle = '#6b3517'; c.font = '900 25px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, 2); c.restore(); }
function drawSign(c) { line(c, 'M0 0 L0 -26', OUT, 10); line(c, 'M0 0 L0 -26', '#8a6242', 5); cel(c, 'M-28 -54 L28 -57 L31 -25 L-27 -23 Z', '#c99257', '#93633a', { lw: 3.5 }); line(c, 'M-17 -45 L18 -47 M-17 -35 L10 -37', '#5f3c22', 3.5); }
function drawCow(c, t) { c.save(); for (const x of [-34, -20, 18, 32]) cel(c, P(`M${x - 6} -16 L${x - 5} 2 L${x + 6} 2 L${x + 6} -16 Z`), '#fff', '#c9c3da', { lw: 3 }); cel(c, 'M-48 -30 C-52 -66 -20 -70 10 -66 C40 -66 48 -46 44 -24 C36 -6 -40 -4 -48 -30 Z', '#fff', '#cfc9de', { lw: 4 }); c.save(); c.clip(P('M-48 -30 C-52 -66 -20 -70 10 -66 C40 -66 48 -46 44 -24 C36 -6 -40 -4 -48 -30 Z')); dot(c, -28, -56, 16, '#3a3148', 12); dot(c, 6, -30, 15, '#3a3148', 11); dot(c, 34, -62, 12, '#3a3148', 10); c.restore(); dot(c, 10, -8, 9, '#f2a2b4', 6); line(c, 'M-48 -46 q-14 4 -12 22', OUT, 4); c.translate(50, -58); cel(c, 'M-16 -22 C-10 -34 18 -34 20 -20 C26 -4 22 14 8 16 C-10 16 -22 0 -16 -22 Z', '#fff', '#cfc9de', { lw: 4 }); cel(c, 'M-8 2 C-6 -8 24 -8 24 4 C24 18 -6 18 -8 2 Z', '#f6b3c0', '#d98499', { lw: 3 }); dot(c, 3, 5, 2.5, OUT); dot(c, 14, 5, 2.5, OUT); eye(c, -3, -14, 5, 1); eye(c, 13, -14, 5, 1); line(c, 'M-14 -28 q-8 -4 -6 -12 M16 -30 q8 -4 6 -12', OUT, 6); line(c, 'M-14 -28 q-8 -4 -6 -12 M16 -30 q8 -4 6 -12', '#f2e2c4', 3); c.restore(); }
function drawBee(c, t) { const f = Math.sin(t * 60) * .5; for (const k of [-1, 1]) { c.save(); c.translate(-1, -7); c.rotate(k * .5 + f); dot(c, 0, -8, 5, 'rgba(230,250,255,.9)', 9); c.lineWidth = 1.5; c.strokeStyle = OUT; c.stroke(); c.restore(); } cel(c, 'M-11 0 C-11 -9 11 -9 11 0 C11 9 -11 9 -11 0 Z', '#ffd23f', '#e39a1f', { lw: 2.5 }); line(c, 'M-3 -6 L-3 6 M3 -6 L3 6', OUT, 3); dot(c, 8, -2, 1.8, OUT); line(c, 'M-11 0 L-15 0', OUT, 2.5); }
function drawAxe(c, s = 1) { c.save(); c.scale(s, s); line(c, 'M0 26 L0 -26', OUT, 10); line(c, 'M0 26 L0 -26', '#9a6a42', 5); for (const k of [-1, 1]) { c.save(); c.scale(k, 1); cel(c, 'M4 -24 C22 -34 30 -20 28 -2 C20 -10 12 -10 4 -8 Z', '#e6ebf5', '#93a0c4', { lw: 3 }); c.restore(); } c.restore(); }
