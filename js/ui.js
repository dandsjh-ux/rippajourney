/* Menus, talking, the map and the main loop. */
const UI = (() => {
  const ui = document.getElementById('ui'); let onKey = null, sel = 'ZAP', back = null;
  const h = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  const show = (el, key) => { ui.replaceChildren(el); onKey = key || null; const b = el.querySelector('[data-first]'); if (b && !input.touch) b.focus({ preventScroll: true }); return el; };
  const clear = () => { ui.replaceChildren(); onKey = null; };
  const on = (el, map) => { for (const k in map) { const b = el.querySelector('#' + k); if (b) b.onclick = e => { Sound.wake(); Sound.play('click'); map[k](e); }; } return el; };
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const resume = () => { clear(); keysOff(); Game.state = 'play'; }; const keysOff = () => { for (const k in keys) keys[k] = false; input.jumpP = input.fireP = false; };

  function title() {
    Game.state = 'title'; Sound.music('title'); const has = Object.keys(save.done).length || known().length;
    on(show(h(`<h1 class="logo loud"><span class="a">Rippa’s</span><span class="b">Journey</span></h1><p class="tag">Write the word. Cast the spell.</p><div class="row"><button id="go" class="go" data-first>${has ? 'Continue' : 'Start the journey'}</button><button id="opt" class="alt">Settings</button></div>`, 'title')), { go: () => has ? map() : play(0), opt: () => settings(title) });
  }
  function play(i) { clear(); keysOff(); Render.reset(); Game.start(i); }

  /* ---------- the map ---------- */
  const WIDE = [[9, 60], [21, 36], [33, 60], [45, 33], [57, 56], [69, 34], [80, 56], [91, 31]], TALL = [[24, 72], [70, 68], [32, 57], [70, 49], [27, 42], [68, 35], [28, 27], [66, 17]];
  function paintMap(cv, pts) {
    const r = ui.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = r.width, H = r.height, c = cv.getContext('2d'); cv.width = W * d; cv.height = H * d; c.scale(d, d); const u = Math.min(W / 900, H / 420, 1.25) * (W < H ? 1.35 : 1), at = i => [pts[i][0] / 100 * W, pts[i][1] / 100 * H];
    c.fillStyle = '#4f9fb8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; line(c, new Path2D(`M${x} ${y} q8 -6 16 0 q8 6 16 0`), '#7cc3d2', 3); }
    const cols = ['#86c553', '#6f97a8', '#a3a84a', '#c08f8a', '#e9f3fa', '#8d5650', '#8a7bb0', '#5c4788'], sh = ['#589640', '#4a6f84', '#727a36', '#93646b', '#b3cde4', '#623640', '#5f5288', '#3b2c60'];
    const R = Math.max(W < H ? W * .22 : W * .085, 74 * u), blob = (x, y, r, s) => { const p = new Path2D(); for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU, q = r * (1 + (hash(k % 16, s) - .5) * .3); p[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q * .9); } return p; };
    for (let i = 0; i < 8; i++) { const [x, y] = at(i); line(c, blob(x, y + 12, R + 6, i), OUT, 14); } for (let i = 0; i < 8; i++) { const [x, y] = at(i); c.fillStyle = '#f3dca6'; c.fill(blob(x, y + 12, R + 9, i)); } for (let i = 0; i < 7; i++) { const [a, b] = at(i), [e, f] = at(i + 1); line(c, new Path2D(`M${a} ${b + 8} L${e} ${f + 8}`), '#f3dca6', R * .8); } for (let i = 0; i < 8; i++) { const [x, y] = at(i); cel(c, blob(x, y + 6, R - 5, i), cols[i], sh[i], { lw: 0, sx: 0, sy: -8 }); }
    const path = new Path2D(); for (let i = 0; i < 8; i++) { const [x, y] = at(i); if (!i) path.moveTo(x, y); else { const [a, b] = at(i - 1); path.bezierCurveTo((a + x) / 2, b, (a + x) / 2, y, x, y); } } c.setLineDash([3, 15]); line(c, path, OUT, 11); line(c, path, '#fff', 6); c.setLineDash([]);
    const D = [['tree', 'bush', 'tree', 'flower'], ['crystal', 'stone', 'gshroom', 'crystal'], ['bigshroom', 'reed', 'shroom', 'reed'], ['banner', 'thorn', 'statue', 'barrel'], ['pine', 'snowrock', 'pine', 'lamp'], ['basalt', 'cart', 'basalt', 'bones'], ['grave', 'books', 'candle', 'grave'], ['inkpot', 'books', 'inkpot', 'candle']];
    for (let i = 0; i < 8; i++) { const [x, y] = at(i); [[-.72, -.2], [.62, -.36], [.74, .28], [-.6, .5]].forEach(([a, b], k) => { c.save(); c.translate(x + a * R, y + b * R + 10); const big = ['tree', 'bigshroom', 'pine', 'statue', 'banner'].includes(D[i][k]); c.scale(u * (big ? .52 : .72), u * (big ? .52 : .72)); if (D[i][k] === 'banner') c.translate(0, 60); DECO[D[i][k]](c, .5); c.restore(); }); }
    const k = Math.min(7, save.unlocked - 1), [x, y] = at(k); c.save(); c.translate(x + 38 * u, y - 24 * u); c.scale(.7 * u, .7 * u); Rippa.draw(c, { x: 0, y: 0, at: 0, pose: 'idle', dir: -1 }); c.restore();
  }
  let mapSel = null;
  function map() {
    Game.state = 'title'; Game.map = null; Sound.music('map'); if (mapSel === null || mapSel >= save.unlocked) mapSel = Math.min(7, save.unlocked - 1); const r = ui.getBoundingClientRect(), pts = r.width < r.height ? TALL : WIDE;
    const el = h(`<canvas></canvas><div class="maptop"><span class="gems">${save.gems}</span><button id="bk" class="alt">Spell book</button><button id="st" class="alt">Settings</button></div>` + LEVELS.map((L, i) => { const lk = i >= save.unlocked; return `<button class="node ${L.boss ? 'boss' : ''} ${lk ? 'lock' : save.done[i] ? 'done' : ''}" data-i="${i}" data-l="${(save.letters[i] || []).map((v, k) => v ? L.word[k] : '').join('')}" style="left:${pts[i][0]}%;top:${pts[i][1]}%" aria-label="Level ${i + 1}, ${L.name}${lk ? ', closed' : ''}">${i + 1}</button>`; }).join('') + `<div class="mapbar"><div><h3></h3><p></p></div><div class="row"><button id="pl" class="go" data-first>Play</button></div></div>`, 'map');
    const pickL = i => { mapSel = i; el.querySelectorAll('.node').forEach(n => n.classList.toggle('on', +n.dataset.i === i)); const L = LEVELS[i], lk = i >= save.unlocked, d = save.done[i], n = (save.letters[i] || []).filter(Boolean).length; el.querySelector('h3').textContent = 'Level ' + (i + 1) + ': ' + (lk ? '???' : L.name); el.querySelector('.mapbar p').textContent = lk ? 'Finish level ' + i + ' first.' : L.about + (d ? ' Gold letters: ' + n + ' of 3. Best time: ' + mmss(d.time) + '.' : ''); el.querySelector('#pl').disabled = lk; };
    on(show(el, e => { if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') pickL(clamp(mapSel + (e.code === 'ArrowRight' ? 1 : -1), 0, 7)); else if (e.code === 'Escape') title(); }), { bk: () => book(map), st: () => settings(map), pl: () => play(mapSel) }); el.querySelectorAll('.node').forEach(n => n.onclick = () => { Sound.play('click'); pickL(+n.dataset.i); }); paintMap(el.querySelector('canvas'), pts); pickL(mapSel); el.dataset.map = 1;
  }

  /* ---------- the spell book ---------- */
  function book(from) {
    const inLevel = !from; if (inLevel) { if (Game.state !== 'play' || Game.cut) return; Game.state = 'paused'; Ink.reset(); } back = from || resume; Sound.play('page'); if (!save.spells[sel]) sel = known()[0] || 'ZAP';
    const draw = () => {
      const S = SPELLS[sel], lv = save.spells[sel] || 0, price = lv && lv < 3 ? S.price[lv - 1] : 0, where = LEVELS.findIndex(L => L.learn.includes(sel)) + 1;
      const el = h(`<div class="card book"><div><div class="head"><h2>Spell book</h2><span class="gems">${save.gems}</span></div><div class="grid">${WORDS.map(w => { const l = save.spells[w] || 0; return `<button class="sp ${l ? '' : 'no'} ${w === sel ? 'on' : ''}" data-w="${w}" style="--c:${SPELLS[w].col};--d:${SPELLS[w].dark}" aria-label="${l ? w + ', level ' + l : 'Unknown spell'}">${l ? cs(w) : '???'}<i>${[1, 2, 3].map(n => `<b class="${l >= n ? 'f' : ''}"></b>`).join('')}</i></button>`; }).join('')}</div></div>
      <div class="right" style="--c:${S.col}">${lv ? `<div class="row"><span class="word">${cs(sel)}</span><span class="kind">${S.kind}<br>Ink: ${S.cost}</span></div><p>${S.what}</p><p class="ex">${S.ex}</p><div class="lv"><b class="${lv > 1 ? '' : 'off'}">Level 2</b><span class="${lv > 1 ? '' : 'off'}">${S.up[0]}</span><b class="${lv > 2 ? '' : 'off'}">Level 3</b><span class="${lv > 2 ? '' : 'off'}">${S.up[1]}</span></div>` : `<span class="word" style="--c:#cfc3ae">???</span><p>You do not know this word yet. Its book is in level ${where}: ${where <= save.unlocked ? LEVELS[where - 1].name : '???'}.</p>`}
      <div class="row end" style="margin-top:auto">${lv ? lv < 3 ? `<button id="up" class="go" ${save.gems < price ? 'disabled' : ''}>Level ${lv + 1}: ${price} gems</button>` : '<b class="kind">Highest level!</b>' : ''}${lv && inLevel ? '<button id="pr" class="alt">Practice</button>' : ''}<button id="cl" data-first>Close</button></div></div></div>`, 'veil');
      const prev = ui.querySelector('.book'); on(show(el, e => { if (e.code === 'Escape' || e.code === 'KeyB') back(); }), { cl: () => back(), up: () => { save.gems -= price; save.spells[sel] = lv + 1; writeSave(); Sound.play('up'); draw(); }, pr: () => { clear(); Learn.start(sel, true); } }); if (prev) el.firstChild.style.animation = 'none'; el.querySelectorAll('.sp').forEach(b => b.onclick = () => { sel = b.dataset.w; Sound.play('click'); draw(); });
    }; draw();
  }
  function spellCard(w, cb) { const S = SPELLS[w], p = Learn.practice; if (p) { cb(); return; } Sound.play('page'); const go = () => { clear(); cb(); }; on(show(h(`<div class="card stack" style="--c:${S.col}"><h3>You found a new spell!</h3><div class="row"><span class="word">${cs(w)}</span><span class="kind">${S.kind}<br>Ink: ${S.cost}</span></div><p>${S.what}</p><p class="ex">${S.ex}</p><div class="row end"><button id="cs" class="alt">${save.opt.small ? 'Use capital letters' : 'Use small letters'}</button><button id="ok" class="go" data-first>Write it!</button></div></div>`, 'veil'), e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); go(); } }), { ok: go, cs: () => { save.opt.small = !save.opt.small; writeSave(); spellCard(w, cb); } }); }

  /* ---------- talking, like in an old role-playing game ---------- */
  const NAMES = { rippa: 'Rippa', quill: 'Quill', thorn: 'Sir Thornwick', blot: 'King Blot' };
  function talk(lines, cb) {
    Game.state = 'dialog'; Ink.reset(); keysOff(); let i = 0, n = 0, timer; const done = () => { clearInterval(timer); clear(); keysOff(); Game.state = 'play'; cb && cb(); };
    const step = () => { if (n < lines[i][2].length) { n = lines[i][2].length; put(); return; } i++; if (i >= lines.length) { done(); return; } line_(); }; let p;
    const put = () => { p.textContent = lines[i][2].slice(0, n); el.querySelector('.next').hidden = n < lines[i][2].length; };
    const line_ = () => { const [who, mood, s] = lines[i], b = el.querySelector('.box'); n = 0; b.className = 'box ' + (who === 'rippa' ? '' : 'them ' + who); const cv = document.createElement('canvas'); cv.width = cv.height = 300; cv.getContext('2d').drawImage(portrait(who, mood), 0, 0); b.replaceChildren(cv, h('<p aria-live="polite"></p>', ''), Object.assign(document.createElement('span'), { className: 'who', textContent: NAMES[who] }), Object.assign(document.createElement('span'), { className: 'next' })); p = b.querySelector('p'); clearInterval(timer); timer = setInterval(() => { if (n >= s.length) { clearInterval(timer); put(); return; } n = Math.min(s.length, n + 1); if (n % 3 === 1) Sound.play(who === 'blot' || who === 'thorn' ? 'blottalk' : 'talk'); put(); }, 24); put(); };
    const el = h('<div class="box"></div><button class="skip alt" id="sk">Skip</button>', 'talk'); show(el, e => { if (['Space', 'Enter', 'KeyJ', 'KeyX'].includes(e.code)) { e.preventDefault(); step(); } else if (e.code === 'Escape') done(); }); el.onclick = e => { Sound.wake(); if (e.target.id === 'sk') done(); else step(); }; line_();
  }

  /* ---------- pause, settings, results ---------- */
  function pause() { if (Game.state !== 'play' || Game.cut) return; Game.state = 'paused'; Ink.reset(); Sound.play('click'); pausePage(); }
  function pausePage() { on(show(h(`<div class="card stack"><h2>Paused</h2><p>${pick(TIPS)}</p><button id="re" class="go" data-first>Keep playing</button><button id="bk" class="alt">Spell book</button><button id="st" class="alt">Settings</button><button id="mp" class="alt">Leave level</button></div>`, 'veil'), e => { if (e.code === 'Escape' || e.code === 'KeyP') resume(); }), { re: resume, bk: () => book(pausePage), st: () => settings(pausePage), mp: () => { writeSave(); map(); } }); }
  function settings(from) {
    const o = save.opt, tg = (id, v) => `<button class="sw ${v ? 'go' : 'alt'}" id="${id}" aria-pressed="${!!v}">${v ? 'On' : 'Off'}</button>`, full = document.fullscreenEnabled;
    const el = h(`<div class="card opts"><h2>Settings</h2><div class="set"><label for="mu">Music</label><input type="range" id="mu" min="0" max="1" step=".05" value="${o.music}"><label for="sf">Sounds</label><input type="range" id="sf" min="0" max="1" step=".05" value="${o.sfx}"><span>Easy spells<small>Tap a word to cast it. No writing.</small></span>${tg('ea', o.easy)}<span>Small letters<small>Show words as zap, not ZAP. You can write both.</small></span>${tg('sm', o.small)}<span>Left hand<small>Put the walking pad on the right.</small></span>${tg('lf', o.lefty)}<span>Screen shake</span>${tg('sh', o.shake)}${full ? '<span>Full screen</span>' + tg('fs', document.fullscreenElement) : ''}</div><div class="row end"><button id="rs" class="alt">Delete my game</button><button id="ok" data-first>Done</button></div></div>`, 'veil');
    const flip = k => () => { o[k] = !o[k]; writeSave(); settings(from); }; on(show(el, e => { if (e.code === 'Escape') from(); }), { ea: flip('easy'), sm: flip('small'), lf: flip('lefty'), sh: flip('shake'), ok: () => { writeSave(); from(); }, fs: async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (e) { } settings(from); }, rs: () => on(show(h(`<div class="card stack"><h2>Delete your game?</h2><p>You will lose your spells, gems and levels. You cannot get them back.</p><div class="row end"><button id="no" data-first>No, keep it</button><button id="ye" class="alt">Yes, delete it</button></div></div>`, 'veil')), { no: () => settings(from), ye: () => { for (const k in Recog.own) delete Recog.own[k]; save = Object.assign(freshSave(), { opt: o }); writeSave(); mapSel = null; title(); } }) });
    el.querySelector('#mu').oninput = e => { o.music = +e.target.value; Sound.wake(); Sound.volumes(); }; el.querySelector('#sf').oninput = e => { o.sfx = +e.target.value; Sound.volumes(); Sound.play('click'); };
  }
  function results() {
    const G = Game, i = G.level, L = LEVELS[i]; G.state = 'done'; const gift = { heart: 'You have one more heart!', ink: 'Your staff can hold more ink!' }[G.gift];
    on(show(h(`<div class="card"><h2>Level ${i + 1} complete!</h2><div class="tiles">${[0, 1, 2].map(k => `<b class="${G.letters[k] ? '' : 'no'}">${G.letters[k] ? L.word[k] : '?'}</b>`).join('')}</div><div class="stats"><span>Time</span><b>${mmss(G.count.time)}</b><span>Gems you found</span><b>${G.count.gems}</b><span>Enemies you beat</span><b>${G.count.kills}</b><span>Spells you wrote</span><b>${G.count.casts}</b><span>Times you got hurt</span><b>${G.count.hits}</b></div>${gift ? `<p class="gift">${gift}</p>` : ''}<div class="row end"><button id="mp" class="alt">Map</button><button id="bk" class="alt">Spell book</button><button id="nx" class="go" data-first>Next level</button></div></div>`, 'veil')), { mp: map, bk: () => book(results), nx: () => play(Math.min(7, i + 1)) });
  }
  function ending() {
    Game.state = 'done'; Sound.music('title'); const n = Object.values(save.letters).flat().filter(Boolean).length, el = h(`<div class="card finale"><canvas></canvas><div class="stack"><h2>The End</h2><p>The words flew back into every book. Quill opened the library again, and Sir Thornwick read his first new poem.</p><p>King Blot got his own story, too. It starts like this: “Once upon a time, there was a lonely king...”</p><p><b>You found ${n} of 24 gold letters${n === 24 ? '. Amazing! You found them all!' : '. Can you find them all?'}</b></p><div class="row"><button id="mp" class="go" data-first>Back to the map</button></div></div></div>`, 'veil'); const cv = el.querySelector('canvas'), im = IMG.p_happy; cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); on(show(el), { mp: map });
  }
  return {
    title, map, book: () => book(), pause, talk, spellCard, results, ending, play, blocking: () => ui.childElementCount > 0,
    key(e) { if (onKey) { onKey(e); return; } if (Game.state === 'play') { if (e.code === 'Escape' || e.code === 'KeyP') pause(); else if (e.code === 'KeyB') book(); } },
    tap(x, y) { if (save.opt.easy && Game.state === 'play' && !Ink.active && !Game.cut) for (const [w, a, b, c, d] of Render.hitWords) if (x > a - 3 && x < a + c + 3 && y > b - 6 && y < b + d + 10) { Game.castWord(w); return true; } return false; },
    refresh() { if (ui.querySelector('[data-map]')) map(); },
  };
})();

/* ---------- start ---------- */
let rsT; function onResize() { if (Game.map && Game.map.chunks) { Game.map.chunks.clear(); if (Game.state !== 'title') Game.camera(1, true); } clearTimeout(rsT); rsT = setTimeout(() => UI.refresh(), 150); }
// if the game runs slowly on this device, draw with fewer pixels
let slowN = 0, slowT = 0; function pace(ms) { if (Game.state !== 'play' || Ink.active || ms > 200) return; slowN++; slowT += ms; if (slowN < 100) return; const mean = slowT / slowN; slowN = slowT = 0; if (mean > 23 && view.s > 1.2) { view.max = Math.max(1.2, view.s * .78); resize(); } }
let lastT = 0; function loop(now) { requestAnimationFrame(loop); pace(now - lastT); const dt = Math.min(.05, (now - lastT) / 1000 || 0); lastT = now; if (Game.map && Game.state !== 'title') Game.update(dt); Render.frame(['play', 'learn', 'done'].includes(Game.state) || Game.state === 'title' ? dt : 0); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pause(); writeSave(); } });
addEventListener('resize', resize); if (window.ResizeObserver) { const stageObserver = new ResizeObserver(resize); stageObserver.observe(document.getElementById('stage')); }
(async () => {
  loadSave(); resize(); const L = document.getElementById('loading');
  try { await Promise.all([loadImages(), document.fonts ? Promise.race([Promise.all(['900 20px Grandstander', '700 20px Grandstander', '17px Andika'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]) : 0]); } catch (e) { L.lastElementChild.textContent = 'The pictures did not load. Please open the page again.'; return; }
  L.hidden = true; UI.title(); requestAnimationFrame(loop);
})();
