/* Handwriting: letter shapes, and a recogniser that turns ink strokes into spell words.
   It never tries to read free text. It only asks "which known spell is this most like?".
   Every letter is compared as a cloud of points, so stroke order and direction do not matter. */
const LETTERS = (() => {
  // Each letter: list of variants. Variant = strokes. Stroke = path in a 0..100 box (y down).
  // "x,y" is a line point, "qx,y x,y" is a curve (control point, then end point).
  const D = {
    A: ['0,100 50,0 100,100|20,62 80,62', '0,100 50,0 100,100 12,58', '0,100 50,0 100,100', '85,30 q60,5 30,20 q-5,50 20,85 q50,115 82,65|86,22 86,75 q86,100 104,96', '0,100 q10,0 50,0 q90,0 100,100|8,60 92,60'],
    B: ['0,0 0,100|0,0 q75,0 70,25 q65,48 0,48 q88,50 82,76 q76,100 0,100', '0,100 0,0 q80,0 70,28 q60,48 5,48 q95,50 85,78 q70,104 0,98', '5,0 5,100|5,60 q40,30 68,55 q80,85 45,100 q20,104 5,88', '5,0 5,95 q60,115 66,72 q60,35 5,65'],
    C: ['90,15 q60,-10 25,10 q-15,50 20,90 q60,112 92,82', '80,0 q0,0 0,50 q0,100 80,100'],
    E: ['0,0 0,100|0,0 70,0|0,50 60,50|0,100 70,100', '70,0 0,0 0,100 70,100|0,50 60,50', '80,8 q10,-15 8,22 q15,46 55,48 q0,50 2,78 q15,115 82,90', '5,55 90,50 q88,5 48,5 q0,8 2,58 q8,105 90,88', '75,0 0,0 0,50 60,50 0,50 0,100 75,100'],
    F: ['0,0 0,100|0,0 70,0|0,48 58,48', '75,0 0,0 0,100|0,48 58,48', '80,10 q35,-15 35,30 35,100|5,45 70,45', '0,100 0,0 75,0|0,48 58,48'],
    G: ['92,15 q60,-10 25,10 q-15,50 20,90 q80,115 92,55 52,55', '92,15 q60,-10 25,10 q-15,50 20,90 q70,112 90,60|50,58 100,58|92,58 92,100', '80,15 q50,-8 18,8 q-10,30 15,52 q55,62 78,25|80,5 80,80 q70,110 10,92', '92,12 q55,-12 22,12 q-15,50 20,90 q60,110 88,85 88,55 55,55', '78,12 q50,-8 18,8 q-8,28 15,48 q60,60 78,12 80,75 q70,112 8,90'],
    H: ['0,0 0,100|80,0 80,100|0,50 80,50', '0,0 0,100|0,60 q35,25 62,50 66,100', '0,0 0,100 0,55 q50,20 65,60 65,100', '0,0 0,100 0,50 80,50 80,0 80,100'],
    I: ['0,0 0,100', '0,0 60,0|30,0 30,100|0,100 60,100', '0,35 0,100|0,2 2,6', '0,0 60,0 30,0 30,100 0,100 60,100'],
    L: ['0,0 0,100 65,100', '10,100 q60,30 45,5 q20,-10 18,60 q20,110 70,92', '0,0 0,85 q5,100 60,98'],
    N: ['0,100 0,0 80,100 80,0', '0,0 0,100|0,0 80,100|80,100 80,0', '0,30 0,100|0,50 q40,15 62,45 66,100', '0,30 0,100 0,55 q45,15 66,50 68,100', '0,100 0,0 q20,60 80,100 80,0'],
    O: ['50,0 q0,0 0,50 q0,100 50,100 q100,100 100,50 q100,0 50,0', '40,0 q0,5 0,50 q5,100 40,100 q75,95 75,50 q75,5 40,0', '50,0 q0,5 5,50 q0,95 50,98 q95,98 95,50 q95,5 40,5 60,-8'],
    P: ['0,0 0,100|0,0 q80,-5 78,28 q75,58 0,55', '0,100 0,0 q80,-5 78,28 q75,58 0,55', '0,0 0,100 0,0 q90,5 72,36 q50,60 2,50'],
    S: ['80,12 q45,-12 15,8 q-8,35 40,48 q95,62 76,88 q40,112 0,88', '78,8 q0,-10 4,25 q10,48 44,50 q85,55 78,80 q60,108 0,92'],
    T: ['0,0 80,0|40,0 40,100', '30,0 30,85 q35,102 65,95|0,32 62,32', '0,0 80,0 40,0 40,100', '35,0 35,100|0,30 70,30'],
    U: ['0,0 0,60 q5,100 40,100 q78,100 80,60 80,0', '0,0 0,65 q10,105 42,95 q70,80 70,0 70,80 q75,100 92,95', '0,0 q0,100 40,100 q80,100 80,0|80,0 80,100'],
    W: ['0,0 25,100 50,20 75,100 100,0', '0,0 q5,100 28,100 q50,95 50,30 q52,95 75,100 q100,95 100,0', '0,0 25,100 50,0 75,100 100,0'],
    X: ['0,0 80,100|80,0 0,100', '0,0 q50,40 80,100|80,0 q35,50 0,100'],
    Y: ['0,0 40,50|80,0 40,50 40,100', '0,0 38,55|80,0 38,55 10,100', '0,0 q5,55 40,50 q75,45 78,0|78,0 78,75 q65,112 8,92', '0,0 40,50 80,0 40,50 40,100', '0,0 q5,60 40,52 q75,40 76,0 78,75 q65,112 8,92'],
    Z: ['0,0 80,0 0,100 80,100', '0,0 80,0 0,100 80,100|18,50 62,50', '0,8 q40,-8 75,5 q50,40 5,95 q45,85 85,98'],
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
  const out = {};
  for (const k in D) out[k] = D[k].map(parse);
  return out;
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
  const AW = .11;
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
  for (const k in LETTERS) T[k] = LETTERS[k].map(v => normal(resample(v, N), 0));
  const own = {}; // the player's own letters, learnt from good spells
  function learn(word, groups) {
    if (!groups) return;
    groups.forEach((g, i) => { const c = normal(resample(g, N), 0).map(p => p.map(v => Math.round(v * 1000) / 1000)); const L = own[word[i]] || (own[word[i]] = []); L.push(c); if (L.length > 4) L.shift(); });
  }
  const words = {};
  function wordClouds(w) {
    if (words[w]) return words[w];
    const out = [];
    for (let v = 0; v < 2; v++) for (const gap of [18, 40]) {
      let x = 0; const st = [];
      for (const ch of w) {
        const L = LETTERS[ch][Math.min(v ? LETTERS[ch].length - 1 : 0, LETTERS[ch].length - 1)];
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
    const res = {}; lexicon.forEach(w => res[w] = { cost: 9, letters: 1, per: null });
    const letterCost = (group, ch, memo, key, make) => {
      const k = key + ch; if (memo[k] !== undefined) return memo[k];
      const c = memo[key] || (memo[key] = normal(resample(group || make(), N), 0));
      let m = 9; for (const t of T[ch]) { const v = cloud(c, t); if (v < m) m = v; }
      if (ch === 'I') m += .035; // any straight stem looks like an I, so an I must earn it
      if (own[ch]) for (const t of own[ch]) { const v = cloud(c, t) + .012; if (v < m) m = v; }
      return memo[k] = m;
    };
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
          const p = [0, 1, 2].map(k => letterCost(g[k], w[k], memo, keys[k]));
          const c = (p[0] + p[1] + p[2]) / 3 * .8 + Math.max(...p) * .2 + pen;
          if (c < res[w].cost) res[w] = { cost: c, letters: 3, per: p, groups: g };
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
          const a = letterCost(null, w[0], memo, '0-' + i, () => grab(0, i)); if (a > .26) continue;
          const b = letterCost(null, w[1], memo, i + '-' + j, () => grab(i, j)); if (b > .26) continue;
          const c = letterCost(null, w[2], memo, j + '-' + M, () => grab(j, M));
          const v = (a + b + c) / 3 * .8 + Math.max(a, b, c) * .2 + pen;
          if (v < res[w].cost) res[w] = { cost: v, letters: 3, per: [a, b, c], cut: [i, j] };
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
    return { word: rank[0].word, cost: rank[0].cost, second: rank[1] ? rank[1].cost : 9, letters: rank[0].letters, per: rank[0].per, groups: rank[0].groups, rank };
  }
  const SURE = .088, OK = .15;
  return { read, learn, own, SURE, OK, len };
})();
if (typeof module !== 'undefined') module.exports = { LETTERS, Recog };
