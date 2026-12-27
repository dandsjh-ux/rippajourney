/* Themes, parallax backgrounds and the ground. Ground is drawn once into picture chunks, then reused. */
const E0 = 0, GR = 1, BR = 2, ONE = 3, SPK = 4, WAT = 5, LAV = 6, CRK = 7, THN = 8, GHO = 9, ICE = 10, CRU = 11, GATE = 12, FRZ = 13, SPD = 14;
const SOLID = new Set([GR, BR, CRK, THN, GHO, ICE, CRU, GATE, FRZ]);
const THEMES = {
  forest: { sky: ['#8fd3ee', '#b5e4ea', '#dff2dc', '#f7f3cf'], top: '#7fc24a', topS: '#4f9440', hi: '#b6e066', base: '#a8744a', shade: '#7c5038', dark: '#583629', style: 'earth', song: 'forest', pal: 'forest', fx: 'leaf', deco: ['tuft', 'flower', 'tuft', 'fern', 'shroom', 'bush', 'tree', 'stone'] },
  cave: { sky: ['#123646', '#164a59', '#1c5f6b', '#227380'], top: '#57b8a5', topS: '#2f8486', hi: '#93e3c4', base: '#5d7590', shade: '#42566f', dark: '#2b3a52', style: 'earth', song: 'cave', pal: 'cave', fx: 'mote', night: .5, deco: ['crystal', 'stone', 'gshroom', 'crystal', 'stala', 'gshroom'] },
  marsh: { sky: ['#4b3f78', '#8a5488', '#d17d7f', '#f5b878'], top: '#96a53c', topS: '#5f7432', hi: '#c9cf5f', base: '#76604c', shade: '#53433b', dark: '#39302f', style: 'earth', song: 'marsh', pal: 'marsh', fx: 'fly', deco: ['reed', 'shroom', 'bigshroom', 'reed', 'tuft', 'stone', 'fern'] },
  castle: { sky: ['#5a2f5c', '#99456a', '#d96d68', '#f7ab6e'], top: '#c9b8b0', topS: '#8f7d84', hi: '#efe2d3', base: '#8d7780', shade: '#6d5866', dark: '#4b3b4d', style: 'brick', song: 'castle', pal: 'castle', fx: 'petal', deco: ['banner', 'torch', 'barrel', 'thorn', 'torch', 'statue'] },
  snow: { sky: ['#6fa9e0', '#9cc9ef', '#cbe5f6', '#f3f6f4'], top: '#ffffff', topS: '#b4d3ee', hi: '#ffffff', base: '#7f9cc4', shade: '#5c7aa8', dark: '#435c88', style: 'earth', song: 'snow', pal: 'snow', fx: 'snow', deco: ['pine', 'snowrock', 'icicle', 'pine', 'snowrock', 'lamp'] },
  lava: { sky: ['#33142b', '#5c1d32', '#96302f', '#d2562f'], top: '#6d5560', topS: '#46343f', hi: '#a07a78', base: '#4d3b47', shade: '#372935', dark: '#231a26', style: 'earth', song: 'lava', pal: 'lava', fx: 'ash', night: .28, deco: ['basalt', 'stone', 'cart', 'basalt', 'torchpole', 'bones'] },
  ghost: { sky: ['#1b2a4f', '#2c4270', '#44648f', '#6f93ab'], top: '#a08fb5', topS: '#6c5d8a', hi: '#d1c1dc', base: '#6b5f88', shade: '#514770', dark: '#383054', style: 'brick', song: 'ghost', pal: 'ghost', fx: 'mote', night: .4, deco: ['books', 'candle', 'grave', 'books', 'cobweb', 'candle', 'statue'] },
  tower: { sky: ['#1c1436', '#33205a', '#5a2f7c', '#8f4a94'], top: '#d6bf8e', topS: '#96794f', hi: '#f5e4b4', base: '#54427c', shade: '#3e2f62', dark: '#291f47', style: 'brick', song: 'ghost', pal: 'tower', fx: 'glyph', night: .25, deco: ['books', 'inkpot', 'candle', 'books', 'banner', 'inkpot'] },
};

/* ---------- background painting ---------- */
const BG = (() => {
  const W = 1440, H = 900; let cur = null, layers = [], SC = 1.2;
  const tone = (g, d, a, b, o) => cel(g, d, a, b, Object.assign({ lw: 2.5 }, o));
  const at = (g, x, y, s, f, flip) => { for (const w of [-W, 0, W]) { if (x + w < -520 || x + w > W + 520) continue; g.save(); g.translate(x + w, y); g.scale(flip ? -s : s, s); f(); g.restore(); } };
  const L = (speed, paint, vy = speed * .5) => { const c = mk(W * SC, H * SC), g = c.getContext('2d'); g.scale(SC, SC); paint(g); return { c, speed, vy }; };
  const hills = (g, y, amp, n, a, b, ln) => { const p = new Path2D(); p.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) p.lineTo(x, y - Math.abs(Math.sin((x / W) * Math.PI * n)) * amp - Math.sin(x / W * TAU * 3) * amp * .2); p.lineTo(W + 20, H + 20); cel(g, p, a, b, { sx: -14, sy: 16, lw: 3, line: ln }); };
  const cloud = (g, a, b) => tone(g, 'M-90 20 C-120 20 -120 -16 -84 -16 C-84 -46 -40 -52 -26 -32 C-10 -64 44 -60 48 -26 C80 -36 104 -10 90 4 C112 6 108 22 88 20 Z', a, b, { sx: -6, sy: -9, lw: 0 });
  const tree = (g, a, b, ln, tr, ts) => { tone(g, 'M-16 0 C-10 -60 -12 -120 -8 -170 L10 -170 C12 -120 10 -60 20 0 Z', tr, ts, { line: ln }); tone(g, 'M-90 -140 C-120 -180 -84 -226 -56 -218 C-52 -270 14 -284 34 -246 C78 -256 104 -206 82 -178 C96 -140 50 -120 22 -136 C0 -112 -60 -112 -90 -140 Z', a, b, { sx: -10, sy: -14, lw: 3, line: ln }); };
  const pineT = (g, a, b, ln, sn) => { tone(g, 'M-7 0 L-6 -40 L6 -40 L7 0 Z', '#7a5a4e', '#5a4148', { line: ln }); for (let i = 0; i < 4; i++) { const w = 62 - i * 13, y = -30 - i * 42; tone(g, `M0 ${y - 78} L${w} ${y} Q0 ${y - 16} ${-w} ${y} Z`, a, b, { sx: -9, sy: -2, line: ln }); if (sn) { g.fillStyle = sn; g.fill(P(`M0 ${y - 78} L${w * .5} ${y - 38} Q${w * .2} ${y - 44} 0 ${y - 34} Q${-w * .2} ${y - 46} ${-w * .5} ${y - 38} Z`)); } } };
  const mush = (g, a, b, ln, st, ss) => { tone(g, 'M-14 0 C-8 -60 -10 -100 -12 -130 L14 -130 C10 -90 10 -50 18 0 Z', st, ss, { line: ln }); tone(g, 'M-96 -120 C-90 -210 90 -214 98 -120 Q0 -92 -96 -120 Z', a, b, { sx: -10, sy: -12, line: ln }); for (const [x, y, r] of [[-48, -150, 13], [0, -172, 16], [46, -146, 11]]) dot(g, x, y, r, 'rgba(255,240,215,.75)', r * .7); };
  const crystal = (g, a, b, ln) => { for (const [x, r, s] of [[-22, -.35, .7], [20, .3, .8], [0, 0, 1]]) { g.save(); g.translate(x, 0); g.rotate(r); g.scale(s, s); tone(g, 'M-20 0 L-24 -80 L0 -128 L22 -84 L18 0 Z', a, b, { sx: -10, sy: 0, line: ln }); g.restore(); } };
  const tower = (g, a, b, ln, win, h = 300, w = 50) => { tone(g, `M${-w} 0 L${-w} ${-h} L${w} ${-h} L${w} 0 Z`, a, b, { sx: -w * .5, sy: 0, line: ln }); tone(g, `M${-w - 14} ${-h} L0 ${-h - 120} L${w + 14} ${-h} Z`, b, ln, { sx: -10, sy: 0, line: ln }); for (let y = 60; y < h - 20; y += 90) { g.fillStyle = win; g.fill(P(`M-9 ${-y} L-9 ${-y - 24} Q0 ${-y - 40} 9 ${-y - 24} L9 ${-y} Z`)); } };
  const wall = (g, a, b, rowH = 46) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.strokeStyle = b; g.lineWidth = 2.5; for (let y = 0, r = 0; y < H; y += rowH, r++) for (let x = 0; x < W; x += 96) { const o = r % 2 ? 48 : 0; if (hash(x, y, 3) < .5) g.strokeRect(x + o, y, 96, rowH); if (hash(x, y, 5) < .12) { g.fillStyle = b; g.globalAlpha = .5; g.fillRect(x + o + 4, y + 4, 88, rowH - 8); g.globalAlpha = 1; } } };
  const arch = (g, x, w, h, sky, ln, extra) => at(g, x, H - 170, 1, () => { const d = `M${-w} 0 L${-w} ${-h} C${-w} ${-h - w * 1.5} ${w} ${-h - w * 1.5} ${w} ${-h} L${w} 0 Z`; g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(P(d)); g.restore(); if (extra) { g.save(); g.clip(P(d)); extra(); g.restore(); } g.lineWidth = 16; g.strokeStyle = ln; g.stroke(P(d)); g.lineWidth = 7; g.strokeStyle = sky; g.stroke(P(d)); });
  const shelf = (g, w, h, wood, ws, seed, ln) => { tone(g, `M0 0 L0 ${-h} L${w} ${-h} L${w} 0 Z`, wood, ws, { sx: -8, sy: -6, line: ln }); const cols = ['#8c3f56', '#3f6a8c', '#c08a43', '#52805a', '#6b4b8f', '#a5583c']; for (let y = -h + 12; y < -30; y += 62) { g.fillStyle = ws; g.fillRect(10, y, w - 20, 50); let x = 14, k = 0; while (x < w - 26) { const bw = 9 + hash(x, y, seed) * 12, bh = 30 + hash(x, y, seed + 1) * 16; if (hash(x, y, seed + 2) > .14) { g.fillStyle = cols[Math.floor(hash(k, y, seed) * 6)]; g.fillRect(x, y + 50 - bh, bw, bh); g.fillStyle = 'rgba(20,12,40,.28)'; g.fillRect(x + bw * .62, y + 50 - bh, bw * .38, bh); g.fillStyle = 'rgba(255,235,190,.5)'; g.fillRect(x + 2, y + 56 - bh, bw - 4, 3); } x += bw + 2; k++; } } };
  const R = (n, s, f) => { for (let i = 0; i < n; i++) f(i, (i + hash(i, s) * .7) * W / n, hash(i, s, 1), hash(i, s, 2)); };
  const make = {
    forest: () => [
      L(.03, g => R(6, 1, (i, x, r, q) => at(g, x, 380 + r * 190, .8 + q * .7, () => cloud(g, '#ffffff', '#d3ecee')))),
      L(.1, g => { hills(g, 660, 120, 3, '#a9d8b5', '#8cc4a9', '#7eb7a1'); R(13, 2, (i, x, r) => at(g, x, 690 + r * 20, .5 + r * .25, () => tree(g, '#9ad0a5', '#79b795', '#6daa8b', '#8bb394', '#76a386'))); }),
      L(.22, g => { R(9, 3, (i, x, r, q) => at(g, x, 790, .95 + r * .5, () => tree(g, q > .85 ? '#e3c45e' : '#6fb565', '#4c9160', '#3d7a55', '#8a7a58', '#6a6150'), q > .5)); hills(g, 790, 40, 5, '#64a95d', '#488c56', '#3d7a50'); }),
      L(.42, g => { R(4, 4, (i, x, r, q) => at(g, x, 900, 1, () => { tone(g, 'M-44 10 C-26 -120 -34 -400 -30 -920 L34 -920 C28 -400 26 -120 58 10 Z', '#6f5a47', '#4d3f3b', { sx: -16, sy: 0, lw: 4, line: '#3a3034' }); line(g, 'M-14 -140 q8 30 -2 60 M10 -330 q-10 30 2 70 M-12 -520 q10 30 0 60', '#463833', 4); if (q > .3) { g.translate(-8, -260 - r * 200); g.rotate(-.2); tone(g, 'M-20 10 C-60 0 -70 -30 -50 -36 C-30 -30 -20 -20 -10 0 Z', '#8fc75a', '#5a9a4a', { line: '#2f5b3b' }); } })); for (let i = 0; i < 12; i++) at(g, i * 120 + 40, 250 + hash(i, 9) * 70, 1.1, () => tone(g, 'M-110 0 C-130 -60 -110 -340 0 -340 C110 -340 130 -60 110 0 C80 40 50 -4 20 22 C-10 44 -50 0 -70 24 C-90 34 -104 20 -110 0 Z', '#4f9a52', '#357748', { sx: -10, sy: -20, lw: 4, line: '#2a5a3c' })); })],
    cave: () => [
      L(.05, g => { R(8, 1, (i, x, r, q) => at(g, x, 900, 1, () => tone(g, `M${-60 - r * 50} 0 C-40 -300 -30 -500 ${-70 - q * 40} -900 L${70 + q * 40} -900 C30 -500 40 -300 ${60 + r * 50} 0 Z`, '#1f6270', '#185261', { sx: -20, sy: 0, line: '#15495a' }))); }),
      L(.14, g => { R(11, 2, (i, x, r, q) => { at(g, x, 330 + r * 60, 1, () => tone(g, `M${-50 - q * 30} -400 L${50 + q * 30} -400 L${8} ${r * 80} L-6 ${r * 80} Z`, '#1c5263', '#153f51', { sx: -14, sy: 0, line: '#103546' })); }); hills(g, 740, 90, 4, '#1c5263', '#153f51', '#103546'); R(7, 3, (i, x, r) => at(g, x, 720, .8 + r * .5, () => { glow(g, 0, -60, 110, '#3fe0d8', .3); crystal(g, '#4fd6d6', '#2796ab', '#134a5c'); })); }),
      L(.32, g => { R(6, 5, (i, x, r, q) => at(g, x, 850, .9 + r * .6, () => { if (q > .45) { glow(g, 0, -60, 100, '#a06bff', .26); crystal(g, '#a68af0', '#6d52bd', '#2c2350'); } else mush(g, '#3fae9f', '#257782', '#123b48', '#9fd6c8', '#5f9f9f'); })); hills(g, 850, 50, 6, '#173b4c', '#112d3d', '#0c2230'); R(7, 6, (i, x, r, q) => at(g, x, 250, 1, () => tone(g, `M-90 -300 L90 -300 C50 -100 20 -60 ${6} ${60 + r * 160} C-20 -60 -60 -120 -90 -300 Z`, '#173b4c', '#112d3d', { sx: -14, sy: 0, lw: 4, line: '#0c2230' }))); })],
    marsh: () => [
      L(.03, g => { at(g, 1010, 420, 1, () => { glow(g, 0, 0, 170, '#ffd9a0', .35); dot(g, 0, 0, 96, '#fff0c9'); dot(g, -26, -20, 16, '#f3d7a3'); dot(g, 24, 26, 22, '#f3d7a3'); dot(g, 34, -34, 9, '#f3d7a3'); }); R(6, 1, (i, x, r, q) => at(g, x, 380 + r * 240, .8 + q * .6, () => cloud(g, '#f0a58a', '#c9777f'))); }),
      L(.12, g => { hills(g, 720, 80, 4, '#9a5f80', '#7e4b74', '#6d3f68'); R(9, 2, (i, x, r) => at(g, x, 730, .8 + r * .7, () => mush(g, '#a8607f', '#84496f', '#6d3f68', '#b98389', '#96677c'))); }),
      L(.26, g => { R(7, 3, (i, x, r, q) => at(g, x, 850, 1.1 + r * .8, () => mush(g, q > .5 ? '#c4504f' : '#7d5aa6', q > .5 ? '#8c3350' : '#563b80', '#40264c', '#c7a38f', '#8d6a71'))); hills(g, 840, 34, 6, '#5c4460', '#463350', '#35263f'); }),
      L(.46, g => { R(5, 5, (i, x, r, q) => at(g, x, 910, 1, () => { tone(g, 'M-34 10 C-30 -160 20 -300 -30 -480 C-60 -600 -20 -760 -30 -920 L30 -920 C20 -760 50 -620 26 -500 C-10 -340 50 -170 50 10 Z', '#453548', '#322739', { sx: -14, sy: 0, lw: 4, line: '#261d2e' }); for (let k = 0; k < 4; k++) line(g, P(`M${-20 + k * 14} ${-650 + k * 60} q${-20 + k * 14} 90 ${(k - 1.5) * 12} ${150 + r * 80}`), '#6b7a3a', 5); })); })],
    castle: () => [
      L(.04, g => { at(g, 420, 520, 1, () => { glow(g, 0, 0, 190, '#ffd08a', .4); dot(g, 0, 0, 100, '#ffe2a6'); }); R(6, 1, (i, x, r, q) => at(g, x, 330 + r * 260, .9 + q * .7, () => cloud(g, '#f08f7a', '#c4637a'))); }),
      L(.12, g => { R(9, 2, (i, x, r, q) => at(g, x, 820, .8 + r * .5, () => tower(g, '#8d4a72', '#6f3862', '#5a2b54', '#ffcf7d', 260 + q * 200, 46 + r * 26))); hills(g, 760, 30, 8, '#8d4a72', '#6f3862', '#5a2b54'); }),
      L(.3, g => { wall(g, '#6a4a63', '#583b56'); for (let i = 0; i < 4; i++) arch(g, 180 + i * 360, 92, 270, '#a98591', '#3b2740'); for (let i = 0; i < 4; i++) at(g, i * 360, 0, 1, () => { tone(g, `M-36 900 L-36 0 L36 0 L36 900 Z`, '#7f5b74', '#614460', { sx: -20, sy: 0, lw: 4, line: '#3b2740' }); tone(g, 'M-24 210 L24 210 L24 420 L0 390 L-24 420 Z', '#b8364e', '#82223f', { lw: 4, line: '#3b2740' }); tone(g, 'M0 250 L12 290 L0 330 L-12 290 Z', '#e9b34d', '#b57f2f', { lw: 2.5, line: '#3b2740' }); }); })],
    snow: () => [
      L(.04, g => R(7, 1, (i, x, r, q) => at(g, x, 350 + r * 250, .9 + q * .8, () => cloud(g, '#ffffff', '#cfe3f3')))),
      L(.1, g => R(6, 2, (i, x, r, q) => at(g, x, 860, 1 + r * .4, () => { tone(g, 'M-260 0 L-90 -330 L-30 -260 L40 -430 L250 0 Z', '#9dbfe3', '#7ba3d3', { sx: -34, sy: 0, lw: 3, line: '#6a92c6' }); g.fillStyle = '#fff'; g.fill(P('M40 -430 L104 -300 L70 -320 L44 -280 L16 -320 L-6 -300 Z M-90 -330 L-44 -274 L-70 -262 L-96 -240 L-118 -264 L-126 -256 Z')); }))),
      L(.22, g => { R(12, 3, (i, x, r) => at(g, x, 800, .8 + r * .6, () => pineT(g, '#6f9fc4', '#5280ac', '#446d99', '#eaf5ff'))); hills(g, 800, 46, 4, '#d5e8f7', '#aecbe8', '#8fb2d8'); }),
      L(.4, g => { R(7, 5, (i, x, r) => at(g, x, 890, 1.4 + r * .8, () => pineT(g, '#47739c', '#345a83', '#274567', '#ffffff'))); hills(g, 880, 30, 5, '#f4faff', '#c0d9f0', '#86a8d0'); })],
    lava: () => [
      L(.05, g => { R(5, 1, (i, x, r) => at(g, x, 860, 1 + r * .4, () => { tone(g, 'M-280 0 L-60 -370 Q0 -340 60 -370 L280 0 Z', '#6b2433', '#4f1a2d', { sx: -30, sy: 0, line: '#3e1426' }); if (r > .4) { g.fillStyle = '#ff8a3a'; g.fill(P('M-50 -366 Q0 -338 50 -366 L38 -300 L20 -330 L8 -220 L-10 -320 L-30 -280 Z')); glow(g, 0, -380, 90, '#ff8a3a', .4); } })); }),
      L(.16, g => { R(9, 2, (i, x, r, q) => at(g, x, 900, 1, () => tone(g, `M${-60 - r * 30} 0 L-44 ${-230 - q * 260} L-10 ${-260 - q * 260} L36 ${-220 - q * 260} L${60 + r * 30} 0 Z`, '#54202f', '#3c1626', { sx: -18, sy: 0, line: '#2b0f1d' }))); R(3, 3, (i, x) => at(g, x, 0, 1, () => { g.fillStyle = '#ff7a2f'; g.fillRect(-18, 0, 36, 900); g.fillStyle = '#ffc04d'; g.fillRect(-8, 0, 12, 900); glow(g, 0, 860, 100, '#ff7a2f', .4); })); }),
      L(.36, g => { R(5, 4, (i, x, r, q) => at(g, x, 900, 1, () => { tone(g, 'M-26 0 L-26 -900 L26 -900 L26 0 Z', '#3a2230', '#291722', { sx: -12, sy: 0, lw: 4, line: '#1a0e18' }); line(g, 'M-26 -300 L90 -430 M26 -520 L-90 -640', '#1a0e18', 20); line(g, 'M-26 -300 L90 -430 M26 -520 L-90 -640', '#4a2c38', 10); })); R(8, 5, (i, x, r) => at(g, x, 230, 1, () => tone(g, `M-90 -260 L90 -260 L20 ${40 + r * 130} L-4 ${70 + r * 130} L-30 ${20 + r * 100} Z`, '#2d1a26', '#20121c', { sx: -14, sy: 0, lw: 4, line: '#150b13' }))); })],
    ghost: () => [
      L(.03, g => { at(g, 960, 450, 1, () => { glow(g, 0, 0, 190, '#bfe6ff', .3); dot(g, 0, 0, 104, '#eaf7ff'); dot(g, -30, 10, 18, '#c5ddec'); dot(g, 28, -36, 12, '#c5ddec'); dot(g, 30, 34, 24, '#c5ddec'); }); R(6, 1, (i, x, r, q) => at(g, x, 380 + r * 260, .9 + q * .8, () => cloud(g, '#55779f', '#3f5d88'))); }),
      L(.12, g => { R(9, 2, (i, x, r, q) => at(g, x, 840, .9 + r * .5, () => tower(g, '#2f4570', '#25375c', '#1c2b4b', '#ffe08a', 220 + q * 230, 44 + r * 26))); }),
      L(.3, g => { wall(g, '#3f3a63', '#343057'); for (let i = 0; i < 3; i++) arch(g, 240 + i * 480, 96, 290, '#7d73a5', '#221d3c', () => { line(g, 'M0 0 L0 -500 M-100 -150 L100 -150 M-100 -300 L100 -300', '#221d3c', 9); }); for (let i = 0; i < 3; i++) at(g, i * 480 - 100, 790, 1, () => shelf(g, 200, 510, '#6a4b52', '#4a3444', i * 7, '#221d3c')); })],
    tower: () => [
      L(.04, g => { R(26, 1, (i, x, r, q) => at(g, x, 160 + r * 640, 1, () => { g.fillStyle = `rgba(220,170,255,${.12 + q * .25})`; g.font = `900 ${26 + q * 60}px ${FONT}`; g.rotate((q - .5) * .9); g.fillText('ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i], 0, 0); })); }),
      L(.13, g => { R(6, 2, (i, x, r, q) => at(g, x - 100, 900, 1, () => shelf(g, 180, 520 + r * 330, '#5a3a72', '#432a5a', i * 5, '#2a1a40'))); }),
      L(.32, g => { R(4, 4, (i, x, r) => at(g, x, 900, 1, () => { tone(g, 'M-40 0 L-34 -900 L34 -900 L40 0 Z', '#4a3570', '#352552', { sx: -18, sy: 0, lw: 4, line: '#1c1232' }); line(g, 'M-38 -240 L38 -240 M-38 -560 L38 -560', '#1c1232', 24); line(g, 'M-38 -240 L38 -240 M-38 -560 L38 -560', '#d5a94f', 14); })); for (let i = 0; i < 12; i++) at(g, i * 120 + 30, 170, 1, () => tone(g, `M-64 -240 L64 -240 L60 0 Q50 ${60 + hash(i, 3) * 130} 34 0 Q20 -30 6 10 Q-8 ${80 + hash(i, 4) * 150} -24 0 Q-44 -20 -60 0 Z`, '#1d1433', '#120b22', { sx: -6, sy: -8, lw: 3, line: '#0c0718' })); })],
  };
  function use(name) { if (cur === name) return; cur = name; layers.forEach(l => { l.c.width = 1; }); layers = make[name](); }
  function draw(c, cam, vw, vh, worldH, t) {
    const sky = THEMES[cur].sky, n = sky.length; // flat bands of colour with a soft wavy edge
    c.fillStyle = sky[0]; c.fillRect(0, 0, vw, vh);
    for (let i = 1; i < n; i++) { const y = vh * (.18 + i * .19); c.fillStyle = sky[i]; c.beginPath(); c.moveTo(0, vh); for (let x = 0; x <= vw + 40; x += 40) c.lineTo(x, y + Math.sin(x * .008 + i * 2 + t * .05) * 12 + Math.sin(x * .021 + i) * 5); c.lineTo(vw, vh); c.fill(); }
    const low = Math.max(0, worldH - vh - cam.y); // how far the camera is above the lowest point
    for (const l of layers) {
      let x = -((cam.x * l.speed) % W); if (x > 0) x -= W; const y = Math.min(0, vh - H + Math.min(low * l.vy, H - vh > 0 ? H - vh : 0) );
      for (; x < vw; x += W) c.drawImage(l.c, x, y, W + .5, H);
    }
  }
  return { use, draw };
})();

/* ---------- decorations that stand on the ground ---------- */
const DECO = {
  tuft(c, r) { for (let i = -2; i <= 2; i++) cel(c, P(`M${i * 5 - 3} 2 Q${i * 6} -10 ${i * 9} ${-16 - ((i * 7 + r * 20 | 0) % 7)} Q${i * 5 + 4} -8 ${i * 5 + 4} 2 Z`), '#8fd057', '#569b43', { lw: 2 }); },
  flower(c, r) { const col = ['#f28bb0', '#ffd65e', '#ffffff', '#b99bf2'][r * 4 | 0]; line(c, 'M0 2 Q-3 -10 1 -20', '#4a8a3c', 3.5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; dot(c, 1 + Math.cos(a) * 6, -22 + Math.sin(a) * 6, 4.4, OUT); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; dot(c, 1 + Math.cos(a) * 6, -22 + Math.sin(a) * 6, 3, col); } dot(c, 1, -22, 3, '#f7a93b'); },
  fern(c) { for (const k of [-1, -.4, .4, 1]) cel(c, P(`M-3 2 Q${k * 16} -34 ${k * 38} ${-24 - (1 - Math.abs(k)) * 20} Q${k * 20} -14 4 2 Z`), '#5fae57', '#397b48', { lw: 2.5 }); },
  shroom(c, r) { c.scale(.8 + r * .5, .8 + r * .5); cel(c, 'M-5 0 L-4 -14 L4 -14 L5 0 Z', '#f6e6c8', '#cfb490', { lw: 2.5 }); cel(c, 'M-17 -12 C-16 -32 16 -32 17 -12 Q0 -6 -17 -12 Z', '#e4574f', '#a8323f', { lw: 3 }); dot(c, -6, -19, 3, '#fff1da'); dot(c, 5, -22, 3, '#fff1da'); },
  bigshroom(c, r) { c.scale(1 + r * .6, 1 + r * .6); cel(c, 'M-12 0 C-6 -40 -8 -60 -10 -80 L12 -80 C8 -50 8 -30 16 0 Z', '#e9d2b4', '#b5957f', { lw: 3 }); cel(c, 'M-60 -74 C-56 -130 58 -132 62 -74 Q0 -56 -60 -74 Z', '#9a63b8', '#6a4090', { lw: 3.5, sx: -8, sy: -8 }); dot(c, -26, -94, 9, '#f0d9f7', 6); dot(c, 12, -104, 11, '#f0d9f7', 7); dot(c, 38, -86, 6, '#f0d9f7', 5); },
  bush(c, r) { cel(c, 'M-44 2 C-60 -20 -36 -40 -22 -32 C-16 -54 20 -52 24 -32 C48 -40 58 -12 42 2 Z', '#6cb852', '#418944', { lw: 3, sx: -6, sy: -8 }); if (r > .4) for (const [x, y] of [[-22, -16], [4, -30], [24, -14]]) { dot(c, x, y, 5.5, OUT); dot(c, x, y, 3.6, '#e4574f'); } },
  tree(c, r) { cel(c, 'M-18 2 C-12 -50 -14 -100 -10 -140 L12 -140 C14 -100 12 -50 24 2 Z', '#96694a', '#694637', { lw: 3.5, sx: -7 }); cel(c, 'M-92 -118 C-122 -158 -86 -204 -58 -196 C-54 -248 16 -262 36 -224 C80 -234 106 -184 84 -156 C98 -118 52 -98 24 -114 C0 -90 -62 -90 -92 -118 Z', r > .7 ? '#f0b545' : '#7cc453', r > .7 ? '#c67f35' : '#4a9348', { lw: 4, sx: -11, sy: -14, hi: 'rgba(255,255,255,.3)', hp: [-46, -166, 16, 9, -.5] }); },
  stone(c, r) { c.scale(.7 + r * .6, .7 + r * .6); cel(c, 'M-28 2 L-24 -18 L-6 -28 L16 -22 L28 2 Z', '#a8a9b8', '#747690', { lw: 3 }); },
  crystal(c, r) { const [a, b] = r > .5 ? ['#74ecec', '#2fa3b8'] : ['#c6a6ff', '#8562d0']; glow(c, 0, -24, 48, a, .25); for (const [x, q, s] of [[-12, -.35, .7], [12, .35, .75], [0, 0, 1]]) { c.save(); c.translate(x, 0); c.rotate(q); c.scale(s, s); cel(c, 'M-10 2 L-12 -34 L0 -56 L11 -36 L9 2 Z', a, b, { lw: 3, sx: -5, sy: 0 }); c.restore(); } },
  gshroom(c, r) { glow(c, 0, -20, 40, '#63f0c0', .3); for (const [x, s] of [[-12, .7], [8, 1]]) { c.save(); c.translate(x, 0); c.scale(s, s); cel(c, 'M-4 2 L-3 -20 L4 -20 L5 2 Z', '#d5fff0', '#8fd3c4', { lw: 2.5 }); cel(c, 'M-16 -16 C-14 -40 14 -40 16 -16 Q0 -10 -16 -16 Z', '#63e6b5', '#2fa58f', { lw: 3 }); c.restore(); } },
  stala(c, r) { cel(c, 'M-20 2 L-4 -52 L4 -52 L18 2 Z', '#7189a3', '#4c627e', { lw: 3, sx: -6 }); },
  reed(c, r) { for (const [x, h] of [[-10, 50], [0, 66], [11, 44]]) { line(c, P(`M${x} 2 Q${x + 3} ${-h / 2} ${x + 5} ${-h}`), OUT, 6); line(c, P(`M${x} 2 Q${x + 3} ${-h / 2} ${x + 5} ${-h}`), '#8f9c3c', 3); cel(c, P(`M${x + 1} ${-h + 4} L${x + 3} ${-h - 16} L${x + 9} ${-h - 16} L${x + 9} ${-h + 4} Z`), '#8a5a3a', '#5f3a2a', { lw: 2.5 }); } },
  banner(c) { c.translate(0, -118); line(c, 'M-26 0 L26 0', OUT, 8); cel(c, 'M-20 2 L20 2 L20 78 L0 62 L-20 78 Z', '#c23d54', '#8a2444', { lw: 3.5 }); cel(c, 'M0 14 L10 32 L0 50 L-10 32 Z', '#f0c05a', '#bb8a35', { lw: 2.5 }); },
  torch(c) { c.translate(0, -84); glow(c, 0, -14, 60, '#ffb04d', .4); cel(c, 'M-6 0 L6 0 L3 30 L-3 30 Z', '#8a6242', '#5f3f30', { lw: 3 }); cel(c, 'M0 -34 C12 -18 14 -8 8 0 L-8 0 C-14 -8 -8 -14 -6 -20 Q-2 -18 0 -34 Z', '#ffcf55', '#f0762f', { lw: 3, sx: 0, sy: 7 }); },
  torchpole(c) { line(c, 'M0 2 L0 -70', OUT, 10); line(c, 'M0 2 L0 -70', '#8a6242', 5); DECO.torch(c); },
  barrel(c) { cel(c, 'M-18 0 Q-26 -24 -18 -46 L18 -46 Q26 -24 18 0 Z', '#b57a48', '#7f5233', { lw: 3.5 }); line(c, 'M-21 -12 L21 -12 M-21 -34 L21 -34', OUT, 7); line(c, 'M-21 -12 L21 -12 M-21 -34 L21 -34', '#9aa0b5', 3.5); },
  thorn(c, r) { line(c, 'M-30 2 C-24 -34 10 -10 6 -40 C4 -54 -14 -50 -12 -38', OUT, 10); line(c, 'M-30 2 C-24 -34 10 -10 6 -40 C4 -54 -14 -50 -12 -38', '#5b7a4d', 5.5); for (const [x, y, a] of [[-22, -16, -1], [-4, -22, .4], [8, -34, 1.2]]) { c.save(); c.translate(x, y); c.rotate(a); cel(c, 'M-4 2 L0 -13 L4 2 Z', '#d9c79a', '#a08a5c', { lw: 2.5 }); c.restore(); } },
  statue(c) { cel(c, 'M-26 0 L-24 -16 L24 -16 L26 0 Z', '#a79fb3', '#7b728c', { lw: 3.5 }); cel(c, 'M-18 -16 C-22 -50 -20 -70 0 -92 C20 -70 22 -50 18 -16 Z', '#b9b1c4', '#857b98', { lw: 3.5, sx: -6 }); cel(c, 'M-10 -52 C-10 -70 10 -70 10 -52 Q0 -42 -10 -52 Z', '#6b6180', '#544a68', { lw: 2.5 }); },
  pine(c, r) { c.scale(.8 + r * .4, .8 + r * .4); cel(c, 'M-8 2 L-7 -30 L7 -30 L8 2 Z', '#8a6250', '#5f4142', { lw: 3 }); for (let i = 0; i < 3; i++) { const w = 48 - i * 12, y = -22 - i * 36; cel(c, P(`M0 ${y - 66} L${w} ${y} Q0 ${y - 14} ${-w} ${y} Z`), '#4f9a86', '#33706f', { lw: 3.5, sx: -8 }); c.fillStyle = '#fff'; c.fill(P(`M0 ${y - 62} L${w * .55} ${y - 28} Q${w * .2} ${y - 36} 0 ${y - 24} Q${-w * .2} ${y - 38} ${-w * .55} ${y - 28} Z`)); } },
  snowrock(c, r) { c.scale(.8 + r * .5, .8 + r * .5); cel(c, 'M-34 2 L-28 -22 L-4 -36 L22 -26 L34 2 Z', '#8fa7c9', '#617ba5', { lw: 3.5 }); cel(c, 'M-28 -20 L-4 -38 L24 -26 Q14 -16 6 -22 Q-4 -10 -12 -20 Q-20 -10 -28 -20 Z', '#fff', '#c9def2', { lw: 2.5 }); },
  icicle(c, r) { for (const [x, h] of [[-12, 30], [2, 52], [14, 24]]) cel(c, P(`M${x - 8} 2 L${x} ${-h} L${x + 8} 2 Z`), '#c5f0ff', '#79c1e6', { lw: 3, sx: -4, sy: 0 }); },
  lamp(c) { line(c, 'M0 2 L0 -74', OUT, 9); line(c, 'M0 2 L0 -74', '#5c6b8f', 4.5); glow(c, 0, -86, 44, '#ffe08a', .45); cel(c, 'M-11 -74 L-13 -96 L0 -108 L13 -96 L11 -74 Z', '#ffe9a0', '#f0b54d', { lw: 3.5 }); },
  basalt(c, r) { for (const [x, h] of [[-20, 30 + r * 30], [0, 62 + r * 30], [18, 40]]) { cel(c, P(`M${x - 11} 2 L${x - 11} ${-h} L${x} ${-h - 7} L${x + 11} ${-h} L${x + 11} 2 Z`), '#6a5563', '#443440', { lw: 3, sx: -6, sy: -3 }); } },
  cart(c) { dot(c, -16, -7, 9, OUT); dot(c, 16, -7, 9, OUT); dot(c, -16, -7, 4, '#9aa0b5'); dot(c, 16, -7, 4, '#9aa0b5'); cel(c, 'M-32 -46 L32 -46 L24 -12 L-24 -12 Z', '#8c6a5a', '#5f4540', { lw: 3.5 }); cel(c, 'M-26 -46 L-14 -60 L2 -52 L14 -64 L26 -46 Z', '#ff9a3d', '#d2562f', { lw: 3 }); },
  bones(c) { cel(c, 'M-18 2 C-24 -30 22 -32 18 -4 L18 2 Z', '#efe6d4', '#bfae9c', { lw: 3 }); dot(c, -4, -11, 4.5, OUT); dot(c, 10, -11, 4.5, OUT); },
  books(c, r) { let y = 0; for (let i = 0; i < 3 + (r * 3 | 0); i++) { const [a, b] = [['#b8445c', '#7f2a46'], ['#3f7fa5', '#2a5678'], ['#d29a45', '#9b6b2e'], ['#5d9a66', '#3c6d4b']][(i + (r * 9 | 0)) % 4], w = 24 - i * 2 + hash(i, r * 99) * 6, o = (hash(i, r * 50) - .5) * 10; cel(c, P(`M${-w + o} ${y} L${-w + o} ${y - 13} L${w + o} ${y - 13} L${w + o} ${y} Z`), a, b, { lw: 3, sx: -3, sy: -4 }); c.fillStyle = '#fff3d2'; c.fillRect(w + o - 8, y - 10, 6, 7); y -= 14; } },
  candle(c, r) { glow(c, 0, -38, 42, '#ffd56a', .45); cel(c, 'M-14 2 Q0 -8 14 2 Z', '#c79a4b', '#8f6a30', { lw: 3 }); cel(c, 'M-6 0 L-6 -24 L6 -24 L6 0 Z', '#fff6e0', '#d8c8b0', { lw: 3 }); cel(c, 'M0 -44 C8 -34 6 -28 0 -26 C-6 -28 -6 -34 0 -44 Z', '#ffe07a', '#f0862f', { lw: 2.5, sy: 5, sx: 0 }); },
  grave(c, r) { c.rotate((r - .5) * .2); cel(c, 'M-22 4 L-22 -34 C-22 -62 22 -62 22 -34 L22 4 Z', '#9a97b5', '#6b6789', { lw: 3.5, sx: -6 }); line(c, 'M0 -44 L0 -18 M-9 -34 L9 -34', '#565273', 4); },
  cobweb(c) { c.translate(0, -100); line(c, 'M0 0 L-34 -30 M0 0 L34 -30 M0 0 L0 34 M0 0 L-34 22 M0 0 L34 22 M-18 -16 Q0 -8 18 -16 Q12 4 18 12 Q6 10 0 18 Q-6 10 -18 12 Q-12 4 -18 -16', 'rgba(230,225,255,.5)', 2); },
  inkpot(c) { cel(c, 'M-20 0 C-26 -14 -22 -28 -12 -30 L-12 -38 L12 -38 L12 -30 C22 -28 26 -14 20 0 Z', '#6d5aa8', '#483a7a', { lw: 3.5 }); c.save(); c.translate(6, -36); c.rotate(.3); cel(c, 'M-2 6 C-6 -14 4 -34 16 -42 C20 -24 12 -8 3 6 Z', '#f5efff', '#b9aede', { lw: 2.5 }); c.restore(); },
};
const DECO_LIGHT = { torch: [98, 58, '#ffb04d', .42], torchpole: [98, 58, '#ffb04d', .42], candle: [38, 42, '#ffd56a', .45], crystal: [24, 48, '#9fd8ff', .25], gshroom: [20, 40, '#63f0c0', .3], lamp: [86, 44, '#ffe08a', .45] };
const DECO_WIDE = { tree: 2, bigshroom: 2, bush: 1, pine: 1, statue: 1 };

/* ---------- ground chunks ---------- */
class TileMap {
  constructor(w, h, theme) { this.w = w; this.h = h; this.g = new Uint8Array(w * h); this.theme = theme; this.chunks = new Map(); this.deco = []; }
  get(x, y) { if (x < 0 || x >= this.w) return GR; if (y < 0) return E0; if (y >= this.h) return E0; return this.g[y * this.w + x]; }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y * this.w + x] = v; }
  stat(x, y) { if (y >= this.h) { y = this.h - 1; } if (x < 0) x = 0; if (x >= this.w) x = this.w - 1; const v = this.g[y * this.w + x]; return y >= 0 && (v === GR || v === BR); }
  bake() { // depth inside the ground, and where to put plants
    const { w, h } = this; this.depth = new Uint8Array(w * h).fill(9);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let d = 5; if (!this.stat(x, y)) d = 0; else for (let r = 1; r < 5 && d === 5; r++) for (let a = -r; a <= r && d === 5; a++) if (!this.stat(x + a, y - r) || !this.stat(x + a, y + r) || !this.stat(x - r, y + a) || !this.stat(x + r, y + a)) d = r; this.depth[y * w + x] = d; }
    const L = THEMES[this.theme].deco; let lastBig = -9;
    for (let x = 1; x < w - 1; x++) for (let y = 2; y < h; y++) {
      if (!this.stat(x, y) || this.get(x, y - 1) !== E0 || this.get(x, y - 2) !== E0) continue; const r = hash(x, y, 11); if (r > .62) continue;
      const k = L[Math.floor(hash(x, y, 12) * L.length)], wd = DECO_WIDE[k] || 0; if (this.keep && this.keep(x, y)) continue;
      if (wd) { let ok = x - lastBig > 5; for (let q = -wd; q <= wd && ok; q++) for (let v = 1; v < 5; v++) if (this.get(x + q, y - v) !== E0) ok = false; if (!ok || !this.stat(x - 1, y) || !this.stat(x + 1, y)) continue; lastBig = x; }
      if ((k === 'banner' || k === 'torch' || k === 'cobweb') && (this.get(x, y - 3) !== E0)) continue;
      this.deco.push({ k, x: (x + .5 + (hash(x, y, 13) - .5) * .5) * T, y: y * T, r: hash(x, y, 14) });
    }
  }
  chunk(i, j) {
    const key = i + ',' + j; let c = this.chunks.get(key); if (c) { this.chunks.delete(key); this.chunks.set(key, c); return c; }
    const s = Math.min(2, view.s * view.zoom), N = 8, cv = mk(N * T * s, N * T * s), g = cv.getContext('2d'); g.scale(s, s); g.translate(-i * N * T, -j * N * T); baking = true; this.paint(g, i * N, j * N, N); baking = false; c = cv; this.chunks.set(key, c);
    if (this.chunks.size > 34) { const k = this.chunks.keys().next().value, o = this.chunks.get(k); o.width = 1; this.chunks.delete(k); } return c;
  }
  draw(c, x0, y0, x1, y1) { const S = 8 * T; for (let j = Math.floor(y0 / S); j <= Math.floor(y1 / S); j++) for (let i = Math.floor(x0 / S); i <= Math.floor(x1 / S); i++) { if (i < 0 || j < 0 || i * 8 >= this.w || j * 8 >= this.h) continue; c.drawImage(this.chunk(i, j), i * S, j * S, S + .4, S + .4); } }
  paint(g, X, Y, N) {
    const th = THEMES[this.theme], brick = th.style === 'brick', x0 = X - 1, x1 = X + N + 1, y0 = Y - 1, y1 = Y + N + 1;
    for (const d of this.deco) { if (d.x < (X - 3) * T || d.x > (X + N + 3) * T || d.y < (Y - 1) * T || d.y > (Y + N + 6) * T) continue; g.save(); g.translate(d.x, d.y + 1); DECO[d.k](g, d.r); g.restore(); }
    // jittered corners make hand-cut edges
    const am = brick ? 1.2 : 5, V = (x, y) => [x * T + (hash(x, y, 1) - .5) * am, y * T + (hash(x, y, 2) - .5) * am * .7];
    const each = f => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (this.stat(x, y) && y < this.h) f(x, y); };
    const dep = (x, y) => this.depth[clamp(y, 0, this.h - 1) * this.w + clamp(x, 0, this.w - 1)];
    g.fillStyle = th.base; g.strokeStyle = th.base; g.lineWidth = 1.2; each((x, y) => { const a = V(x, y), b = V(x + 1, y), c = V(x + 1, y + 1), d = V(x, y + 1); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill(); g.stroke(); });
    if (brick) {
      each((x, y) => { for (let r = 0; r < 2; r++) { const by = y * T + r * 24, o = (y * 2 + r) % 2 ? 0 : 24; for (let k = 0; k < 1; k++) { const bx = x * T + o, q = hash(x, y * 2 + r, 7); g.fillStyle = q > .8 ? th.shade : q < .1 ? th.top : th.base; g.globalAlpha = q < .1 ? .28 : 1; if (o === 0 || this.stat(x + 1, y)) g.fillRect(bx + 1, by + 1, 46, 22); g.globalAlpha = 1; g.fillStyle = th.shade; g.fillRect(bx, by, 2.5, 24); g.fillRect(x * T, by + 21.5, T, 2.5); } } });
      each((x, y) => { const d = dep(x, y); if (d >= 3) { g.fillStyle = th.dark; g.globalAlpha = d >= 4 ? .72 : .4; g.fillRect(x * T - .5, y * T - .5, T + 1, T + 1); g.globalAlpha = 1; } });
    } else {
      g.fillStyle = th.shade; each((x, y) => { if (dep(x, y) >= 2) dot(g, (x + .5) * T + (hash(x, y, 4) - .5) * 14, (y + .5) * T + (hash(x, y, 5) - .5) * 12, T * .82, th.shade, T * .74); });
      each((x, y) => { if (dep(x, y) >= 4) dot(g, (x + .5) * T + (hash(x, y, 6) - .5) * 12, (y + .5) * T, T * .85, th.dark, T * .78); });
      each((x, y) => { const r = hash(x, y, 8), d = dep(x, y); if (r > .86) { g.save(); g.translate((x + .3 + r * .4) * T, (y + .6) * T); g.rotate(r * 9); cel(g, 'M-11 4 C-14 -8 -2 -12 6 -9 C14 -6 12 6 4 8 Z', d >= 2 ? th.base : th.hi, d >= 2 ? th.dark : th.shade, { lw: 0 }); g.restore(); } else if (r < .12) line(g, P(`M${x * T + 10} ${y * T + 26} q10 -6 16 2 M${x * T + 24} ${y * T + 36} q6 -4 12 1`), d >= 2 ? th.dark : th.shade, 3); });
    }
    // outlines wherever ground meets air
    const seg = (a, b, n) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, q = brick ? 0 : (hash(a[0] | 0, a[1] | 0, 9) - .5) * 5; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(mx + n[0] * q, my + n[1] * q, ...b); g.stroke(); };
    g.lineCap = 'round'; 
    for (const [w, col] of [[14, th.shade], [4.5, OUT]]) { g.lineWidth = w; g.strokeStyle = col; g.save(); if (w > 5) { g.beginPath(); each((x, y) => g.rect(x * T, y * T, T, T)); g.clip(); } each((x, y) => { if (!this.stat(x - 1, y)) { if (w < 5) seg(V(x, y), V(x, y + 1), [1, 0]); } if (!this.stat(x + 1, y)) seg(V(x + 1, y), V(x + 1, y + 1), [1, 0]); if (!this.stat(x, y + 1)) seg(V(x, y + 1), V(x + 1, y + 1), [0, 1]); if (w < 5 && !this.stat(x, y - 1)) seg(V(x, y), V(x + 1, y), [0, 1]); }); g.restore(); }
    // the top: grass, snow, moss or a stone edge
    each((x, y) => {
      if (this.stat(x, y - 1)) return; const a = V(x, y), b = V(x + 1, y), lo = !this.stat(x - 1, y) || this.stat(x - 1, y - 1) ? 0 : 1, ro = !this.stat(x + 1, y) ? 0 : 1;
      const le = this.stat(x - 1, y) ? 0 : 6, re = this.stat(x + 1, y) ? 0 : 6, p = new Path2D(), ed = new Path2D();
      if (brick) { p.rect(a[0] - le, y * T - 2, b[0] - a[0] + le + re, 13); g.fillStyle = th.top; g.fill(p); g.fillStyle = th.hi; g.fillRect(a[0] - le, y * T - 2, b[0] - a[0] + le + re, 4.5); g.fillStyle = th.topS; g.fillRect(a[0] - le, y * T + 8, b[0] - a[0] + le + re, 3); g.fillStyle = OUT; g.fillRect(a[0] - le, y * T + 11, b[0] - a[0] + le + re, 3); g.fillRect(a[0] - le, y * T - 5, b[0] - a[0] + le + re, 3.6); if (x % 2) g.fillRect(x * T, y * T - 3, 2.5, 15); if (le) g.fillRect(a[0] - le - 3, y * T - 5, 3.6, 19); if (re) g.fillRect(b[0] + re - .6, y * T - 5, 3.6, 19); return; }
      const n = 3, dep2 = 15, sx = a[0] - le, ex = b[0] + re, wd = (ex - sx) / n; const low = (o) => { const q = []; for (let i = n; i > 0; i--) q.push([sx + wd * i, dep2 + o], [sx + wd * (i - .5), dep2 + 9 + hash(x * 3 + i, y, 10) * 9 + o], [sx + wd * (i - 1), dep2 + o]); return q; };
      p.moveTo(sx, a[1] - 3); p.lineTo(ex, b[1] - 3); const yb = y * T, q = low(0); p.lineTo(ex, yb + q[0][1]); ed.moveTo(ex, yb + q[0][1]); for (let i = 0; i < q.length; i += 3) { p.quadraticCurveTo(q[i + 1][0], yb + q[i + 1][1] + 5, q[i + 2][0], yb + q[i + 2][1]); ed.quadraticCurveTo(q[i + 1][0], yb + q[i + 1][1] + 5, q[i + 2][0], yb + q[i + 2][1]); } p.closePath();
      g.fillStyle = th.topS; g.fill(p); g.save(); g.clip(p); g.translate(0, -6); g.fillStyle = th.top; g.fill(p); g.restore(); g.lineWidth = 4; g.strokeStyle = th.hi; g.beginPath(); g.moveTo(sx, a[1] + 2.5); g.lineTo(ex, b[1] + 2.5); g.stroke();
      g.strokeStyle = OUT; g.lineWidth = 3; g.stroke(ed); g.lineWidth = 4.5; g.beginPath(); g.moveTo(sx, a[1] - 3); g.lineTo(ex, b[1] - 3); g.stroke(); if (le) { g.beginPath(); g.moveTo(sx, a[1] - 3); g.quadraticCurveTo(sx - 5, y * T + 6, sx, y * T + dep2); g.stroke(); } if (re) { g.beginPath(); g.moveTo(ex, b[1] - 3); g.quadraticCurveTo(ex + 5, y * T + 6, ex, y * T + dep2); g.stroke(); }
    });
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = x >= 0 && x < this.w ? this.get(x, y) : 0; if (v === ONE) this.plank(g, x, y, th); else if (v === SPK) { for (let i = 0; i < 3; i++) cel(g, P(`M${x * T + i * 16} ${y * T + T + 2} L${x * T + i * 16 + 8 + (hash(x, i) - .5) * 5} ${y * T + 12 + hash(x, i, 2) * 8} L${x * T + i * 16 + 16} ${y * T + T + 2} Z`), '#e9e2ef', '#9b8fb3', { lw: 3, sx: -5, sy: 0 }); } else if (v === SPD) { for (let i = 0; i < 3; i++) cel(g, P(`M${x * T + i * 16} ${y * T - 2} L${x * T + i * 16 + 8} ${y * T + 32} L${x * T + i * 16 + 16} ${y * T - 2} Z`), '#e9e2ef', '#9b8fb3', { lw: 3, sx: -5, sy: 0 }); } }
  }
  plank(g, x, y, th) {
    const l = this.get(x - 1, y) !== ONE, r = this.get(x + 1, y) !== ONE, X = x * T, Y = y * T, k = this.theme;
    if (k === 'tower' || k === 'ghost') { const [a, b] = [['#b8445c', '#7f2a46'], ['#3f7fa5', '#2a5678'], ['#d29a45', '#9b6b2e']][(hash(Math.floor(x / 1), y) * 3) | 0]; g.fillStyle = '#fff3d2'; g.fillRect(X + 2, Y + 4, T - 4, 13); line(g, P(`M${X + 6} ${Y + 9} L${X + T - 6} ${Y + 9} M${X + 6} ${Y + 13} L${X + T - 6} ${Y + 13}`), '#cbb391', 1.5); cel(g, P(`M${X} ${Y - 1} L${X + T} ${Y - 1} L${X + T} ${Y + 6} L${X} ${Y + 6} Z M${X} ${Y + 14} L${X + T} ${Y + 14} L${X + T} ${Y + 21} L${X} ${Y + 21} Z`), a, b, { lw: 3, sx: 0, sy: -3 }); line(g, P(`M${X + 1.5} ${Y} L${X + 1.5} ${Y + 20}`), OUT, 3); return; }
    if (k === 'cave' || k === 'lava') { cel(g, P(`M${X - (l ? 4 : 0)} ${Y - 1} L${X + T + (r ? 4 : 0)} ${Y - 1} L${X + T - (r ? 8 : 0)} ${Y + 18 + hash(x, y) * 8} L${X + (l ? 8 : 0)} ${Y + 18 + hash(x - 1, y) * 8} Z`), th.top, th.topS, { lw: 3.5, sx: 0, sy: -7 }); return; }
    const [a, b] = k === 'snow' ? ['#9db4d8', '#6c86b3'] : ['#c08a55', '#8a5a39']; cel(g, P(`M${X - (l ? 4 : 0)} ${Y - 1} L${X + T + (r ? 4 : 0)} ${Y - 1} L${X + T + (r ? 4 : 0)} ${Y + 16} L${X - (l ? 4 : 0)} ${Y + 16} Z`), a, b, { lw: 3.5, sx: 0, sy: -6 }); line(g, P(`M${X + 12} ${Y + 6} l14 0 M${X + 30} ${Y + 10} l9 0`), b, 2.5);
    if (k === 'forest' || k === 'marsh') cel(g, P(`M${X - 2} ${Y - 3} L${X + T + 2} ${Y - 3} L${X + T} ${Y + 4} Q${X + 36} ${Y + 13} ${X + 26} ${Y + 4} Q${X + 14} ${Y + 14} ${X} ${Y + 4} Z`), th.top, th.topS, { lw: 2.5, sx: 0, sy: -3 }); if (k === 'snow') cel(g, P(`M${X - 2} ${Y - 5} L${X + T + 2} ${Y - 5} L${X + T} ${Y + 3} Q${X + 30} ${Y + 10} ${X} ${Y + 3} Z`), '#fff', '#c9def2', { lw: 2.5, sx: 0, sy: -3 });
  }
}
/* tiles that can change are drawn live */
function drawLive(c, map, x, y, v, t) {
  const th = THEMES[map.theme]; c.save(); c.translate(x * T, y * T);
  if (v === CRK) { cel(c, P('M1 1 L47 1 L47 47 L1 47 Z'), '#b39a86', '#7e6a64', { lw: 3.5, sx: -5 }); line(c, 'M10 4 L20 18 L14 28 L26 44 M20 18 L36 22 L44 12 M26 30 L40 36', OUT, 3); }
  else if (v === THN) { const w = Math.sin(t * 2 + x + y) * 1.5; line(c, P('M-2 10 C14 30 30 -6 50 14 M-2 34 C16 16 30 54 50 32 M12 -2 C26 14 4 30 16 50 M38 -2 C24 18 46 28 34 50'), OUT, 10); line(c, P('M-2 10 C14 30 30 -6 50 14 M-2 34 C16 16 30 54 50 32 M12 -2 C26 14 4 30 16 50 M38 -2 C24 18 46 28 34 50'), (x + y) % 2 ? '#5f9447' : '#4f803f', 5.5); for (const [a, b, r] of [[10, 18, 0], [30, 8, 1], [22, 34, 2.4], [40, 30, 4]]) { c.save(); c.translate(a + w, b); c.rotate(r); cel(c, 'M-4 3 L0 -12 L4 3 Z', '#f0b7c3', '#bd6f8b', { lw: 2.5 }); c.restore(); } }
  else if (v === GHO) { c.save(); c.globalAlpha *= .62 + Math.sin(t * 2 + x * .7 + y) * .12; cel(c, P('M0 0 L48 0 L48 48 L0 48 Z'), '#c3b0f7', '#8d78d6', { lw: 0 }); line(c, 'M0 24 L48 24 M24 0 L24 24 M10 24 L10 48 M38 24 L38 48', 'rgba(255,255,255,.75)', 2.5); if ((x + y) % 2) { dot(c, 17, 13, 3, OUT, 4); dot(c, 30, 13, 3, OUT, 4); } c.restore(); }
  else if (v === ICE) { cel(c, P('M1 1 L47 1 L47 47 L1 47 Z'), '#bdeefc', '#79bfe6', { lw: 3.5, sx: -6 }); line(c, 'M10 30 L28 10 M18 36 L36 18', '#fff', 4); }
  else if (v === CRU) { cel(c, P('M0 0 L48 0 L46 20 L36 26 L24 20 L12 27 L2 20 Z'), th.hi, th.topS, { lw: 3.5, sx: 0, sy: -6 }); line(c, 'M14 2 L18 14 M32 2 L28 16', OUT, 2.5); }
  else if (v === GATE) { line(c, 'M12 -2 L12 50 M36 -2 L36 50', OUT, 13); line(c, 'M12 -2 L12 50 M36 -2 L36 50', '#8c93ad', 7); line(c, 'M0 24 L48 24', OUT, 11); line(c, 'M0 24 L48 24', '#e8b64a', 5); }
  else if (v === FRZ) { c.fillStyle = map.theme === 'marsh' ? '#356b66' : map.theme === 'cave' ? '#1f7d92' : '#2f86bd'; c.fillRect(-.5, 14, T + 1, T - 13); cel(c, P('M0 4 L48 4 L48 22 L38 30 L28 22 L16 32 L6 22 L0 24 Z'), '#dff8ff', '#8fd0ec', { lw: 3.5, sx: 0, sy: -7 }); line(c, 'M8 10 L20 10 M28 13 L36 13', '#fff', 3); }
  c.restore();
}
