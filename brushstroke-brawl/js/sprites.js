/* Brushstroke Brawl: sprite sheets.
   Each artist has a PNG sprite sheet in sprites/<id>.png. Rows are animations, columns are frames.
   The sheets are made by tools/sprite-maker.html from the code drawings, and can be edited in any
   pixel or paint program as long as the grid stays the same. If a sheet is missing, the game draws
   the artist in code instead. */
'use strict';

const SPR = { cw: 240, ch: 236, scale: 2 };  // one cell, in game pixels; sheet pixels = cell * scale
const ANIMS = [
  // name,     frames, feet x, feet y (inside the cell)
  ['idle',     4, 110, 226],
  ['walk',     6, 110, 226],
  ['jump',     2, 110, 200],
  ['crouch',   1, 110, 226],
  ['punch',    3, 100, 226],
  ['kick',     3, 100, 226],
  ['special',  3, 100, 226],
  ['block',    1, 110, 226],
  ['hit',      2, 120, 226],
  ['ko',       3, 200, 226],
  ['win',      4, 110, 226],
  ['super',    2, 110, 226]
];
const ANIM = {}; ANIMS.forEach(([name, frames, ax, ay], row) => { ANIM[name] = { row, frames, ax, ay }; });

/* What each frame shows: pose plus timing or progress for the code drawing */
function frameParams(name, i) {
  switch (name) {
    case 'idle': case 'win': return { pose: name, t: i * 13.09, o: {} };
    case 'walk': return { pose: 'walk', t: i * 3.74, o: {} };
    case 'jump': return { pose: 'jump', t: 0, o: { p: i ? 0.55 : 1 } };
    case 'punch': return { pose: 'punch', t: 0, o: { p: [0.35, 1, 0.6][i] } };
    case 'kick': return { pose: 'kick', t: 0, o: { p: [0.35, 1, 0.6][i] } };
    case 'special': return { pose: 'special', t: 0, o: { p: [0.3, 1, 0.75][i] } };
    case 'hit': return { pose: 'hit', t: 0, o: { p: [1, 0.5][i] } };
    case 'ko': return { pose: 'ko', t: 0, o: { k: [0.35, 0.7, 1][i] } };
    case 'super': return { pose: 'super', t: i * 10, o: {} };
    default: return { pose: name, t: 0, o: {} };
  }
}
function renderSheet(d) {
  const S = SPR.scale, cols = Math.max(...ANIMS.map(a => a[1]));
  const sheet = mk(cols * SPR.cw * S, ANIMS.length * SPR.ch * S), c = sheet.getContext('2d');
  ANIMS.forEach(([name, frames, ax, ay], row) => {
    for (let i = 0; i < frames; i++) {
      const { pose, t, o } = frameParams(name, i);
      c.save(); c.scale(S, S); c.beginPath(); c.rect(i * SPR.cw, row * SPR.ch, SPR.cw, SPR.ch); c.clip();
      drawFighterVector(c, d, i * SPR.cw + ax, row * SPR.ch + ay, 1, pose, t, 1, o);
      c.restore();
    }
  });
  return sheet;
}

/* Loading */
const SHEETS = {};
function loadSprites(base = 'sprites/') {
  for (const d of ROSTER) {
    const img = new Image();
    img.onload = () => { SHEETS[d.id] = img; };
    img.src = base + d.id + '.png';
  }
}
function shadowSheet(id) {
  const key = id + ':shadow';
  if (!SHEETS[key] && SHEETS[id]) {
    const src = SHEETS[id], g = mk(src.width, src.height), c = g.getContext('2d');
    if ('filter' in c) c.filter = 'grayscale(1) brightness(0.55) contrast(1.3)';
    c.drawImage(src, 0, 0); SHEETS[key] = g;
  }
  return SHEETS[key];
}

/* Draw an artist: from the sprite sheet when it is loaded, otherwise in code */
function drawFighter(c, d, x, y, face, pose, t, s = 1, o = {}) {
  const sheet = d.shadow ? shadowSheet(d.id) : SHEETS[d.id], a = ANIM[pose];
  if (!sheet || !a) return drawFighterVector(c, d, x, y, face, pose, t, s, o);
  let f = o.f;
  if (f == null) {
    if (pose === 'idle' || pose === 'win') f = Math.floor(t / 12) % 4;
    else if (pose === 'walk') f = Math.floor(t / 5) % 6;
    else if (pose === 'super') f = Math.floor(t / 8) % 2;
    else if (pose === 'ko') { const k = o.k ?? 1; f = k < 0.45 ? 0 : k < 0.85 ? 1 : 2; }
    else if (a.frames === 3) f = 1;
    else f = 0;
  }
  f = Math.max(0, Math.min(a.frames - 1, f));
  const S = SPR.scale;
  c.save(); c.translate(x, y); c.scale(face * s, s);
  c.drawImage(sheet, f * SPR.cw * S, a.row * SPR.ch * S, SPR.cw * S, SPR.ch * S, -a.ax, -a.ay, SPR.cw, SPR.ch);
  if (d.shadow) { c.fillStyle = '#e03a3a'; c.beginPath(); c.arc(15, -138, 1.8, 0, 7); c.arc(26.5, -138.5, 1.6, 0, 7); c.fill(); }
  c.restore();
}
