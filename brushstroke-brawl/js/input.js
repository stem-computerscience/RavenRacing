/* Brushstroke Brawl: keyboard, gamepad and touch input */
'use strict';

const held = new Set(), edge = new Set();

/* Each player's controls. Gamepads add pseudo codes like Pad0Left. */
const MAPS = [
  { left: ['KeyA', 'Pad0Left'], right: ['KeyD', 'Pad0Right'], up: ['KeyW', 'Pad0Up'], down: ['KeyS', 'Pad0Down'],
    punch: ['KeyF', 'Pad0A'], kick: ['KeyG', 'Pad0B'], special: ['KeyH', 'Pad0X'], super: ['KeyT', 'Pad0Y'], ok: ['KeyF', 'Space', 'Pad0A', 'Pad0Start'] },
  { left: ['ArrowLeft', 'Pad1Left'], right: ['ArrowRight', 'Pad1Right'], up: ['ArrowUp', 'Pad1Up'], down: ['ArrowDown', 'Pad1Down'],
    punch: ['Comma', 'Numpad1', 'Pad1A'], kick: ['Period', 'Numpad2', 'Pad1B'], special: ['Slash', 'Numpad3', 'Pad1X'], super: ['Quote', 'Numpad4', 'Pad1Y'], ok: ['Comma', 'Numpad1', 'Pad1A', 'Pad1Start'] }
];
const GAMEKEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Slash', 'Quote', 'Comma', 'Period', 'Enter', 'Backspace']);

let typed = [];  // letters typed this tick (for initials)
addEventListener('keydown', e => {
  audio();
  if (GAMEKEYS.has(e.code)) e.preventDefault();
  if (!e.repeat) { edge.add(e.code); if (/^Key[A-Z]$/.test(e.code)) typed.push(e.code.slice(3)); }
  held.add(e.code);
});
addEventListener('keyup', e => held.delete(e.code));
addEventListener('blur', () => held.clear());

const isH = (m, k) => m[k].some(c => held.has(c));
const isE = (m, k) => m[k].some(c => edge.has(c));
const anyE = (...codes) => codes.some(c => edge.has(c));

/* Menus: any player's controls can drive them */
function nav() {
  const e = k => MAPS.some(m => isE(m, k));
  return {
    up: e('up'), down: e('down'), left: e('left'), right: e('right'),
    ok: anyE('Enter', 'Space') || e('ok'),
    back: anyE('Escape', 'Backspace', 'Pad0B', 'Pad1B', 'Pad0Back', 'Pad1Back')
  };
}

/* ---- gamepads: A punch, B kick, X special, Y super, Start pause ---- */
const PAD_BTN = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 8: 'Back', 9: 'Start', 12: 'Up', 13: 'Down', 14: 'Left', 15: 'Right' };
const padPrev = {};
function pollPads() {
  if (!navigator.getGamepads) return;
  let slot = 0;
  for (const p of navigator.getGamepads()) {
    if (!p || slot > 1) continue;
    const now = new Set();
    for (const [i, name] of Object.entries(PAD_BTN)) if (p.buttons[i] && p.buttons[i].pressed) now.add(name);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (ax < -0.5) now.add('Left'); if (ax > 0.5) now.add('Right'); if (ay < -0.5) now.add('Up'); if (ay > 0.5) now.add('Down');
    const prev = padPrev[slot] || new Set();
    for (const n of now) { const code = 'Pad' + slot + n; if (!prev.has(n)) { edge.add(code); audio(); } held.add(code); }
    for (const n of prev) if (!now.has(n)) held.delete('Pad' + slot + n);
    padPrev[slot] = now; slot++;
  }
}

/* ---- touch buttons (HTML overlay) press player 1's keys ---- */
function setupTouch() {
  const box = document.getElementById('touch');
  for (const b of box.querySelectorAll('[data-k]')) {
    const code = b.dataset.k;
    const down = e => { e.preventDefault(); audio(); b.classList.add('on'); if (!held.has(code)) edge.add(code); held.add(code); try { b.setPointerCapture(e.pointerId); } catch (x) {} };
    const up = e => { e.preventDefault(); b.classList.remove('on'); held.delete(code); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
}
function touchWanted() {
  const t = Store.settings.touch;
  if (t === 'on') return true;
  if (t === 'off') return false;
  return matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
}
