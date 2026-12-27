/* Handwriting: letter shapes, and a recogniser that turns ink strokes into spell words.
   It never tries to read free text. It only asks "which known spell is this most like?".
   Every letter is compared as a cloud of points, so stroke order and direction do not matter. */
const [LETTERS, SMALL] = (() => {
  // Each letter: list of variants. Variant = strokes. Stroke = path in a 0..100 box (y down).
  // "x,y" is a line point, "qx,y x,y" is a curve (control point, then end point).
  const D = {
    A: ['0,100 50,0 100,100|20,62 80,62', '0,100 50,0 100,100 12,58', '0,100 50,0 100,100', '0,100 q10,0 50,0 q90,0 100,100|8,60 92,60'],
    B: ['0,0 0,100|0,0 q75,0 70,25 q65,48 0,48 q88,50 82,76 q76,100 0,100', '0,100 0,0 q80,0 70,28 q60,48 5,48 q95,50 85,78 q70,104 0,98'],
    C: ['90,15 q60,-10 25,10 q-15,50 20,90 q60,112 92,82', '80,0 q0,0 0,50 q0,100 80,100'],
    E: ['0,0 0,100|0,0 70,0|0,50 60,50|0,100 70,100', '70,0 0,0 0,100 70,100|0,50 60,50', '80,8 q10,-15 8,22 q15,46 55,48 q0,50 2,78 q15,115 82,90', '75,0 0,0 0,50 60,50 0,50 0,100 75,100'],
    F: ['0,0 0,100|0,0 70,0|0,48 58,48', '75,0 0,0 0,100|0,48 58,48', '0,100 0,0 75,0|0,48 58,48'],
    G: ['92,15 q60,-10 25,10 q-15,50 20,90 q80,115 92,55 52,55', '92,15 q60,-10 25,10 q-15,50 20,90 q70,112 90,60|50,58 100,58|92,58 92,100', '92,12 q55,-12 22,12 q-15,50 20,90 q60,110 88,85 88,55 55,55'],
    H: ['0,0 0,100|80,0 80,100|0,50 80,50', '0,0 0,100 0,50 80,50 80,0 80,100'],
    I: ['0,0 0,100', '0,0 60,0|30,0 30,100|0,100 60,100', '0,0 60,0 30,0 30,100 0,100 60,100'],
    L: ['0,0 0,100 65,100', '0,0 0,85 q5,100 60,98'],
    N: ['0,100 0,0 80,100 80,0', '0,0 0,100|0,0 80,100|80,100 80,0', '0,100 0,0 q20,60 80,100 80,0'],
    O: ['50,0 q0,0 0,50 q0,100 50,100 q100,100 100,50 q100,0 50,0', '40,0 q0,5 0,50 q5,100 40,100 q75,95 75,50 q75,5 40,0', '50,0 q0,5 5,50 q0,95 50,98 q95,98 95,50 q95,5 40,5 60,-8'],
    P: ['0,0 0,100|0,0 q80,-5 78,28 q75,58 0,55', '0,100 0,0 q80,-5 78,28 q75,58 0,55', '0,0 0,100 0,0 q90,5 72,36 q50,60 2,50'],
    S: ['80,12 q45,-12 15,8 q-8,35 40,48 q95,62 76,88 q40,112 0,88', '78,8 q0,-10 4,25 q10,48 44,50 q85,55 78,80 q60,108 0,92'],
    T: ['0,0 80,0|40,0 40,100', '0,0 80,0 40,0 40,100'],
    U: ['0,0 0,60 q5,100 40,100 q78,100 80,60 80,0', '0,0 q0,100 40,100 q80,100 80,0'],
    W: ['0,0 25,100 50,20 75,100 100,0', '0,0 q5,100 28,100 q50,95 50,30 q52,95 75,100 q100,95 100,0', '0,0 25,100 50,0 75,100 100,0'],
    X: ['0,0 80,100|80,0 0,100', '0,0 q50,40 80,100|80,0 q35,50 0,100'],
    Y: ['0,0 40,50|80,0 40,50 40,100', '0,0 38,55|80,0 38,55 10,100', '0,0 40,50 80,0 40,50 40,100'],
    Z: ['0,0 80,0 0,100 80,100', '0,0 80,0 0,100 80,100|18,50 62,50', '0,8 q40,-8 75,5 q50,40 5,95 q45,85 85,98'],
  };
  // Small letters. Tall ones start at 0, short ones at 42, the line is at 100 and tails go down to 140.
  const d = {
    a: ['54,50 q30,32 8,52 q-8,86 20,98 q46,98 54,66|54,42 54,100', '54,50 q30,32 8,52 q-8,86 20,98 q46,98 54,56 54,44 54,86 q56,102 68,97', '6,50 q30,32 48,48 52,60 52,100|52,68 q12,62 4,82 q4,102 26,100 q46,96 52,82'],
    b: ['0,0 0,100|0,60 q14,40 34,42 q58,46 56,72 q54,100 28,100 q8,98 0,84', '0,0 0,100 0,62 q20,38 40,44 q60,54 54,80 q40,106 0,94', '0,0 0,88 q20,110 44,94 q62,70 46,50 q20,36 0,66'],
    c: ['54,52 q38,36 20,44 q-4,60 2,80 q14,106 54,90'],
    e: ['2,70 56,68 q54,42 30,40 q2,42 0,72 q4,102 32,100 q48,98 56,88', '0,80 q55,68 48,46 q30,30 8,54 q-2,104 30,100 q48,98 62,84'],
    f: ['46,8 q20,-10 18,26 18,100|0,42 42,42', '50,8 q26,-10 22,30 20,112 q14,142 -6,132|0,42 44,42'],
    g: ['54,50 q30,32 8,52 q-8,86 20,98 q46,98 54,66|54,42 54,118 q46,148 4,132', '54,50 q30,32 8,52 q-8,86 20,98 q46,98 54,56 54,44 54,118 q46,148 4,132'],
    h: ['0,0 0,100|0,62 q14,40 32,42 q50,44 50,66 50,100', '0,0 0,100 0,64 q20,36 40,46 q50,54 50,100'],
    i: ['0,42 0,100|0,12 2,18', '0,42 0,84 q2,102 18,96|0,12 2,18'],
    l: ['0,0 0,100', '0,0 0,86 q2,102 22,97', '0,92 q48,40 34,6 q18,-10 16,60 q18,108 52,92'],
    n: ['0,42 0,100|0,62 q14,40 32,42 q50,44 50,66 50,100', '0,42 0,100 0,64 q20,34 40,46 q50,54 50,100'],
    o: ['28,42 q0,42 0,71 q0,100 28,100 q56,100 56,71 q56,42 28,42', '30,42 q2,44 4,72 q4,98 28,99 q54,98 54,70 q52,42 22,44 38,36'],
    p: ['0,42 0,140|0,60 q14,40 34,42 q58,46 56,72 q54,100 28,100 q8,98 0,84', '0,42 0,140 0,62 q20,36 42,44 q62,60 52,86 q36,108 0,92'],
    s: ['50,50 q28,36 8,46 q-2,64 26,70 q58,78 48,92 q26,108 0,93'],
    t: ['20,8 20,84 q22,102 44,96|0,42 42,42', '20,8 20,100|0,42 42,42'],
    u: ['0,42 0,76 q2,100 24,100 q46,98 50,74|50,42 50,100', '0,42 0,76 q4,104 28,99 q48,92 50,42 50,86 q52,102 64,97', '0,42 0,74 q2,100 25,100 q50,100 50,74 50,42'],
    w: ['0,42 20,100 38,52 56,100 76,42', '0,42 q0,100 20,100 q38,98 38,56 q40,100 58,100 q78,98 78,42'],
    x: ['0,42 50,100|50,42 0,100', '0,46 q18,36 26,70 q34,106 52,94|52,44 0,100'],
    y: ['0,42 28,98|56,42 14,140', '0,42 q2,98 26,98 q48,96 52,42 52,118 q44,148 4,134', '0,42 q2,98 26,98 q48,96 52,70|52,42 52,118 q44,148 4,134'],
    z: ['0,42 48,42 0,100 50,100', '0,46 q28,34 46,45 q34,72 2,98 q28,90 52,99'],
  };
  const parse = s => s.split('|').map(st => {
    const pts = [], tk = st.trim().split(/\s+/).map(t => ({ q: t[0] === 'q', p: t.replace('q', '').split(',').map(Number) }));
    for (let i = 0; i < tk.length; i++) {
      if (tk[i].q && pts.length && i + 1 < tk.length) {
        // "qcx,cy x,y" – an end point may itself start with q only when it opens the next curve
        const [x0, y0] = pts[pts.length - 1], [cx, cy] = tk[i].p; let [x, y] = tk[i + 1].p;
        for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y]); }
        i++;
      } else pts.push(tk[i].p.slice());
    }
    return pts;
  });
  const read = t => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.map(parse)]));
  return [read(D), read(d)];
})();

const Recog = (() => {
  const N = 28, NW = 54;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const len = s => { let l = 0; for (let i = 1; i < s.length; i++) l += dist(s[i - 1], s[i]); return l; };
  // Spread n points evenly along all strokes. Each point also keeps its line angle.
  function resample(strokes, n) {
    const L = strokes.map(len), total = L.reduce((a, b) => a + b, 0) || 1, out = [];
    const step = total / (n - 1); let need = 0;
    strokes.forEach((s, si) => {
      if (L[si] < total * .01) { out.push([s[0][0], s[0][1], 0, 0]); return; }
      let run = 0;
      for (let i = 1; i < s.length; i++) {
        const d = dist(s[i - 1], s[i]); if (!d) continue;
        const ux = (s[i][0] - s[i - 1][0]) / d, uy = (s[i][1] - s[i - 1][1]) / d;
        // double angle, so a line drawn up equals the same line drawn down
        const c2 = ux * ux - uy * uy, s2 = 2 * ux * uy;
        while (need <= run + d + 1e-9) { const t = (need - run); out.push([s[i - 1][0] + ux * t, s[i - 1][1] + uy * t, c2, s2]); need += step; }
        run += d;
      }
      need -= run;
    });
    while (out.length < n) out.push(out[out.length - 1].slice());
    out.length = n; return out;
  }
  function normal(pts, sx) { // sx: 0 keeps the shape, >0 squeezes to a box sx wide
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    const w = c - a, h = d - b, s = Math.max(w, h, 1e-6);
    // thin letters stay thin, everything else is pulled part of the way to a square
    let kx, ky;
    if (sx) { kx = sx / Math.max(w, 1e-6); ky = 1 / Math.max(h, 1e-6); }
    else { const soft = v => Math.pow(v / s, .35); kx = w / s < .22 ? 1 / s : (.35 / s + .65 * soft(w) / Math.max(w, 1e-6)); ky = h / s < .22 ? 1 / s : (.35 / s + .65 * soft(h) / Math.max(h, 1e-6)); }
    const mx = (a + c) / 2, my = (b + d) / 2;
    return pts.map(p => [(p[0] - mx) * kx, (p[1] - my) * ky, p[2], p[3]]);
  }
  const AW = .11, MIX = .012;
  function cloud(A, B) { // two-way nearest point distance
    let sum = 0; const n = A.length, best = new Float64Array(n).fill(1e9);
    for (let i = 0; i < n; i++) {
      let m = 1e9; const p = A[i];
      for (let j = 0; j < n; j++) {
        const q = B[j], dx = p[0] - q[0], dy = p[1] - q[1], da = p[2] - q[2], db = p[3] - q[3];
        const v = dx * dx + dy * dy + AW * AW * (da * da + db * db);
        if (v < m) m = v; if (v < best[j]) best[j] = v;
      }
      sum += Math.sqrt(m);
    }
    for (let j = 0; j < n; j++) sum += Math.sqrt(best[j]);
    return sum / (2 * n);
  }
  const T = {};
  for (const S of [LETTERS, SMALL]) for (const k in S) T[k] = S[k].map(v => normal(resample(v, N), 0)); // 'A' and 'a' are two different shapes
  const own = {}; // the player's own letters, learnt from good spells
  function learn(word, groups, cases) { // cases: which letters were small, for example 'Aaa'
    if (!groups) return;
    groups.forEach((g, i) => { const c = normal(resample(g, N), 0).map(p => p.map(v => Math.round(v * 1000) / 1000)); const k = cases && cases[i] === 'a' ? word[i].toLowerCase() : word[i], L = own[k] || (own[k] = []); L.push(c); if (L.length > 4) L.shift(); });
  }
  const words = {};
  function wordClouds(w) {
    if (words[w]) return words[w];
    const out = [];
    for (const [set, v] of [[LETTERS, 0], [LETTERS, 9], [SMALL, 0], [SMALL, 1]]) for (const gap of [18, 40]) {
      let x = 0; const st = [];
      for (const ch of set === SMALL ? w.toLowerCase() : w) {
        const L = set[ch][Math.min(v, set[ch].length - 1)];
        let a = 1e9, c = -1e9; L.flat().forEach(p => { a = Math.min(a, p[0]); c = Math.max(c, p[0]); });
        L.forEach(s => st.push(s.map(p => [p[0] - a + x, p[1]]))); x += c - a + gap;
      }
      out.push(normal(resample(st, NW), 2));
    }
    return words[w] = out;
  }
  const bounds = s => { let a = 1e9, c = -1e9; for (const p of s) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); } return [a, c]; };

  /* strokes: [[[x,y],...],...] in drawing order.  lexicon: ['ZAP',...]
     returns {word, cost, second, letters, parts} */
  function read(strokes, lexicon) {
    strokes = strokes.filter(s => s.length);
    if (!strokes.length || !lexicon.length) return null;
    const res = {}, low = {}; lexicon.forEach(w => low[w] = w.toLowerCase()); lexicon.forEach(w => res[w] = { cost: 9, letters: 1, per: null });
    const letterCost = (group, ch, memo, key, make) => {
      const k = key + ch; if (memo[k] !== undefined) return memo[k];
      const c = memo[key] || (memo[key] = normal(resample(group || make(), N), 0));
      let m = 9; for (const t of T[ch]) { const v = cloud(c, t); if (v < m) m = v; }
      if (ch === 'I') m += .035; else if (ch === 'l') m += .02; // any straight stem looks like an I, so an I must earn it
      if (own[ch]) for (const t of own[ch]) { const v = cloud(c, t) + .012; if (v < m) m = v; }
      return memo[k] = m;
    };
    // People write ZAP, zap or Zap. Other mixes are possible, but less likely.
    const SETS = [['AAA', 0], ['aaa', 0], ['Aaa', 0], ['AAa', MIX], ['AaA', MIX], ['aAA', MIX], ['aaA', MIX], ['aAa', MIX]];
    const wordCost = (up, low) => { let v = 9, per = null, cases = 'AAA'; for (const [k, more] of SETS) { const p = [0, 1, 2].map(i => k[i] === 'A' ? up[i] : low[i]), c = (p[0] + p[1] + p[2]) / 3 * .8 + Math.max(p[0], p[1], p[2]) * .2 + more; if (c < v) { v = c; per = p; cases = k; } } return { v, per, cases }; };
    const n = strokes.length;
    const orders = [strokes];
    const byX = strokes.slice().sort((a, b) => { const A = bounds(a), B = bounds(b); return A[0] + A[1] - B[0] - B[1]; });
    if (byX.some((s, i) => s !== strokes[i])) orders.push(byX);
    if (n >= 3 && n <= 14) for (const ord of orders) {
      const memo = {}, L = ord.map(len), tot = L.reduce((a, b) => a + b, 0);
      for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
        if (i > 5 || j - i > 5 || n - j > 5) continue;
        const g = [ord.slice(0, i), ord.slice(i, j), ord.slice(j)], keys = ['0-' + i, i + '-' + j, j + '-' + n];
        // a "letter" that is only a dot is not a letter
        const ink = [L.slice(0, i), L.slice(i, j), L.slice(j)].map(v => v.reduce((a, b) => a + b, 0) / tot);
        if (Math.min(...ink) < .05) continue;
        // when the letters sit side by side, groups that overlap are less likely
        const b = g.map(s => { const v = s.map(bounds); return [Math.min(...v.map(q => q[0])), Math.max(...v.map(q => q[1]))]; });
        const all = Math.max(...b.map(q => q[1])) - Math.min(...b.map(q => q[0]));
        const wide = Math.max(...b.map(q => q[1] - q[0]));
        let pen = 0;
        if (all > wide * 1.6) for (let k = 0; k < 2; k++) { const gap = (b[k + 1][0] - b[k][1]) / all; pen += gap < .02 ? Math.min(.05, (.02 - gap) * .3 + .012) : 0; }
        for (const w of lexicon) {
          const q = low[w], b = wordCost([0, 1, 2].map(k => letterCost(g[k], w[k], memo, keys[k])), [0, 1, 2].map(k => letterCost(g[k], q[k], memo, keys[k]))), c = b.v + pen;
          if (c < res[w].cost) res[w] = { cost: c, letters: 3, per: b.per, groups: g, cases: b.cases };
        }
      }
    }
    // Joined-up writing: also try cuts inside a stroke, not only where the pen was lifted
    const bestNow = Math.min(...lexicon.map(w => res[w].cost));
    if (n < 3 || bestNow > .115) {
      const total = strokes.reduce((a, s) => a + len(s), 0), chunk = total / 15, bits = [], ends = [];
      strokes.forEach(s => {
        let cur = [s[0]], run = 0;
        for (let i = 1; i < s.length; i++) {
          const d = dist(s[i - 1], s[i]), k = Math.max(1, Math.ceil(d / (chunk * .34)));
          for (let q = 1; q <= k; q++) {
            const p = [s[i - 1][0] + (s[i][0] - s[i - 1][0]) * q / k, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * q / k];
            cur.push(p); run += d / k;
            if (run >= chunk) { bits.push(cur); ends.push(false); cur = [p]; run = 0; }
          }
        }
        if (run > chunk * .15 || !bits.length) { bits.push(cur); ends.push(true); } else ends[ends.length - 1] = true;
      });
      const M = bits.length, memo = {};
      const grab = (i, j) => { const out = []; for (let k = i; k < j; k++) { if (k > i && !ends[k - 1]) out[out.length - 1] = out[out.length - 1].concat(bits[k].slice(1)); else out.push(bits[k]); } return out; };
      if (M >= 6 && M <= 26) for (let i = 2; i < M - 3; i++) for (let j = i + 2; j < M - 1; j++) {
        const pen = .02 + (ends[i - 1] ? 0 : .006) + (ends[j - 1] ? 0 : .006);
        for (const w of lexicon) {
          const q = low[w], A = () => grab(0, i), B = () => grab(i, j), C = () => grab(j, M), ka = '0-' + i, kb = i + '-' + j, kc = j + '-' + M;
          const a = letterCost(null, w[0], memo, ka, A), a2 = letterCost(null, q[0], memo, ka, A); if (Math.min(a, a2) > .26) continue;
          const b = letterCost(null, w[1], memo, kb, B), b2 = letterCost(null, q[1], memo, kb, B); if (Math.min(b, b2) > .26) continue;
          const z = wordCost([a, b, letterCost(null, w[2], memo, kc, C)], [a2, b2, letterCost(null, q[2], memo, kc, C)]), v = z.v + pen;
          if (v < res[w].cost) res[w] = { cost: v, letters: 3, per: z.per, cases: z.cases, cut: [i, j] };
        }
      }
    }
    // Last idea: look at the whole word as one picture
    const bb = strokes.flat().reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
    if ((bb[2] - bb[0]) > (bb[3] - bb[1]) * 1.05) {
      const c = normal(resample(strokes, NW), 2);
      for (const w of lexicon) {
        const v = Math.min(...wordClouds(w).map(t => cloud(c, t))) * 1.05 + (n < 3 ? .012 : .03);
        if (v < res[w].cost) res[w] = { cost: v, letters: 0, per: null };
      }
    }
    const rank = lexicon.map(w => ({ word: w, ...res[w] })).sort((a, b) => a.cost - b.cost);
    return { word: rank[0].word, cost: rank[0].cost, second: rank[1] ? rank[1].cost : 9, letters: rank[0].letters, per: rank[0].per, groups: rank[0].groups, cases: rank[0].cases, rank };
  }
  const SURE = .088, OK = .15;
  return { read, learn, own, SURE, OK, len };
})();
if (typeof module !== 'undefined') module.exports = { LETTERS, SMALL, Recog };
