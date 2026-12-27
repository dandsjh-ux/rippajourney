/* All sound is made live with Web Audio, so there are no sound files to load. */
const Sound = (() => {
  let ac, master, mus, sfx, noiseBuf, delay, song = null, timer = null, step = 0, next = 0;
  const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); volumes();
    delay = ac.createDelay(1); delay.delayTime.value = .29; const fb = ac.createGain(); fb.gain.value = .3; const wet = ac.createGain(); wet.gain.value = .22;
    const lp = ac.createBiquadFilter(); lp.frequency.value = 1800; delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(mus);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (song) start(song, true);
  }
  function volumes() { if (!ac) return; mus.gain.value = save.opt.music * .5; sfx.gain.value = save.opt.sfx * .9; }
  function tone(t, f, dur, type = 'triangle', vol = .2, out = sfx, to = 0, atk = .005) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .03); return g;
  }
  function noise(t, dur, vol, f1, f2, type = 'bandpass', q = 1, out = sfx) {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  const chime = (t, list, gap, type, vol, dur = .3) => list.forEach((m, i) => tone(t + i * gap, hz(m), dur, type, vol));
  const FX = {
    jump: t => tone(t, 260, .18, 'triangle', .22, sfx, 520), land: t => noise(t, .08, .12, 500, 160, 'lowpass'), step: t => noise(t, .04, .05, 900, 400),
    bolt: t => { tone(t, 900, .12, 'square', .07, sfx, 380); tone(t, 1400, .1, 'sine', .1, sfx, 700); }, hit: t => { noise(t, .1, .25, 1400, 300); tone(t, 220, .1, 'square', .1, sfx, 90); },
    block: t => { tone(t, 1300, .12, 'square', .08, sfx, 1100); tone(t, 1950, .16, 'sine', .1); }, pop: t => { tone(t, 330, .14, 'sine', .28, sfx, 900); noise(t, .1, .15, 2400, 800); },
    kill: t => { noise(t, .22, .25, 900, 120); tone(t, 420, .22, 'triangle', .2, sfx, 80); }, hurt: t => { tone(t, 420, .28, 'sawtooth', .16, sfx, 110); noise(t, .12, .2, 800, 200); },
    gem: t => chime(t, [88, 93], .05, 'sine', .1, .16), letter: t => chime(t, [72, 76, 79, 84, 88], .07, 'triangle', .16, .4), heart: t => chime(t, [67, 72, 76], .08, 'sine', .2, .3),
    pen: t => noise(t, .05, .05, rand(2500, 4200), 1800, 'bandpass', 3), good: t => chime(t, [79, 84, 91], .05, 'triangle', .16, .35), bad: t => chime(t, [58, 54], .1, 'square', .06, .2),
    click: t => tone(t, 620, .06, 'triangle', .14, sfx, 880), talk: t => tone(t, rand(330, 420), .045, 'triangle', .07), blottalk: t => tone(t, rand(80, 120), .07, 'sawtooth', .06), page: t => noise(t, .16, .14, 900, 3500),
    check: t => chime(t, [67, 71, 74, 79], .07, 'triangle', .15, .5), spring: t => tone(t, 180, .3, 'triangle', .3, sfx, 760), splash: t => { noise(t, .35, .3, 700, 1800, 'lowpass'); tone(t, 300, .2, 'sine', .15, sfx, 90); },
    brk: t => { noise(t, .3, .4, 1000, 100, 'lowpass'); tone(t, 110, .2, 'square', .12, sfx, 45); }, boom: t => { noise(t, .6, .55, 700, 50, 'lowpass'); tone(t, 120, .5, 'sine', .45, sfx, 32); }, gate: t => { noise(t, .5, .2, 200, 400, 'lowpass'); chime(t, [60, 67], .1, 'square', .05, .2); },
    ZAP: t => { for (let i = 0; i < 4; i++) { noise(t + i * .045, .08, .35, 5000 - i * 900, 1200, 'highpass'); tone(t + i * .045, 1800 - i * 300, .07, 'sawtooth', .1, sfx, 160); } }, HOT: t => { noise(t, .5, .4, 300, 1500, 'lowpass'); tone(t, 150, .4, 'sawtooth', .12, sfx, 320); },
    POP: t => { for (let i = 0; i < 4; i++) tone(t + i * .06, 300 + i * 120, .1, 'sine', .2, sfx, 700 + i * 160); }, ICE: t => { chime(t, [96, 91, 88, 84, 79], .045, 'sine', .14, .4); noise(t, .5, .12, 6000, 2500, 'highpass'); },
    HUG: t => chime(t, [60, 64, 67, 72, 76], .09, 'sine', .18, .7), AXE: t => { for (let i = 0; i < 3; i++) noise(t + i * .11, .1, .25, 500, 1600); }, BEE: t => { for (let i = 0; i < 6; i++) tone(t + i * .07, 210 + (i % 2) * 40, .1, 'sawtooth', .08); },
    FLY: t => { tone(t, 300, .6, 'triangle', .2, sfx, 1200); noise(t, .6, .15, 500, 3000); }, BOO: t => { tone(t, 520, .8, 'sine', .22, sfx, 170); tone(t, 526, .8, 'triangle', .12, sfx, 160); }, 
    COW: t => { const g = tone(t, 190, .75, 'sawtooth', .2, sfx, 130, .08); tone(t, 285, .7, 'square', .05, sfx, 190, .08); }, BIG: t => { tone(t, 70, .8, 'sawtooth', .25, sfx, 280); chime(t + .3, [48, 55, 60], .08, 'square', .08, .4); },
    SUN: t => { chime(t, [60, 64, 67, 72, 76, 79, 84], .05, 'triangle', .16, 1.1); noise(t + .1, 1, .25, 400, 5000, 'lowpass'); }, roar: t => { tone(t, 140, .9, 'sawtooth', .3, sfx, 48); noise(t, .9, .4, 600, 90, 'lowpass'); }, win: t => chime(t, [60, 64, 67, 72, 67, 72, 76, 79, 84], .11, 'triangle', .2, .6),
    ink: t => { tone(t, 180, .16, 'sine', .2, sfx, 60); noise(t, .1, .1, 500, 200); }, die: t => chime(t, [67, 63, 60, 55, 51], .13, 'triangle', .2, .4), warn: t => tone(t, 740, .1, 'square', .07), up: t => chime(t, [72, 76, 79, 84, 88, 91], .06, 'square', .06, .3),
  };
  const last = {};
  function play(name) { if (!ac || ac.state !== 'running' || !FX[name]) return; const t = ac.currentTime; if (t - (last[name] || 0) < .035) return; last[name] = t; FX[name](t); }

  /* Songs: chords are [root, type]; the tune is one note (scale step) per half beat, "." = hold */
  const S = {
    title: { bpm: 92, key: 62, scale: [0, 2, 4, 5, 7, 9, 11], ch: [0, 4, 5, 3, 0, 4, 3, 4], tune: '4 . 2 4 7 . . 6 5 . 4 5 2 . . . 4 . 2 4 7 . 9 . 8 7 6 5 4 . . .', lead: 'triangle', drum: 0 },
    map: { bpm: 104, key: 60, scale: [0, 2, 4, 5, 7, 9, 11], ch: [0, 5, 3, 4], tune: '2 4 7 4 5 4 2 . 0 2 5 2 4 . . . 3 5 7 5 8 7 5 . 4 6 8 6 7 . . .', lead: 'triangle', drum: 1 },
    forest: { bpm: 122, key: 62, scale: [0, 2, 4, 5, 7, 9, 10], ch: [0, 6, 3, 0, 0, 6, 4, 0], tune: '0 2 4 . 7 . 4 2 6 . 5 4 2 . . . 3 5 7 . 5 . 3 5 4 . 2 . 0 . . . 7 . 9 7 4 . 7 . 6 . 8 6 4 . 2 . 4 . 5 4 3 2 1 . 0 . . . . . . .', lead: 'triangle', drum: 2 },
    cave: { bpm: 96, key: 57, scale: [0, 2, 3, 5, 7, 8, 10], ch: [0, 5, 3, 4], tune: '7 . . 4 . . 2 . 5 . . 2 . . 0 . 3 . . 5 . . 7 . 6 . 4 . . . . .', lead: 'sine', drum: 1 },
    marsh: { bpm: 108, key: 55, scale: [0, 2, 3, 5, 7, 9, 10], ch: [0, 3, 0, 6], tune: '0 . 2 3 4 . 2 . 5 . 4 3 2 . . . 4 4 . 3 2 . 0 . 1 . 3 . 0 . . .', lead: 'square', drum: 2 },
    castle: { bpm: 116, key: 57, scale: [0, 2, 3, 5, 7, 8, 11], ch: [0, 3, 4, 0, 5, 3, 4, 4], tune: '0 . 4 . 3 2 1 2 3 . 5 . 4 . . . 4 . 6 . 7 . 6 4 7 . . . 4 . . . 5 . 7 . 9 . 7 5 3 . 5 . 7 . 5 3 4 . 6 . 8 . 6 4 6 . . . . . . .', lead: 'square', drum: 2 },
    snow: { bpm: 112, key: 64, scale: [0, 2, 4, 6, 7, 9, 11], ch: [0, 1, 5, 4], tune: '4 . 6 . 7 . 4 . 8 . 7 6 5 . . . 9 . 8 7 6 . 4 . 6 . 7 . 4 . . .', lead: 'sine', drum: 1 },
    lava: { bpm: 132, key: 52, scale: [0, 1, 4, 5, 7, 8, 10], ch: [0, 1, 0, 6], tune: '0 0 . 4 3 . 1 . 5 . 4 3 1 . . . 7 . 4 . 5 4 3 1 6 . 4 . 3 . 1 .', lead: 'sawtooth', drum: 3 },
    ghost: { bpm: 88, key: 60, scale: [0, 2, 3, 5, 7, 8, 11], ch: [0, 4, 5, 4], tune: '4 . . 7 . . 6 . 4 . . 1 . . . . 5 . . 9 . . 7 . 6 . 4 . 1 . . .', lead: 'sine', drum: 0 },
    boss: { bpm: 150, key: 52, scale: [0, 2, 3, 5, 7, 8, 11], ch: [0, 0, 5, 4, 0, 0, 3, 4], tune: '0 . 0 2 4 . 2 . 0 . 0 2 7 . 6 . 5 . 5 7 9 . 7 . 4 6 8 . 6 . 4 . 7 . 7 9 11 . 9 . 7 . 4 . 2 . 0 . 3 5 7 . 5 7 9 . 8 . 6 . 4 . 1 .', lead: 'sawtooth', drum: 3 },
    final: { bpm: 158, key: 50, scale: [0, 2, 3, 5, 7, 8, 11], ch: [0, 5, 3, 4, 0, 5, 1, 4], tune: '7 . 4 7 9 . 7 . 5 . 7 9 12 . . . 10 . 9 7 5 . 3 . 4 6 8 . 11 . . . 14 . 11 . 9 . 7 . 12 . 9 . 7 . 5 . 8 . 5 . 3 . 1 . 4 . 6 . 8 . 6 .', lead: 'sawtooth', drum: 3 },
  };
  for (const k in S) S[k].notes = S[k].tune.split(' ');
  const deg = (s, d) => s.key + 12 * Math.floor(d / 7) + s.scale[((d % 7) + 7) % 7];
  function tick() {
    if (!ac || !song || ac.state !== 'running') return; const s = S[song], half = 30 / s.bpm;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const i = step, bar = Math.floor(i / 8), c = s.ch[bar % s.ch.length], b = i % 8, t = next;
      if (b === 0) for (const k of [0, 2, 4]) { const g = tone(t, hz(deg(s, c + k) + (s.key > 58 ? 0 : 12)), half * 8.4, 'sine', .055, mus, 0, .12); g.connect(delay); }
      if (b % 2 === 0) tone(t, hz(deg(s, c + (b === 6 ? 4 : 0)) - 12 - (s.key > 58 ? 12 : 0)), half * 1.7, 'triangle', .2, mus);
      tone(t, hz(deg(s, c + [0, 2, 4, 7, 4, 2, 4, 2][b]) + 12), half * .9, 'triangle', .045, mus);
      const n = s.notes[i % s.notes.length];
      // the tune rests on every third pass, so it does not get tiring
      if (n !== '.' && Math.floor(i / s.notes.length) % 3 !== 2) { let L = 1; while (s.notes[(i + L) % s.notes.length] === '.' && L < 4) L++; const v = s.lead === 'triangle' ? .15 : s.lead === 'sine' ? .17 : .045; const g = tone(t, hz(deg(s, +n) + 12), half * L * 1.05, s.lead, v, mus, 0, .012); g.connect(delay); }
      if (s.drum) { if (b % 4 === 0) tone(t, 130, .16, 'sine', .32, mus, 42); if (s.drum > 1 && b % 4 === 2) noise(t, .12, .12, 1800, 900, 'bandpass', .7, mus); if (s.drum > 1 || b % 2) noise(t, .03, .035, 8000, 7000, 'highpass', 1, mus); if (s.drum > 2 && (b === 3 || b === 7)) tone(t, 120, .1, 'sine', .22, mus, 50); }
      step++; next += half;
    }
  }
  function start(name, force) { if (song === name && !force) return; song = name; step = 0; if (!ac) return; next = ac.currentTime + .12; if (!timer) timer = setInterval(tick, 60); }
  return { wake, play, music: start, volumes, get ready() { return !!ac; } };
})();
