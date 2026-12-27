/* Small helpers, save data and input. All files are plain scripts that share one scope. */
const T = 48;                       // size of one tile in world pixels
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const outBack = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
const sign = v => v < 0 ? -1 : 1;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const cs = w => save.opt.small ? w.toLowerCase().replace('fl', 'f\u200cl') : w; // show words in small letters, if the player likes that (and never join f and l)
const pick = a => a[Math.floor(Math.random() * a.length)];
const hash = (x, y = 0, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;
const approach = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);

/* ---------- save data ---------- */
const SAVE_KEY = 'rippas-journey-1';
const freshSave = () => ({ gems: 0, unlocked: 1, spells: {}, hearts: 5, ink: 100, done: {}, letters: {}, seen: {}, hand: {}, opt: { music: .6, sfx: .8, easy: false, small: false, lefty: false, shake: true } });
let save = freshSave();
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.spells) { const f = freshSave(); save = Object.assign(f, s, { opt: Object.assign(f.opt, s.opt) }); } } catch (e) { }
  Object.assign(Recog.own, save.hand || {});
}
function writeSave() { save.hand = Recog.own; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }

/* ---------- screen ---------- */
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const view = { w: 960, h: 540, s: 1, portrait: false, gh: 540, zoom: 1, max: 2.4, safe: { l: 0, r: 0, t: 0, b: 0 } };
function resize() {
  const r = canvas.parentElement.getBoundingClientRect(), W = Math.max(200, r.width), H = Math.max(200, r.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  view.portrait = H > W * 1.05;
  if (view.portrait) { view.w = 540; view.h = 540 * H / W; view.gh = Math.max(view.h * .58, view.h - 470); view.zoom = .84; }
  else { view.h = 540; view.w = 540 * W / H; view.gh = 540; view.zoom = 1.12; if (view.w < 860) { view.w = 860; view.h = 860 * H / W; view.gh = view.h; } }
  let scale = W * dpr / view.w; const max = view.max; if (scale > max) scale = max;
  view.s = scale; view.css = W / view.w;
  canvas.width = Math.round(view.w * scale); canvas.height = Math.round(view.h * scale);
  const cs = getComputedStyle(document.documentElement);
  for (const k of ['l', 'r', 't', 'b']) view.safe[k] = (parseFloat(cs.getPropertyValue('--safe-' + k)) || 0) / view.css;
  // the size of what the camera can see, in world pixels
  view.vw = view.w / view.zoom; view.vh = view.gh / view.zoom;
  if (typeof onResize === 'function') onResize();
}

/* ---------- input: keys, on-screen pad and the pen ---------- */
const input = { left: false, right: false, up: false, down: false, jump: false, jumpP: false, fire: false, fireP: false, stick: 0, stickY: 0, touch: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) };
const keys = {};
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyK: 'jump', ArrowDown: 'down', KeyS: 'down', KeyJ: 'fire', KeyX: 'fire', KeyF: 'fire' };
addEventListener('keydown', e => {
  if (e.target && /INPUT|SELECT/.test(e.target.tagName)) return;
  const k = KEYMAP[e.code]; Sound.wake();
  if (k && !UI.blocking()) { if (!keys[k]) { if (k === 'jump') input.jumpP = true; if (k === 'fire') input.fireP = true; } keys[k] = true; e.preventDefault(); }
  if (!e.repeat) UI.key(e);
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const pad = { stick: { id: null, x: 0, y: 0, dx: 0, dy: 0 }, jump: null, fire: null };
function padLayout() { // where the on-screen buttons live (view units)
  const s = view.safe, f = save.opt.lefty;
  let L;
  if (view.portrait) {
    const y = view.h - 92 - s.b; L = { stick: { x: 100, y, r: 62 }, jump: { x: view.w - 74, y: y + 14, r: 50 }, fire: { x: view.w - 178, y: y + 30, r: 42 } };
  } else L = { stick: { x: 112 + s.l, y: view.h - 96 - s.b, r: 62 }, jump: { x: view.w - 78 - s.r, y: view.h - 88 - s.b, r: 50 }, fire: { x: view.w - 184 - s.r, y: view.h - 62 - s.b, r: 42 } };
  if (f) for (const k in L) L[k].x = view.w - L[k].x;
  L.pause = { x: view.w - 34 - s.r, y: 34 + s.t, r: 24 }; L.book = { x: view.w - 92 - s.r, y: 34 + s.t, r: 24 };
  return L;
}
const pens = new Map();
function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * view.w, (e.clientY - r.top) / r.height * view.h]; }
canvas.addEventListener('pointerdown', e => {
  e.preventDefault(); Sound.wake();
  if (e.pointerType !== 'mouse') input.touch = true;
  const [x, y] = toView(e); try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
  if (UI.tap(x, y)) return;
  const L = padLayout(), near = (b, k = 1.15) => Math.hypot(x - b.x, y - b.y) < b.r * k;
  if (Game.playing() || Game.state === 'learn') {
    if (near(L.pause, 1.2)) { UI.pause(); return; }
    if (near(L.book, 1.2) && Game.playing()) { UI.book(); return; }
  }
  if (Game.playing() && input.touch) {
    const b = Ink.active && Ink.box(), pen = b && x > b[0] - 130 && x < b[2] + 130 && y > b[1] - 130 && y < b[3] + 130; // still writing: do not press buttons
    if (!pen && near(L.jump)) { pens.set(e.pointerId, 'jump'); input.jumpT = true; input.jumpP = true; buzz(8); return; }
    if (!pen && near(L.fire)) { pens.set(e.pointerId, 'fire'); input.fireT = true; input.fireP = true; return; }
    if (near(L.stick, 1.5) && pad.stick.id === null) { pens.set(e.pointerId, 'stick'); pad.stick.id = e.pointerId; moveStick(x, y, L); return; }
  }
  pens.set(e.pointerId, 'ink'); Ink.down(e.pointerId, x, y);
});
function moveStick(x, y, L) {
  const dx = x - L.stick.x, dy = y - L.stick.y, d = Math.hypot(dx, dy), m = Math.min(1, L.stick.r / (d || 1));
  pad.stick.dx = dx * m; pad.stick.dy = dy * m;
  input.stick = Math.abs(dx) < 12 ? 0 : clamp(dx / 38, -1, 1); input.stickY = dy > 34 && Math.abs(dy) > Math.abs(dx) ? 1 : 0;
}
canvas.addEventListener('pointermove', e => {
  const k = pens.get(e.pointerId); if (!k) return; e.preventDefault();
  if (k === 'stick') { const [x, y] = toView(e); moveStick(x, y, padLayout()); }
  else if (k === 'ink') for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) { const [x, y] = toView(q); Ink.move(e.pointerId, x, y); }
});
function endPointer(e) {
  const k = pens.get(e.pointerId); if (!k) return; pens.delete(e.pointerId);
  if (k === 'stick') { pad.stick.id = null; pad.stick.dx = pad.stick.dy = 0; input.stick = 0; input.stickY = 0; }
  else if (k === 'jump') input.jumpT = false; else if (k === 'fire') input.fireT = false; else Ink.up(e.pointerId);
}
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.target === canvas) e.preventDefault(); }, { passive: false });
function readInput() {
  input.left = keys.left || input.stick < -.25; input.right = keys.right || input.stick > .25;
  input.move = keys.left ? -1 : keys.right ? 1 : Math.abs(input.stick) > .25 ? clamp(input.stick * 1.25, -1, 1) : 0;
  input.jump = !!(keys.jump || input.jumpT); input.fire = !!(keys.fire || input.fireT); input.down = !!(keys.down || input.stickY);
}
function buzz(ms) { try { if (navigator.vibrate && input.touch) navigator.vibrate(ms); } catch (e) { } }
