/* The twelve words. "cast" makes the magic happen; lv is 1, 2 or 3. */
const SPELLS = {
  ZAP: { col: '#ffd93f', dark: '#d9932a', cost: 14, price: [40, 110], kind: 'Attack', what: 'Lightning hits the nearest enemy. It also gives power to crystals.', ex: 'The lightning went ZAP and the robot stopped.', up: ['The lightning jumps to 2 more enemies.', 'The lightning jumps to 5 more enemies and hits harder.'] },
  HOT: { col: '#ff7a45', dark: '#c23a35', cost: 18, price: [50, 120], kind: 'Attack', what: 'Throws a ball of fire. It burns thorns and melts ice.', ex: 'Be careful! The soup is very HOT.', up: ['A bigger fire that hits harder.', 'Throws three balls of fire.'] },
  POP: { col: '#6fd3f2', dark: '#3592c4', cost: 18, price: [50, 120], kind: 'Help', what: 'A bubble goes around you. It stops one hit, then it pops and pushes enemies away.', ex: 'Do not touch the balloon or it will POP.', up: ['The bubble stops 2 hits.', 'The bubble stops 3 hits, and the pop is much bigger.'] },
  AXE: { col: '#c6cfe2', dark: '#7b88ab', cost: 18, price: [60, 130], kind: 'Attack', what: 'Throws a magic axe that comes back. It breaks walls with cracks.', ex: 'She cut the wood with an AXE.', up: ['The axe is bigger and stronger.', 'Throws two axes at the same time.'] },
  ICE: { col: '#9fe6fb', dark: '#4fa6dc', cost: 20, price: [60, 130], kind: 'Attack', what: 'Freezes the enemies near you. It also turns water into a floor.', ex: 'Would you like ICE in your drink?', up: ['Enemies and water stay frozen for longer.', 'The cold wind reaches the whole screen.'] },
  HUG: { col: '#ff8fb0', dark: '#cc4f7d', cost: 40, price: [70, 150], kind: 'Help', what: 'A big warm hug. It gives you 2 hearts back.', ex: 'Grandma always gives me a big HUG.', up: ['Gives you 3 hearts back.', 'Gives you 5 hearts back.'] },
  BEE: { col: '#ffc93c', dark: '#c98620', cost: 24, price: [70, 150], kind: 'Attack', what: 'Calls 4 angry bees. They find enemies and sting them.', ex: 'A BEE makes honey from flowers.', up: ['Calls 6 bees.', 'Calls 10 bees!'] },
  FLY: { col: '#b7a2ff', dark: '#7a5fd3', cost: 28, price: [70, 150], kind: 'Move', what: 'You can fly for 4 seconds. Hold JUMP to go up.', ex: 'Birds can FLY, but dogs cannot.', up: ['You can fly for 6 seconds.', 'You can fly for 8 seconds.'] },
  BOO: { col: '#dfe4ff', dark: '#949ddb', cost: 26, price: [70, 150], kind: 'Move', what: 'You become a ghost for 4 seconds. Nothing can hurt you, and you can walk through ghost walls.', ex: 'He jumped out and shouted “BOO!”', up: ['You are a ghost for 6 seconds.', 'You are a ghost for 8 seconds, and enemies run away from you.'] },
  COW: { col: '#f3eef8', dark: '#a89fc0', cost: 30, price: [80, 170], kind: 'Attack', what: 'A cow falls from the sky and lands on your enemies. Moo!', ex: 'The COW is eating grass in the field.', up: ['Two cows fall.', 'It rains cows! Five of them!'] },
  BIG: { col: '#8fd65f', dark: '#4c9a44', cost: 42, price: [90, 180], kind: 'Power', what: 'You become a giant for 6 seconds. Walk into enemies to hit them. Nothing can hurt you.', ex: 'An elephant is a BIG animal.', up: ['You are a giant for 8 seconds.', 'You are a giant for 11 seconds, and every step shakes the ground.'] },
  SUN: { col: '#ffb52e', dark: '#e0662a', cost: 60, price: [120, 220], kind: 'Power', what: 'A small sun rises and burns every enemy that you can see.', ex: 'The SUN is hot and bright today.', up: ['The sun is stronger and gives you 1 heart.', 'The sun is very strong and gives you 2 hearts.'] },
};
const WORDS = Object.keys(SPELLS);
const known = () => WORDS.filter(w => save.spells[w]);

const Magic = {
  cast(w, G) {
    const p = G.p, lv = save.spells[w] || 1, S = SPELLS[w]; Sound.play(w); p.cast = .5; G.shake(3);
    const tip = Rippa.staffTip(p), X = p.x + tip[0], Y = p.y + tip[1]; G.ring(X, Y, S.col, 60); for (let i = 0; i < 12; i++) G.spark(X, Y, S.col);
    this[w](G, p, lv, X, Y);
  },
  near(G, x, y, r, n, skip = []) { return G.foes.filter(f => f.hp > 0 && !f.hidden && !skip.includes(f) && Math.hypot(f.x - x, f.y - f.h / 2 - y) < r + (f.boss ? 110 : 0)).sort((a, b) => Math.hypot(a.x - x, a.y - a.h / 2 - y) - Math.hypot(b.x - x, b.y - b.h / 2 - y)).slice(0, n); },
  ZAP(G, p, lv, X, Y) {
    let x = X, y = Y, hit = [], n = [1, 3, 6][lv - 1], dmg = [4, 5, 7][lv - 1]; for (const c of G.ents) if (c.k === 'crystal' && !c.on && Math.abs(c.x - p.x) < 340 && Math.abs(c.y - p.y) < 260) { G.bolt(X, Y, c.x, c.y - 34); G.power(c); }
    // an enemy in front of you comes first
    let first = this.near(G, X, Y, 430, 9).sort((a, b) => ((a.x - p.x) * p.dir < 0) - ((b.x - p.x) * p.dir < 0))[0];
    if (!first) { G.bolt(X, Y, X + p.dir * 260, Y + rand(-30, 40)); return; }
    for (let i = 0; i < n && first; i++) { const fx = first.x, fy = first.y - first.h / 2; G.bolt(x, y, fx, fy); G.hurtFoe(first, dmg, 'ZAP', p.x); hit.push(first); x = fx; y = fy; first = this.near(G, x, y, 300, 1, hit)[0]; }
  },
  HOT(G, p, lv, X, Y) { const a = lv > 2 ? [-.22, 0, .22] : [0]; for (const q of a) G.shots.push({ k: 'fire', x: X, y: Y, vx: Math.cos(q) * 520 * p.dir, vy: Math.sin(q) * 520 - 30, g: 200, r: lv > 1 ? 22 : 16, life: 1.4, own: 1, dmg: lv > 1 ? 6 : 5, el: 'HOT', boom: lv > 1 ? 110 : 80 }); },
  POP(G, p, lv) { p.bubble = lv; p.bubbleT = 14; },
  AXE(G, p, lv, X, Y) { for (let i = 0; i < (lv > 2 ? 2 : 1); i++) G.shots.push({ k: 'axe', x: p.x, y: p.y - 44 - i * 46, vx: (560 - i * 90) * p.dir, vy: 0, r: lv > 1 ? 40 : 30, life: 2.2, own: 1, dmg: lv > 1 ? 6 : 4, el: 'AXE', pierce: 1, ret: 1, hits: new Map(), d: p.dir }); },
  ICE(G, p, lv) {
    const r = lv > 2 ? 900 : 300, tm = lv > 1 ? 6 : 4; G.ring(p.x, p.y - 40, '#dff8ff', r, .5); for (let i = 0; i < 26; i++) G.part({ k: 'flake', x: p.x, y: p.y - 40, vx: Math.cos(i) * rand(100, 420), vy: Math.sin(i) * rand(80, 300), life: rand(.5, 1), r: rand(4, 9), c: '#e9fbff' });
    for (const f of G.foes) if (Math.hypot(f.x - p.x, f.y - p.y) < r) { G.hurtFoe(f, 3, 'ICE', p.x); if (f.hp > 0 && !f.boss) { f.ice = tm; } }
    const m = G.map, R = Math.ceil((lv > 1 ? 720 : 620) / T), px = Math.floor(p.x / T), py = Math.floor(p.y / T); for (let x = px - R; x <= px + R; x++) for (let y = py - 4; y <= py + 6; y++) if (m.get(x, y) === WAT && m.get(x, y - 1) === E0) { m.set(x, y, FRZ); G.temp.push({ x, y, v: WAT, t: (lv > 1 ? 15 : 10) + Math.random() * .3 }); }
    for (const s of G.shots) if (!s.own) { s.dead = 1; G.puff(s.x, s.y, '#dff8ff', 3); }
  },
  HUG(G, p, lv) { p.hp = Math.min(save.hearts, p.hp + [2, 3, 5][lv - 1]); p.hug = 1.2; for (let i = 0; i < 12; i++) G.part({ k: 'heart', x: p.x + rand(-40, 40), y: p.y - rand(10, 90), vx: rand(-20, 20), vy: rand(-90, -30), life: rand(.7, 1.3), r: rand(.5, 1) }); },
  BEE(G, p, lv, X, Y) { for (let i = 0; i < [4, 6, 10][lv - 1]; i++) G.shots.push({ k: 'bee', x: X, y: Y, vx: p.dir * rand(60, 220), vy: rand(-240, 40), r: 13, life: 6, own: 1, dmg: 2, el: 'BEE', t: rand(9) }); },
  FLY(G, p, lv) { p.fly = [4, 6, 8][lv - 1]; p.flyM = p.fly; p.vy = -420; p.onG = false; },
  BOO(G, p, lv) { p.boo = [4, 6, 8][lv - 1]; p.booM = p.boo; G.puff(p.x, p.y - 40, '#eef0ff', 12); },
  COW(G, p, lv) {
    const n = [1, 2, 5][lv - 1], t = this.near(G, p.x + p.dir * 180, p.y - 40, 520, n);
    for (let i = 0; i < n; i++) { const x = t[i] ? t[i].x : p.x + p.dir * (150 + i * 90) * (i % 2 && n > 2 ? -1 : 1); G.shots.push({ k: 'cow', x, y: Math.max(G.cam.y - 60 - i * 130, p.y - 620 - i * 130), vx: 0, vy: 300, g: 1500, r: 50, life: 4, own: 1, dmg: 10, el: 'COW', d: p.dir, fy: (t[i] ? t[i].y : p.y) - 60 }); }
  },
  BIG(G, p, lv) { p.big = [6, 8, 11][lv - 1]; p.bigM = p.big; G.shake(10); G.puff(p.x, p.y, '#e9f7d8', 14); },
  SUN(G, p, lv) {
    G.sun = { t: 0, lv }; G.shake(8); if (lv > 1) p.hp = Math.min(save.hearts, p.hp + lv - 1);
    setTimeout(() => { if (Game.state !== 'play') return; const c = G.cam; for (const f of G.foes) if (f.x > c.x - 60 && f.x < c.x + view.vw + 60 && f.y > c.y - 40 && f.y < c.y + view.vh + 120) G.hurtFoe(f, [12, 16, 22][lv - 1], 'SUN', p.x); for (const s of G.shots) if (!s.own) s.dead = 1; const m = G.map; for (let x = Math.floor(c.x / T); x <= (c.x + view.vw) / T; x++) for (let y = Math.floor(c.y / T); y <= (c.y + view.vh) / T; y++) { const v = m.get(x, y); if (v === THN || v === ICE) G.breakTile(x, y); } }, 450);
  },
};

/* ---------- the pen ---------- */
const Ink = {
  strokes: [], live: new Map(), idle: 0, active: false, held: 0, msg: 0, flash: null,
  reset() { this.strokes = []; this.live.clear(); this.idle = 0; this.active = false; this.held = 0; },
  box() { const a = this.strokes.flat(), X = a.map(p => p[0]), Y = a.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; },
  can() { return Game.state === 'play' && Game.p.hp > 0 && known().length > 0 && !Game.cut || Game.state === 'learn' && Learn.step === 'write'; },
  down(id, x, y) { if (!this.can()) { if (Game.state === 'play' && !input.touch) { input.fireP = true; } return; } const s = [[x, y]]; s.t = performance.now(); this.live.set(id, s); this.idle = 0; },
  move(id, x, y) { const s = this.live.get(id); if (!s) return; const l = s[s.length - 1], d = Math.hypot(x - l[0], y - l[1]); if (d < 2.5) return; s.push([x, y]); if (!s.on && Recog.len(s) > 9) { s.on = true; this.strokes.push(s); if (!this.active) { this.active = true; this.held = 0; Sound.play('page'); } } if (s.on && Math.random() < .25) Sound.play('pen'); },
  up(id) {
    const s = this.live.get(id); if (!s) return; this.live.delete(id); this.idle = 0;
    if (!s.on) { if (this.active) { s.push([s[0][0] + 1, s[0][1] + 1]); s.on = true; this.strokes.push(s); } else if (Game.state === 'play') input.fireP = true; return; } // a quick tap is a staff hit
    this.last = null; this.check(false);
  },
  lexicon() { if (Game.state === 'learn') return [Learn.word]; const b = Game.boss, l = known(); if (b && b.seal && !l.includes(b.seal)) l.push(b.seal); return l; },
  check(final) { // read the ink. "sure" words fire at once, others wait for a pause
    if (!this.strokes.length) return; const lex = this.lexicon(); if (!lex.length) return;
    const r = this.last || (this.last = Recog.read(this.strokes, lex)); if (!r) return; const gap = r.second - r.cost, learn = Game.state === 'learn', lim = learn ? .185 : lex.length < 4 ? .165 : Recog.OK;
    if (!final) { this.sure = r.cost < Recog.SURE + (learn ? .02 : 0) && gap > .02; return; }
    if (r.cost < lim && (gap > .004 || r.cost < .1)) { if (r.groups && (learn || r.cost < .11 && gap > .025)) Recog.learn(r.word, r.groups, r.cases); this.done(r.word); } else this.fail(r);
  },
  update(dt) {
    if (this.flash) { this.flash.t += dt; if (this.flash.t > .55) this.flash = null; }
    if (!this.active) return; if (!this.can()) { this.reset(); return; } this.held += dt; if (this.live.size && [...this.live.values()].some(s => s.on)) { this.idle = 0; return; }
    this.idle += dt; if (this.idle > (this.sure ? .28 : Game.state === 'learn' ? 1.05 : .85)) { this.sure = false; this.check(true); }
  },
  done(w) { this.flash = { s: this.strokes, t: 0, c: SPELLS[w].col, ok: true }; this.reset(); Sound.play('good'); buzz(20); if (Game.state === 'learn') Learn.wrote(w); else Game.castWord(w); },
  fail(r) { const n = Recog.len(this.strokes.flat()); this.flash = { s: this.strokes, t: 0, c: '#8d87a8', ok: false }; this.reset(); Sound.play('bad'); if (Game.state === 'learn') Learn.missed(); else if (n > 60) Game.say(r && r.cost < .23 ? 'Almost! Was that ' + cs(r.word) + '? Try again.' : 'I cannot read that. Write bigger, with a space between the letters.', 2.2); },
};
/* Learning a new word: read the card, then write it twice */
const Learn = {
  word: null, step: '', count: 0, t: 0, miss: 0,
  start(w, practice) { this.word = w; this.step = 'card'; this.count = practice ? 1 : 0; this.t = 0; this.miss = 0; this.practice = practice; Game.state = 'learn'; Ink.reset(); UI.spellCard(w, () => { this.step = 'write'; this.t = 0; }); },
  wrote() { this.t = 0; this.miss = 0; this.count++; if (this.count >= 2) { this.step = 'done'; setTimeout(() => { const w = this.word; if (this.practice) { Game.state = 'play'; UI.book(); return; } save.spells[w] = save.spells[w] || 1; writeSave(); Game.p.ink = save.ink; Game.state = 'play'; Sound.play('up'); Game.learned(w); }, 700); } },
  missed() { this.miss++; this.t = 0; },
};
