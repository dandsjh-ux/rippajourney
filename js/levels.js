/* The eight levels. A small builder lays them out from left to right.
   Heights count up from the bottom of the map; dx counts from the start of the last section. */
class Builder {
  constructor(theme, o = {}) { this.theme = theme; this.H = o.H || 24; this.cols = []; this.g = o.g || 5; this.s = 0; this.ents = []; this.roof = 0; this.mat = THEMES[theme].style === 'brick' ? BR : GR; this.id = 0; }
  get x() { return this.cols.length; }
  col() { const c = new Uint8Array(this.H); this.cols.push(c); return c; }
  put(x, up, v) { const y = this.H - up; if (this.cols[x] && y >= 0 && y < this.H) this.cols[x][y] = v; }
  sec(w, f) { this.s = this.x; for (let i = 0; i < w; i++) { const c = this.col(); f(c, i); } if (this.roof) this.lid(0, w, this.roof); return this; }
  run(w, dg = 0) { this.g += dg; return this.sec(w, c => { for (let u = 1; u <= this.g; u++) c[this.H - u] = this.mat; }); }
  pit(w) { return this.sec(w, () => { }); }
  wat(w, v = WAT) { return this.sec(w, c => { for (let u = 1; u < this.g; u++) c[this.H - u] = v; }); }
  lav(w) { return this.wat(w, LAV); }
  spk(w) { return this.sec(w, c => { for (let u = 1; u <= this.g - 2; u++) c[this.H - u] = this.mat; c[this.H - this.g + 1] = SPK; }); }
  lid(dx, w, clear) { for (let i = 0; i < w; i++) { const j = this.mat === GR ? Math.round(hash(Math.floor((this.s + dx + i) / 3), this.g, 21) * 1.4) : 0; for (let u = this.g + clear + 1 + j; u <= this.H; u++) this.put(this.s + dx + i, u, this.mat); } return this; }
  pl(dx, dy, w) { for (let i = 0; i < w; i++) this.put(this.s + dx + i, this.g + dy, ONE); return this; }
  cru(dx, dy, w) { for (let i = 0; i < w; i++) this.put(this.s + dx + i, this.g + dy, CRU); return this; }
  bl(dx, dy, w, h, v) { for (let i = 0; i < w; i++) for (let k = 0; k < h; k++) this.put(this.s + dx + i, this.g + dy - k, v === undefined ? this.mat : v); return this; }
  sp(dx, w, dy = 1) { for (let i = 0; i < w; i++) this.put(this.s + dx + i, this.g + dy, SPK); return this; }
  // a wall with a hole in it; the hole is closed by something only one spell can open
  door(dx, v, w = 1, h = 3) { this.bl(dx, h, w, h, v); if (!this.roof) this.bl(dx - 1, h + 6, w + 2, 6); else for (let i = 0; i < w; i++) for (let u = this.g + h + 1; u <= this.H; u++) this.put(this.s + dx + i, u, this.mat); return this; }
  gate(dx, id, h = 3) { this.door(dx, GATE, 1, h); this.e('gate', dx, 0, { id, h }); return this; }
  e(k, dx, dy = 0, o = {}) { this.ents.push(Object.assign({ k, x: (this.s + dx + .5) * T, y: (this.H - this.g - dy) * T, n: this.id++ }, o)); return this; }
  gems(dx, dy, n, arc = 0) { for (let i = 0; i < n; i++) this.e('gem', dx + i, dy + (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); return this; }
  mv(dx, dy, tx, ty, w = 3, p = 4) { return this.e('mover', dx, dy, { tx: tx * T, ty: -ty * T, w, p }); }
  talk(dx, key, once = true) { return this.e('talk', dx, 0, { key, once }); }
  sign(dx, text, dy = 0) { return this.e('sign', dx, dy, { text }); }
  end() { const w = this.x, m = new TileMap(w, this.H, this.theme); for (let x = 0; x < w; x++) for (let y = 0; y < this.H; y++) m.g[y * w + x] = this.cols[x][y]; return { map: m, ents: this.ents, theme: this.theme }; }
}

const LEVELS = [
  { name: 'Whisper Wood', word: 'OAK', theme: 'forest', about: 'Learn to run, jump and write your first spells.', learn: ['ZAP', 'HOT'], build() {
    const b = new Builder('forest');
    b.run(15).e('start', 3).talk(5, 'intro').e('tut', 7, 0, { step: 'move' }).gems(9, 1, 4);
    b.run(5, 1).e('tut', 0, 0, { step: 'jump' }); b.run(6, 1).gems(1, 1, 3); b.run(5, 2).e('sign', 2, 0, { text: 'Hold JUMP to go higher. Hold it while you fall, and your cape helps you to fall slowly.' });
    b.pit(3).gems(0, 2, 3, 1); b.run(10).e('tut', 1, 0, { step: 'fire' }).e('blot', 7).gems(3, 1, 3);
    b.run(6, -2).pl(1, 3, 4).gems(1, 4, 4); b.run(12).talk(2, 'tome1').e('tome', 6, 0, { word: 'ZAP' });
    b.run(16).e('blot', 5).e('blot', 9).talk(11, 'gate1').e('crystal', 13, 0, { id: 1 }).gate(15, 1);
    b.run(9).e('check', 3).gems(5, 1, 3); b.run(5, 1).e('blot', 2); b.pit(3); b.run(4, 1).e('spring', 2).sign(0, 'A red mushroom throws you up into the air. Jump on it!');
    b.run(12).bl(2, 7, 9, 2).gems(4, 8, 5).e('letter', 9, 9, { i: 0 }).e('blot', 5, 7).e('blot', 7).pl(0, 3, 2);
    b.wat(5).pl(1, 1, 1).pl(3, 2, 1).gems(1, 3, 3); b.run(8, -1).e('bat', 5, 3).e('heart', 6, 1); b.run(6, 2); b.run(12, -1).e('talk', 2, 0, { key: 'tome2', once: true }).e('tome', 6, 0, { word: 'HOT' });
    b.run(8).door(5, THN, 2).sign(1, 'Thorns block the way. Fire burns thorns. Write HOT.'); b.run(9).e('check', 2).e('blot', 5).e('blot', 7);
    b.run(10, 1).e('beetle', 5).talk(1, 'beetle').pl(2, 3, 5).gems(2, 4, 5); b.pit(4).pl(1, 1, 2);
    b.run(6, 1).e('bat', 3, 3); b.run(5, 2).e('blot', 2); b.run(9, -2).pl(0, 4, 2).pl(3, 6, 3).pl(7, 8, 3).e('letter', 8, 9, { i: 1 }).gems(3, 7, 3).e('beetle', 5);
    b.pit(9).mv(1, 0, 6, 0, 3, 4.5).gems(2, 2, 6, 1); b.run(8).e('check', 2).sign(4, 'Look for three gold letters in every level. They are well hidden!'); b.wat(4).pl(1, 1, 2);
    b.run(14, 1).e('blot', 4).e('bat', 7, 3).e('beetle', 10).pl(4, 3, 3).pl(8, 5, 3).gems(8, 6, 3); b.run(5, 2); b.pit(3); b.run(7).e('blot', 4).door(5, THN, 1, 2).bl(5, 8, 1, 6);
    b.run(12, -2).pl(1, 3, 2).bl(4, 6, 4, 1).e('chest', 6, 6).e('blot', 5).e('blot', 8).e('letter', 10, 3.4, { i: 2 }); b.pit(4).gems(0, 2, 4, 1);
    b.run(7, 1).e('bat', 3, 4).e('bat', 5, 3); b.run(16, -1).talk(3, 'end1').e('portal', 10); return b.end();
  } },
  { name: 'Glimmer Caves', word: 'GEM', theme: 'cave', about: 'Dark tunnels, bright crystals and very hungry bats.', learn: ['POP', 'AXE'], build() {
    const b = new Builder('cave', { H: 28, g: 14 }); b.roof = 9;
    b.run(12).e('start', 3).talk(5, 'cave').gems(8, 1, 3); b.run(6, -1).e('bat', 3, 4); b.run(6, -1).e('blot', 3); b.run(8, -2).e('bat', 3, 4).e('bat', 6, 3); b.spk(3).gems(0, 2, 3, 1);
    b.run(10).talk(1, 'tome3').e('tome', 6, 0, { word: 'POP' }); b.run(12).e('spitter', 5).e('spitter', 10).sign(1, 'This plant spits seeds. Write POP for a shield, or jump over them.').pl(3, 3, 3).gems(3, 4, 3);
    b.run(5, 2); b.pit(4).pl(1, 1, 1); b.run(9, 1).e('check', 2).e('beetle', 6); b.run(5, -3).e('bat', 2, 4);
    b.run(6, -2).e('crystal', 3, 0, { id: 1 }); b.run(4).gate(3, 1); b.wat(7).pl(1, 1, 1).pl(3, 2, 1).pl(5, 1, 1).gems(1, 3, 5, 1);
    b.run(10).e('beetle', 4).e('bat', 7, 4).bl(4, 3, 3, 1).e('letter', 5, 4.2, { i: 0 }); b.run(4, 2).e('spring', 2); b.run(8, 4).e('spitter', 6).gems(1, 1, 4);
    b.run(12).talk(1, 'tome4').e('tome', 7, 0, { word: 'AXE' }); b.run(9).door(5, CRK, 2).sign(1, 'This wall has cracks in it. A good AXE can break it.'); b.run(10).e('check', 2).e('golem', 7).talk(0, 'golem');
    b.run(6, -3).e('bat', 2, 4).e('bat', 4, 3); b.pit(10).mv(1, 0, 7, 0, 3, 4).e('bat', 5, 4).gems(2, 2, 6, 1); b.run(6).e('blot', 2).e('blot', 4);
    b.roof = 12; b.run(16).pl(1, 3, 3).pl(5, 5, 3).pl(9, 7, 3).pl(13, 9, 3).e('letter', 14, 10.2, { i: 1 }).gems(5, 6, 3).gems(9, 8, 3).e('spitter', 6).e('beetle', 11).e('bat', 8, 9); b.roof = 8;
    b.run(5, -1).e('crystal', 2, 0, { id: 2 }).e('spitter', 4); b.run(4).gate(3, 2); b.run(8, -1).e('check', 2).e('heart', 5, 1); b.spk(4).cru(0, 0, 4); b.run(4); b.spk(5).cru(1, 1, 1).cru(3, 1, 1).e('bat', 2, 4); b.run(9, 1).e('beetle', 3).e('beetle', 6);
    b.run(11, 1).bl(2, 4, 8, 1).bl(2, 3, 1, 3, CRK).e('chest', 5).e('letter', 8, 1.2, { i: 2 }).bl(10, 3, 1, 3).pl(0, 3, 2).e('blot', 5, 4).e('spitter', 8, 4).sign(0, 'There is something behind this wall...');
    b.run(5, -1); b.wat(8).mv(1, 1, 0, 3, 2, 3).mv(5, 3, 0, -2, 2, 3).gems(1, 5, 6); b.run(7, 1).e('blot', 3).e('bat', 5, 3); b.run(12).e('golem', 8).e('bat', 5, 4); b.run(15, 1).talk(2, 'end2').e('portal', 9); return b.end();
  } },
  { name: 'Mushroom Marsh', word: 'BOG', theme: 'marsh', about: 'Bouncy mushrooms, deep water and a lot of mud.', learn: ['ICE', 'HUG'], build() {
    const b = new Builder('marsh');
    b.run(12).e('start', 3).talk(5, 'marsh').gems(8, 1, 3); b.wat(4).pl(1, 1, 2); b.run(7).e('blot', 3).e('blot', 5); b.wat(5).pl(1, 1, 1).pl(3, 2, 1).gems(1, 3, 3); b.run(4, 2).e('spring', 2);
    b.run(8, 4).e('spitter', 5).gems(1, 1, 3); b.run(6, -3).e('bat', 3, 4); b.run(12, -2).talk(2, 'tome5').e('tome', 7, 0, { word: 'ICE' });
    b.run(4).sign(1, 'This water is too wide to jump. ICE turns water into a floor for a short time.').e('check', 3); b.wat(11).gems(1, 1, 9); b.run(8).e('beetle', 5).e('spitter', 7);
    b.run(6, 1).e('spring', 4); b.run(10).bl(1, 7, 8, 1).e('letter', 7, 8.2, { i: 0 }).e('scribe', 4, 8).e('blot', 3).e('blot', 7); b.wat(5).pl(2, 1, 1); b.run(7).e('scribe', 5, 1).talk(0, 'scribe');
    b.run(5, 2).e('bat', 3, 3); b.pit(8).e('spring', 0).mv(1, -1, 5, 2, 2, 4); b.run(9).talk(1, 'tome6').e('tome', 6, 0, { word: 'HUG' }); b.run(6, -2).e('check', 2).e('blot', 4);
    b.run(14).pl(1, 3, 3).pl(5, 6, 3).pl(9, 9, 4).e('spring', 13).e('letter', 11, 10.2, { i: 1 }).e('spitter', 4).e('spitter', 9).e('bat', 7, 7); b.wat(12).gems(2, 1, 8).e('bat', 5, 4).e('bat', 9, 3);
    b.run(5).e('beetle', 3); b.run(5, 2).e('blot', 2); b.run(5, 2).e('spitter', 3); b.pit(4); b.run(8, -1).e('scribe', 5, 1).e('heart', 2, 1); b.run(6, -3).door(4, THN, 2);
    b.run(12).e('check', 1).e('golem', 8).pl(3, 3, 5).gems(3, 4, 5); b.wat(6).mv(1, 1, 3, 0, 2, 3); b.run(3); b.wat(6).mv(4, 1, -3, 1, 2, 3).e('bat', 3, 4); b.run(8, 1).e('spring', 6).e('spitter', 3);
    b.run(12).bl(1, 6, 4, 1).bl(7, 8, 4, 1).e('chest', 9, 8).e('scribe', 3, 6).e('beetle', 5).e('beetle', 8); b.wat(14).pl(5, 1, 3).e('spring', 6, 1).e('letter', 6, 8, { i: 2 }).gems(6, 3, 1).gems(0, 1, 4).gems(9, 1, 4);
    b.run(8).e('blot', 2).e('blot', 4).e('scribe', 6, 1); b.run(5, 2); b.pit(5).pl(2, 0, 1); b.run(16, -1).talk(3, 'end3').e('portal', 10); return b.end();
  } },
  { name: 'Thorn Keep', word: 'KEY', theme: 'castle', about: 'The castle of Sir Thornwick. BOSS LEVEL!', learn: ['BEE'], boss: 'thorn', build() {
    const b = new Builder('castle', { H: 24, g: 5 });
    b.run(13).e('start', 3).talk(5, 'keep').gems(8, 1, 4); b.run(6, 1).e('knight', 4).sign(1, 'A knight holds up a shield. Your staff cannot hurt it from the front, but spells can.'); b.roof = 9;
    b.run(12, 1).e('knight', 8).pl(3, 3, 4).gems(3, 4, 4); b.spk(4).pl(1, 0, 2); b.run(6).e('bat', 3, 4); b.run(4, 2); b.run(4, 2).e('crystal', 2, 0, { id: 1 }); b.run(8, -4).gate(6, 1).e('knight', 3);
    b.run(8).e('check', 2).e('scribe', 6, 1); b.spk(8).mv(1, 0, 4, 2, 2, 3.5).gems(2, 2, 5); b.run(5).e('spitter', 3); b.run(5, 2).e('blot', 2); b.run(6, 2).door(4, CRK, 2);
    b.run(12).talk(1, 'tome7').e('tome', 6, 0, { word: 'BEE' }); b.run(12, -2).e('bat', 4, 4).e('bat', 7, 3).e('bat', 9, 4).e('knight', 9); b.pit(6).cru(1, 0, 1).cru(3, 1, 1).cru(5, 1, 1);
    b.roof = 12; b.run(14).e('check', 2).pl(4, 3, 3).pl(8, 5, 3).pl(11, 8, 3).e('letter', 12, 9.2, { i: 0 }).e('knight', 8).e('scribe', 10, 6).gems(8, 6, 3); b.roof = 9; b.run(5, -2); b.lav(5).pl(1, 1, 1).pl(3, 2, 1);
    b.run(10).e('knight', 4).e('knight', 8).bl(3, 4, 4, 1).e('spitter', 5, 4).e('letter', 6, 1.2, { i: 1 }); b.run(6, 2).door(3, THN, 2).e('spitter', 5); b.spk(6).cru(0, 0, 6).e('bat', 3, 4);
    b.run(12).e('golem', 8).e('heart', 3, 1).talk(1, 'half'); b.run(4, -1).e('crystal', 2, 0, { id: 2 }); b.lav(9).mv(1, 0, 6, 0, 2, 3).e('bat', 5, 4).gems(2, 2, 5); b.run(5).gate(3, 2);
    b.run(9).bl(1, 4, 6, 1).bl(1, 3, 1, 3, CRK).bl(6, 3, 1, 3).e('chest', 3).e('letter', 5, 1.2, { i: 2 }).pl(0, 2, 1).e('knight', 4, 4); b.run(6, -1).e('scribe', 4, 1); b.run(12).e('check', 4).e('heart', 7, 1).e('heart', 9, 1).talk(5, 'before1');
    b.roof = 13; b.g = 5; b.run(3); b.run(27).e('arena', 0, 0, { w: 27 }).e('boss', 20, 0, { who: 'thorn' }).pl(4, 3, 3).pl(20, 3, 3); b.roof = 9; b.run(16).e('portal', 9); return b.end();
  } },
  { name: 'Frostpeak', word: 'SKY', theme: 'snow', about: 'High mountains and a very long way down.', learn: ['FLY', 'BOO'], build() {
    const b = new Builder('snow', { H: 30, g: 6 });
    b.run(12).e('start', 3).talk(5, 'snow').gems(8, 1, 3); b.run(5, 2).e('frost', 3); b.run(5, 2).e('bat', 2, 4); b.pit(5).pl(2, 0, 1); b.run(8, 1).e('frost', 3).e('frost', 6).sign(1, 'These little imps are made of ice. They hate fire. Write HOT!'); b.run(6, 2).door(4, ICE, 2);
    b.run(12).talk(1, 'tome8').e('tome', 6, 0, { word: 'FLY' }); b.run(4).sign(1, 'FLY: hold JUMP to go up. Watch the time! You will fall when the spell ends.').e('check', 3); b.pit(16).gems(1, 2, 14, 3).e('bat', 8, 5).pl(8, -1, 1);
    b.run(8).e('frost', 4).e('beetle', 6); b.run(5, 3); b.run(5, 3).e('spitter', 3); b.pit(8).mv(0, 0, 3, 3, 2, 3.2).mv(5, 3, 0, -4, 2, 3.2).gems(1, 4, 6); b.run(9, 1).e('golem', 6).e('check', 1);
    b.run(6, -3).e('frost', 3); b.run(7, -3).e('bat', 3, 4).e('bat', 5, 5).bl(1, 5, 5, 1).e('letter', 3, 6.2, { i: 0 }).pl(0, 3, 1); b.wat(9).gems(1, 1, 7); b.run(12).talk(1, 'tome9').e('tome', 7, 0, { word: 'BOO' });
    b.run(9).door(5, GHO, 3).sign(1, 'A ghost wall! You can walk through it only when you are a ghost. BOO!'); b.run(7).e('check', 2).e('scribe', 5, 1); b.run(6, 2).e('spring', 4); b.run(8, 4).e('frost', 3).e('frost', 6); 
    b.pit(20).gems(1, 2, 18, 4).pl(9, 0, 2).e('spring', 10, 0).e('letter', 10, 8, { i: 1 }).e('bat', 5, 3).e('bat', 15, 3); b.run(7).e('heart', 2, 1).e('beetle', 5); b.pit(3); b.run(3, 2); b.pit(4); b.run(4, -1).e('frost', 2); b.pit(5).cru(1, 0, 1).cru(3, 1, 1);
    b.run(12, -2).e('check', 1).e('golem', 8).e('scribe', 5, 4).pl(3, 3, 6).gems(3, 4, 6); b.run(6, -3).door(4, ICE, 1); b.wat(12).e('bat', 5, 3).e('bat', 9, 4).gems(1, 1, 10); b.run(5).e('spring', 3);
    b.run(10, 5).e('frost', 4).e('frost', 7).e('spitter', 9); b.run(10).door(1, GHO, 2).door(8, GHO, 2).e('chest', 5).e('letter', 6, 1.2, { i: 2 }); b.pit(10).mv(1, 0, 6, 1, 2, 3).e('bat', 6, 4); b.run(8).e('scribe', 4, 1).e('frost', 6); b.run(16, -2).talk(3, 'end5').e('portal', 10); return b.end();
  } },
  { name: 'Ember Mines', word: 'ASH', theme: 'lava', about: 'Hot, loud and full of fire imps. Do not fall!', learn: ['COW'], build() {
    const b = new Builder('lava', { H: 28, g: 12 }); b.roof = 10;
    b.run(12).e('start', 3).talk(5, 'mines').gems(8, 1, 3); b.lav(4).pl(1, 1, 2); b.run(8).e('ember', 5).sign(1, 'Fire imps leave fire on the ground. ICE is very strong against them.'); b.run(5, -2).e('bat', 3, 4); b.lav(7).cru(1, 0, 2).cru(4, 0, 2).gems(1, 1, 6);
    b.run(9).e('ember', 4).e('beetle', 7); b.run(5, 2).e('crystal', 3, 0, { id: 1 }); b.run(7, 2).gate(5, 1).e('spitter', 3); b.run(12).talk(1, 'tome10').e('tome', 7, 0, { word: 'COW' }); b.run(12, -1).e('check', 1).e('golem', 8).e('ember', 5);
    b.lav(12).mv(1, 0, 8, 0, 2, 4).e('bat', 4, 4).e('bat', 9, 4).gems(2, 2, 8); b.run(6).door(4, CRK, 2); b.run(8, -3).e('knight', 4).e('ember', 6); b.lav(5).pl(1, 1, 1).pl(3, 2, 1); b.run(5, 1).e('spring', 3);
    b.roof = 13; b.run(13).bl(1, 6, 5, 1).bl(8, 8, 4, 1).e('letter', 10, 9.2, { i: 0 }).e('ember', 3, 6).e('scribe', 9, 8).e('beetle', 4).e('beetle', 8).gems(1, 7, 5); b.roof = 10; b.run(6, 2).e('check', 2).e('heart', 4, 1);
    b.lav(16).gems(1, 2, 14, 2).pl(8, 0, 1).e('bat', 5, 4).e("bat", 11, 4); b.run(8).e('ember', 3).e('ember', 6); b.run(5, 2).e('spitter', 3); b.lav(6).cru(0, 0, 6).e('bat', 3, 3); b.run(10).e('knight', 4).e('scribe', 7, 2);
    b.run(9).door(1, GHO, 2).door(7, GHO, 2).e('chest', 4).e('letter', 5, 1.2, { i: 1 }); b.run(6, -3).e('ember', 3); b.run(6, -2).e('check', 2).e('ember', 4); b.lav(9).mv(1, 1, 0, 3, 2, 3).mv(5, 3, 0, -2, 2, 2.6).gems(1, 5, 7); b.run(7, 1).e('golem', 4);
    b.run(4).e('crystal', 2, 0, { id: 2 }); b.lav(4); b.run(6).gate(4, 2).e('ember', 2); b.roof = 13; b.run(14).pl(1, 3, 2).pl(4, 6, 2).pl(7, 9, 4).e('letter', 9, 10.2, { i: 2 }).e('golem', 9).e('bat', 5, 7).gems(4, 7, 2); b.roof = 10;
    b.lav(10).cru(1, 0, 1).cru(3, 1, 1).cru(5, 1, 1).cru(7, 0, 1).cru(9, 0, 1).e('bat', 5, 4); b.run(9, 1).e('check', 1).e('knight', 5).e('ember', 7); b.run(16, 1).talk(3, 'end6').e('portal', 10); return b.end();
  } },
  { name: 'The Haunted Library', word: 'OLD', theme: 'ghost', about: 'Every book is empty. Who is making that noise?', learn: ['BIG'], build() {
    const b = new Builder('ghost', { H: 28, g: 8 }); b.roof = 0;
    b.run(12).e('start', 3).talk(5, 'library').gems(8, 1, 3); b.run(8, 1).e('ghost', 6, 1).sign(1, 'Ghosts are shy. They stop when you look at them, and they come when you turn around.'); b.roof = 10; b.run(8, 1).e('ghost', 4, 2).e('knight', 6); b.spk(5).pl(2, 1, 1); b.run(6).e('scribe', 4, 1);
    b.run(5, 3).pl(0, 0, 1); b.run(8).door(5, GHO, 2).e('blot', 3); b.run(9).e('check', 2).e('ghost', 6, 2); b.pit(9).cru(1, 0, 1).cru(3, 1, 1).cru(5, 2, 1).cru(7, 1, 1).gems(1, 3, 7); b.run(12).talk(1, 'tome11').e('tome', 7, 0, { word: 'BIG' });
    b.run(10).e('knight', 3).e('knight', 5).e('knight', 7).e('knight', 9).sign(0, 'So many knights! It is time to be BIG.'); b.run(6, -2).door(4, CRK, 2); b.run(7, -2).e('check', 2).e('ghost', 5, 2); b.roof = 13;
    b.run(18).pl(1, 3, 3).pl(5, 5, 4).pl(10, 7, 3).pl(14, 9, 4).e('letter', 16, 10.2, { i: 0 }).e('ghost', 6, 6).e('ghost', 11, 8).e('scribe', 7, 1).e('knight', 12).gems(5, 6, 4).gems(10, 8, 3); b.roof = 10;
    b.pit(14).gems(1, 2, 12, 3).e('ghost', 7, 3).pl(7, -1, 1); b.run(7).e('crystal', 3, 0, { id: 1 }).e('scribe', 5, 1); b.run(6).gate(3, 1).e('knight', 5); b.spk(8).mv(1, 1, 0, 3, 2, 3).mv(5, 3, 0, -2, 2, 3); b.run(8, 1).e('heart', 3, 1).e('check', 5);
    b.run(12).e('golem', 5).e('golem', 9).e('ghost', 7, 4); b.run(5, 2).e('spring', 3); b.run(12, 3).bl(2, 5, 8, 1).bl(2, 4, 1, 4, GHO).bl(9, 4, 1, 4).e('chest', 5).e('letter', 7, 1.2, { i: 1 }).pl(0, 3, 2).e('scribe', 6, 5).e('blot', 4, 5);
    b.run(5, -2).e('ghost', 3, 2); b.pit(6).cru(0, 0, 6).e('bat', 3, 3); b.run(5).e('spitter', 3); b.run(6, -2).door(3, THN, 2); b.run(9).e('check', 2).e('ghost', 4, 2).e('ghost', 7, 3); b.wat(14).gems(1, 1, 12).e('bat', 6, 4).e('bat', 10, 4);
    b.run(6).e('scribe', 4, 1); b.run(5, 2).e('knight', 3); b.run(5, 2).e('spring', 3); b.run(12, 2).bl(1, 5, 3, 1).bl(6, 7, 5, 1).e('letter', 9, 8.2, { i: 2 }).e('knight', 5).e('knight', 8).e('ghost', 8, 8); b.pit(12).mv(1, 0, 8, 0, 2, 3.4).e('ghost', 6, 3).gems(2, 2, 8);
    b.run(12, -2).e('golem', 6).e('scribe', 9, 2).e('scribe', 4, 3); b.run(16, 1).talk(3, 'end7').e('portal', 10); return b.end();
  } },
  { name: 'The Ink Tower', word: 'END', theme: 'tower', about: 'King Blot is waiting at the top. FINAL BOSS!', learn: ['SUN'], boss: 'blot', build() {
    const b = new Builder('tower', { H: 30, g: 6 });
    b.run(12).e('start', 3).talk(5, 'tower').gems(8, 1, 3); b.roof = 11; b.run(8, 1).e('scribe', 4, 1).e('knight', 6); b.lav(6).cru(1, 0, 1).cru(3, 1, 1).cru(5, 1, 1); b.run(8, 1).e('ghost', 4, 2).e('frost', 6); b.run(5, 3).pl(0, 0, 1).e('ember', 3);
    b.run(8).door(5, ICE, 2).e('frost', 3); b.run(8).e('check', 2).e('golem', 6); b.lav(16).gems(1, 2, 14, 3).pl(8, 0, 1).e('bat', 5, 5).e('bat', 11, 5); b.run(6).e('scribe', 3, 1).e('scribe', 5, 3); b.run(5, 2).e('spring', 3); 
    b.run(12, 3).bl(1, 4, 3, 1).bl(6, 6, 4, 1).e('letter', 8, 7.2, { i: 0 }).e('knight', 5).e('knight', 8).e('knight', 10); b.run(7, -2).door(4, CRK, 2); b.run(12).talk(1, 'tome12').e('tome', 6, 0, { word: 'SUN' });
    b.run(12).e('ghost', 4, 2).e('ghost', 6, 3).e('ghost', 8, 2).e('scribe', 10, 1).e('check', 1).sign(2, 'So many ghosts! Fill your ink first, then write SUN.'); b.spk(9).mv(1, 0, 6, 1, 2, 3).e('bat', 5, 4); b.run(6, 1).door(3, THN, 2); b.run(5, 2).e('crystal', 3, 0, { id: 1 });
    b.lav(8).pl(1, 1, 1).pl(4, 2, 1).pl(6, 1, 1).e('ghost', 4, 4); b.run(8).gate(3, 1).e('ember', 5).e('frost', 7); b.roof = 14; b.run(16).pl(1, 3, 3).pl(6, 5, 3).pl(10, 8, 2).pl(13, 10, 3).e('letter', 14, 11.2, { i: 1 }).e('golem', 8).e('scribe', 7, 6).gems(6, 6, 3); b.roof = 11;
    b.run(10).door(1, GHO, 2).door(8, GHO, 2).e('chest', 5).e('letter', 6, 1.2, { i: 2 }); b.run(7, -2).e('check', 2).e('knight', 5); b.pit(16).cru(1, 0, 1).cru(3, 1, 1).cru(5, 2, 1).pl(8, 1, 2).cru(11, 2, 1).cru(13, 1, 1).cru(15, 0, 1).e('ghost', 8, 4);
    b.run(12).e('golem', 5).e('golem', 9).e('scribe', 7, 4); b.run(6, 2).e('heart', 2, 1).e('heart', 4, 1); b.run(14).e('check', 4).talk(6, 'before2'); b.roof = 0; b.run(3); b.run(30).e('arena', 0, 0, { w: 30 }).e('boss', 21, 0, { who: 'blot' }).pl(3, 3, 4).pl(23, 3, 4).pl(12, 5, 6); b.roof = 0; b.run(16).e('portal', 9); return b.end();
  } },
];

/* ---------- words. Short sentences, common words (B1 English) ---------- */
const TALK = {
  intro: [['quill', '', 'Rippa! There you are! Something terrible has happened.'], ['rippa', 'wow', 'What is it, Quill?'], ['quill', '', 'King Blot has stolen the words from our books. Every page in the land is empty!'], ['rippa', 'angry', 'No words? No stories? I will bring them back!'], ['quill', '', 'Good. He lives in the Ink Tower. It is a long journey, but I will help you. Let’s go!']],
  tome1: [['quill', '', 'Look, a spell book! King Blot’s blots dropped it.'], ['quill', '', 'Your staff is special. If you write a word in the air, the word becomes real. Touch the book and try it!']],
  gate1: [['rippa', 'wow', 'The gate is closed, and there is no key.'], ['quill', '', 'Do you see that dark crystal? It needs power. Stand near it and write ZAP.']],
  tome2: [['quill', '', 'Another spell book! This one feels warm...']],
  beetle: [['quill', '', 'Be careful! That beetle has a hard shell. Your staff cannot hurt it.'], ['quill', '', 'Use a spell, or jump on it to turn it over.']],
  end1: [['rippa', 'happy', 'We did it! What is this door made of?'], ['quill', '', 'Light and stories. It will take us to the Glimmer Caves. King Blot’s bats live there.']],
  cave: [['rippa', 'calm', 'It is dark in here, but the crystals are beautiful.'], ['quill', '', 'Your staff gives some light. Stay close to the ground, and listen for bats!']],
  tome3: [['quill', '', 'A new spell book! This word makes a sound like a bubble.']],
  tome4: [['rippa', 'wow', 'This book is really heavy!'], ['quill', '', 'Then it must be a strong spell. Pick it up with both hands.']],
  golem: [['quill', '', 'A stone golem! It is slow, but it hits hard. Move away when it lifts its arms.']],
  end2: [['quill', '', 'Fresh air at last! You are getting better at this.'], ['rippa', 'happy', 'My handwriting is getting better, too.']],
  marsh: [['rippa', 'calm', 'It smells like old socks here.'], ['quill', '', 'That is the marsh. The water is deep and Rippas do not swim well. Try to stay dry.']],
  tome5: [['quill', '', 'Brrr! Feel how cold this book is. I think we need it to cross the water.']],
  scribe: [['quill', '', 'A scribe! They work for King Blot. They throw balls of ink.'], ['quill', '', 'Quick tip: when you start to write, time goes slowly. Use this to stay safe.']],
  tome6: [['rippa', 'calm', 'This book is soft and warm. I feel better already.'], ['quill', '', 'Not every spell is for fighting, Rippa.']],
  end3: [['quill', '', 'Behind this door is Thorn Keep. Sir Thornwick guards the road to the mountains.'], ['rippa', 'angry', 'Then we have to beat him.'], ['quill', '', 'Open your spell book first. You can use your gems to make spells stronger.']],
  keep: [['quill', '', 'Sir Thornwick was a kind knight once. Then King Blot took the words from his heart.'], ['rippa', 'calm', 'So he forgot who he was? That is sad.']],
  tome7: [['rippa', 'wow', 'This book is buzzing!']],
  half: [['quill', '', 'Well done, we are in the middle of the castle. I can hear big, heavy feet...']],
  before1: [['quill', '', 'He is in the next room. Remember this: magic paper protects him.'], ['quill', '', 'When he is tired, you will see a word on his chest. Write that word to break the paper. Then hit him hard!']],
  boss1: [['thorn', '', 'WHO... COMES... TO MY... HALL?'], ['rippa', 'angry', 'My name is Rippa, and I want our words back!'], ['thorn', '', 'WORDS... I HAD... WORDS... GO AWAY!']],
  boss1end: [['thorn', '', 'My head is clear. I remember now... My name is Thornwick. I was a knight, and I loved poems!'], ['rippa', 'happy', 'Welcome back, Sir Thornwick!'], ['thorn', '', 'Thank you, small wizard. Take the mountain road. And be careful: the king is made of ink. He hates the light.']],
  snow: [['rippa', 'happy', 'Snow! We are so high up!'], ['quill', '', 'Yes, and it is a long way down. Look before you jump.']],
  tome8: [['quill', '', 'Oh, I know this word very well. It is my favourite!'], ['rippa', 'wow', 'Is it... “lunch”?'], ['quill', '', 'No. Better than lunch.']],
  tome9: [['rippa', 'wow', 'I cannot hold this book. My hand goes through it!'], ['quill', '', 'Then say hello to it nicely.']],
  end5: [['quill', '', 'Do you see the smoke? Those are the Ember Mines. King Blot makes his ink there.'], ['rippa', 'calm', 'From cold to hot. I should wear a different cape.']],
  mines: [['quill', '', 'It is too hot for owls! Be careful, the red rock is melted. Never touch it.']],
  tome10: [['rippa', 'wow', 'Quill... this book just said “moo”.'], ['quill', '', 'Magic is strange. Do not ask questions. Just look up.']],
  end6: [['rippa', 'angry', 'We stopped the ink machines. King Blot will be angry now.'], ['quill', '', 'Good! Angry people make mistakes. The old library is next. I was born there.']],
  library: [['quill', '', 'My poor library! All these books, and no words in them.'], ['rippa', 'calm', 'We will fill them again, Quill. I promise.']],
  tome11: [['quill', '', 'Finally, a book that is the right size for you.'], ['rippa', 'angry', 'Hey! I am not that small!'], ['quill', '', 'Read it, and you will not be small at all.']],
  end7: [['quill', '', 'This is it, Rippa. The last door. The Ink Tower.'], ['rippa', 'calm', 'I am a little scared.'], ['quill', '', 'Me too. Brave people are often scared. They just keep walking.']],
  tower: [['blot', '', 'Little wizard! Did you come to give me more words?'], ['rippa', 'angry', 'I came to take them all back!'], ['blot', '', 'Then climb, if you can. I will drink every word in your head!']],
  tome12: [['quill', '', 'The last spell book! It is so bright. This is the word that King Blot fears the most.']],
  before2: [['quill', '', 'He is behind this door. Paper protects him, too. Write the word that you see on him.'], ['rippa', 'calm', 'Quill... thank you for coming with me.'], ['quill', '', 'Always. Now, take your staff and write the last page of this story.']],
  boss2: [['blot', '', 'So, you are here. Do you know why I took the words?'], ['rippa', 'calm', 'Tell me.'], ['blot', '', 'Nobody ever wrote a story about ME! So now there will be NO stories!']],
  boss2end: [['blot', '', 'I am... getting smaller. All the words are leaving me...'], ['rippa', 'calm', 'You wanted a story. I can write one about you. But it needs a better ending.'], ['blot', '', 'You would... do that? For me?'], ['rippa', 'happy', 'Every story needs a king who learns to share.'], ['quill', '', 'Look, Rippa! The words are flying home!']],
};
const TIPS = [
  'You can write ZAP, zap or Zap. Your staff can read them all.', 'Leave a small space between your letters. Then your staff can read them better.', 'When you start to write, time goes slowly. Do not panic!', 'Spells use ink. Hit enemies with your staff to get ink back.', 'Fire is strong against ice and plants. Ice is strong against fire.', 'Hold JUMP while you fall. Your cape will help you to fall slowly.',
  'You can write anywhere on the screen. You do not need to write on the enemy.', 'Low on hearts? Find a safe place and write HUG.', 'You can jump on most enemies. It hurts them a little.', 'Gems make your spells stronger. Open your spell book to use them.', 'Every level has three gold letters. Together, they make a word.', 'Ghosts do not move when you look at them.', 'ICE can freeze water. Then you can walk on it.', 'An AXE comes back to you, so it can hit an enemy twice.', 'Your staff learns your handwriting. The more you write, the better it reads.', 'Touch a lantern to save your place.', 'When you are BIG, just walk into your enemies!',
];
if (typeof module !== 'undefined') module.exports = { LEVELS, TALK, TIPS, Builder };
