/* Brushstroke Brawl: game logic, screens and main loop */
'use strict';

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const DPR = Math.min(2, window.devicePixelRatio || 1);
cv.width = W * DPR; cv.height = H * DPR;
let frame = 0;

/* ---------- text and buttons ---------- */
function txt(s, x, y, size, col = '#fff', align = 'center', body = false) {
  ctx.font = body ? `800 ${size}px Nunito, system-ui, sans-serif` : `${size}px Bangers, Impact, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size / 8); ctx.strokeStyle = '#160f18'; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, lh, size, col) {
  ctx.font = `600 ${size}px Nunito, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  let line = '';
  for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = t; }
  ctx.fillText(line, x, y); return y;
}
let btns = [], click = null;
cv.addEventListener('pointerdown', e => {
  audio(); cv.focus({ preventScroll: true });
  const b = cv.getBoundingClientRect();
  click = { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H };
});
function button(x, y, w, h, label, fn, on = false, size = 24) {
  ctx.fillStyle = on ? '#d8283c' : 'rgba(20,10,20,.78)'; rr(ctx, x, y, w, h, Math.min(h / 2, 22)); ctx.fill();
  ctx.strokeStyle = on ? '#fff' : '#d8b04f'; ctx.lineWidth = on ? 3 : 2; ctx.stroke();
  txt(label, x + w / 2, y + h / 2 + 2, size, on ? '#fff' : '#f0e6d0');
  btns.push({ x, y, w, h, fn });
}
function drawMenu(items, cx, y, w, h, gap, size) { items.forEach((it, i) => button(cx - w / 2, y + i * (h + gap), w, h, it.label, () => { G.mi = i; SFX.ok(); it.fn(); }, G.mi === i, size)); }
function menuTick(items, horizontal = false) {
  const n = nav(); if (G.mi >= items.length) G.mi = 0;
  if (horizontal ? n.left : n.up) { G.mi = (G.mi + items.length - 1) % items.length; SFX.sel(); }
  if (horizontal ? n.right : n.down) { G.mi = (G.mi + 1) % items.length; SFX.sel(); }
  if (n.ok) { SFX.ok(); items[G.mi].fn(); }
  return n;
}
function dim(id, a = 0.6, gray = false) { ctx.drawImage(painting(id, gray), 0, 0, W, H); ctx.fillStyle = `rgba(16,8,14,${a})`; ctx.fillRect(0, 0, W, H); }

/* ---------- state ---------- */
const G = {
  screen: 'title', mode: 'versus', players: 1, mi: 0, sel: [0, 5], locked: [false, false], lockT: 0, factIdx: [0, 0],
  f: [], projs: [], parts: [], round: 1, phase: 'intro', phaseT: 0, timer: 0, paint: null, freeze: 0, cutin: null,
  shake: 0, hitstop: 0, slowmo: 0, roundWinner: null, timeout: false, pause: false, stage: null, stageDef: null,
  run: null, story: null, ini: null, settingsFrom: 'title', last: null, vsT: 0, lastEntry: null, endWon: false
};
const DIFF = { easy: 0.6, normal: 1, hard: 1.4 };
const MODE_NAME = { arcade: 'Arcade', story: 'Story', versus: 'Versus' };
const dec = mk(W, H), dx = dec.getContext('2d');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function goto(s) {
  G.screen = s; G.mi = 0;
  if (['title', 'select', 'scores', 'settings', 'story', 'initials', 'runover'].includes(s)) Music.play('menu');
}
function makeShadow(d) {
  return Object.assign({}, d, { shadow: true, name: 'The Shadow Critic', short: 'Shadow', paints: ['#4a4a52', '#8a8a92', '#2a2a30', '#c8c8d0', '#6a6a72'] });
}

/* ---------- effects ---------- */
function splat(x, y, col, s) {
  dx.fillStyle = col; dx.globalAlpha = 0.85; const fl = y >= FLOOR - 8, yy = fl ? FLOOR + 4 + Math.random() * 34 : y;
  dx.beginPath(); dx.ellipse(x, yy, s, fl ? s * 0.3 : s, 0, 0, 7); dx.fill();
  for (let i = 0; i < 7; i++) { const a = Math.random() * 6.283, r = s * (1 + Math.random() * 0.8); dx.beginPath(); dx.ellipse(x + Math.cos(a) * r, yy + Math.sin(a) * r * (fl ? 0.3 : 1), s * 0.22, s * (fl ? 0.08 : 0.22), 0, 0, 7); dx.fill(); }
  dx.globalAlpha = 1;
}
function burst(x, y, cols, n = 14, up = false) { for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: rand(-5, 5), vy: up ? rand(-3, -1) : rand(-8, -1), g: up ? -0.05 : 0.4, life: up ? 50 : 60, col: pick(cols), r: rand(2.5, 6), splat: !up }); }

/* ---------- match setup ---------- */
function newFighter(i, d, cpu, level) {
  return { i, def: d, cpu, level, x: 0, y: FLOOR, vx: 0, vy: 0, face: 1, hp: 100, shown: 100, meter: 0, st: 'idle', st_t: 0, mv: null, hitDone: false,
    hitstun: 0, blockstun: 0, slow: 0, cd: 0, crouch: false, blocking: false, hist: [], ai: { t: 0, hold: null, down: false }, superT: 0, wins: 0, score: 0 };
}
function startFight(a, b, cpuA, cpuB, level) {
  G.f = [newFighter(0, a, cpuA, level), newFighter(1, b, cpuB, level + (b.shadow ? 0.25 : 0))];
  G.stageDef = pick(STAGES); G.stage = buildStage(G.stageDef.id, [a.id, b.id]);
  G.round = 1; G.pause = false; goto('fight'); startRound();
  Music.play(b.shadow ? 'boss' : 'fight');
}
function startRound() {
  G.f.forEach((f, i) => Object.assign(f, { x: i ? 700 : 260, y: FLOOR, vx: 0, vy: 0, face: i ? -1 : 1, hp: 100, shown: 100, st: 'idle', st_t: 0, mv: null, hitstun: 0, blockstun: 0, slow: 0, cd: 0, superT: 0, hist: [] }));
  G.projs = []; G.parts = []; G.paint = null; G.cutin = null; G.freeze = 0; G.slowmo = 0; G.hitstop = 0; G.phase = 'intro'; G.phaseT = 0;
  G.timer = Store.settings.roundTime * 60; G.roundWinner = null; G.timeout = false; dx.clearRect(0, 0, W, H);
}
const baseLevel = () => DIFF[Store.settings.difficulty];
function startVersus() { startFight(ROSTER[G.sel[0]], ROSTER[G.sel[1]], false, G.players === 1, baseLevel()); }
function beginRun() {
  const me = ROSTER[G.sel[0]];
  const ladder = shuffle(ROSTER.filter(d => d !== me).map(d => d.id));
  if (G.mode === 'story') ladder.push('shadow');
  G.run = { me, ladder, idx: 0, score: 0 };
  if (G.mode === 'story') showStory([{ text: STORY_PROLOGUE }, { who: me, text: me.intro }], preFight);
  else preFight();
}
const rivalDef = () => { const id = G.run.ladder[G.run.idx]; return id === 'shadow' ? makeShadow(G.run.me) : ROSTER.find(d => d.id === id); };
function preFight() {
  const r = rivalDef();
  const go = () => startFight(G.run.me, r, false, true, baseLevel() + G.run.idx * 0.08);
  if (G.mode === 'story') showStory([{ who: r, text: r.shadow ? STORY_BOSS_QUOTE : r.quote }], go);
  else { G.vsT = 0; G.vsGo = go; goto('vs'); }
}
function showStory(lines, done) { G.story = { lines, i: 0, done }; goto('story'); }
function onMatchEnd(w) {
  const pts = Math.round(w.score * (w.cpu ? 1 : (G.f[1].cpu ? baseLevel() : 1)));
  G.last = { w, pts, fact: pick(w.def.facts) };
  Music.stop(); if (!w.cpu) SFX.win();
  if (G.run) {
    if (w.i === 0) {
      G.run.score += pts; G.run.idx++;
      if (G.run.idx >= G.run.ladder.length) {
        if (G.mode === 'story') showStory([{ who: G.run.me, text: G.run.me.ending }], () => endRun(true));
        else endRun(true);
      } else goto('result');
    } else endRun(false);
  } else if (!w.cpu && Store.qualifies(pts)) enterInitials(pts, w.def, 'Versus', () => goto('result'));
  else goto('result');
}
function endRun(won) { G.endWon = won; goto('runover'); }
function enterInitials(score, def, modeLabel, after) { G.ini = { L: ['A', 'A', 'A'], pos: 0, score, def, modeLabel, after }; goto('initials'); }

/* ---------- moves ---------- */
const MOVES = {
  punch: { type: 'punch', start: 5, active: 4, rec: 10, dmg: 6, reach: 66, h: [-120, -86], kb: 3, stun: 16 },
  kick: { type: 'kick', start: 8, active: 5, rec: 15, dmg: 9, reach: 86, h: [-70, -26], kb: 6, stun: 20 }
};
function proj(f, p) { G.projs.push(Object.assign({ own: f, t: 0, vx: 0, vy: 0, g: 0, clash: true, hit: false, slow: 0 }, p)); }
const SPECIAL = {
  vangogh(f) { proj(f, { kind: 'swirl', x: f.x + 40 * f.face, y: f.y - 96, vx: 7 * f.face, rw: 22, rh: 22, dmg: 10, kb: 6, stun: 20, life: 140 }); },
  picasso(f) { for (const a of [-1.3, 0, 1.3]) proj(f, { kind: 'shard', x: f.x + 40 * f.face, y: f.y - 92, vx: 8.5 * f.face, vy: a, rw: 12, rh: 12, dmg: 4.5, kb: 3, stun: 14, life: 110, rot: Math.random() * 6, col: pick(f.def.paints) }); },
  kahlo(f) { proj(f, { kind: 'wall', x: f.x + 72 * f.face, y: FLOOR - 60, vx: 1.6 * f.face, rw: 18, rh: 60, dmg: 9, kb: 9, stun: 22, life: 130, wall: true }); },
  monet(f) { f.hp = Math.min(100, f.hp + 4); SFX.heal(); burst(f.x, f.y - 80, ['#e8a3c0', '#fbe0ec', '#7fbfa0'], 12, true); proj(f, { kind: 'ripple', x: f.x + 40 * f.face, y: FLOOR - 14, vx: 6 * f.face, rw: 26, rh: 14, dmg: 8, kb: 5, stun: 18, life: 150 }); },
  pollock(f) { for (let i = 0; i < 3; i++) proj(f, { kind: 'blob', x: f.x + 30 * f.face, y: f.y - 100, vx: (5 + i * 2) * f.face, vy: -7 + i * 0.5, g: 0.38, rw: 10, rh: 10, dmg: 4, kb: 2, stun: 12, slow: 80, life: 200, col: f.def.paints[i + 2] }); },
  dali(f, o) { proj(f, { kind: 'clock', x: o.x, y: -40, rw: 26, rh: 20, dmg: 12, kb: 4, stun: 24, slow: 110, life: 220, delay: 34 }); }
};
const SUPER = {
  vangogh(f, o, k) { if (k % 16 === 0 && k < 130) { const ys = [f.y - 40, f.y - 96, f.y - 140]; proj(f, { kind: 'swirl', big: 1, x: f.x + 40 * f.face, y: ys[(k / 16) % 3], vx: 8 * f.face, rw: 28, rh: 28, dmg: 4, kb: 3, stun: 16, life: 150, clash: false }); } },
  picasso(f, o, k) { if (k % 7 === 0 && k < 130) proj(f, { kind: 'shard', x: o.x + rand(-120, 120), y: -20, vy: 9, rw: 14, rh: 14, dmg: 3, kb: 2, stun: 12, life: 90, rot: 0, col: pick(f.def.paints), clash: false }); },
  kahlo(f, o, k) { if (k % 28 === 0 && k < 130) proj(f, { kind: 'vineUp', x: o.x, y: FLOOR - 60, rw: 22, rh: 60, dmg: 7, kb: 6, stun: 20, life: 40, clash: false }); },
  monet(f, o, k) { if (k === 0) { f.hp = Math.min(100, f.hp + 15); SFX.heal(); burst(f.x, f.y - 80, ['#e8a3c0', '#fbe0ec', '#7fbfa0'], 24, true); } if (k % 24 === 0 && k < 130) proj(f, { kind: 'ripple', x: f.x + 30 * f.face, y: FLOOR - 14, vx: 7 * f.face, rw: 30, rh: 16, dmg: 6, kb: 4, stun: 16, life: 150, clash: false }); },
  pollock(f, o, k) { if (k % 5 === 0 && k < 130) proj(f, { kind: 'blob', x: f.x + 30 * f.face, y: f.y - 110, vx: rand(3, 11) * f.face, vy: rand(-11, -6), g: 0.38, rw: 11, rh: 11, dmg: 2.2, kb: 1.5, stun: 10, slow: 50, life: 200, col: pick(f.def.paints), clash: false }); },
  dali(f, o, k) { if (k % 26 === 0 && k < 130) proj(f, { kind: 'clock', x: o.x + rand(-60, 60), y: -40, rw: 26, rh: 20, dmg: 7, kb: 3, stun: 18, slow: 70, life: 220, delay: 20, clash: false }); }
};
const other = f => G.f[1 - f.i];
function startMove(f, k) { f.mv = MOVES[k]; f.st_t = 0; f.hitDone = false; f.crouch = false; SFX.whiff(); }
function startSpecial(f, o) { if (f.cd > 0) return false; f.cd = f.def.cd; f.mv = { type: 'special', start: 99, active: 0, rec: 22 }; f.st_t = 0; f.crouch = false; SPECIAL[f.def.id](f, o); SFX.special(); return true; }
function startSuper(f) { f.meter = 0; f.superT = 150; f.mv = null; f.vx = 0; G.freeze = 55; G.cutin = { f, t: 55 }; G.paint = { id: f.def.id, gray: !!f.def.shadow, t: 460 }; f.score += 500; SFX.sup(); }
function hit(t, src, dmg, dir, kb, stun, slow = 0) {
  if (t.st === 'ko' || t.superT > 0 || G.phase !== 'fight') return;
  const blk = t.blocking && t.y >= FLOOR && !t.mv && t.hitstun === 0;
  if (blk) { t.hp -= dmg * 0.15; t.blockstun = 14; t.vx = dir * 3.5; SFX.block(); burst(t.x - dir * 20, t.y - 90, ['#ffffff', '#f4e6c0'], 6); }
  else {
    t.hp -= dmg; t.hitstun = stun; t.vx = dir * kb; if (t.y < FLOOR) t.vy = -6; t.mv = null; if (slow) t.slow = Math.max(t.slow, slow);
    G.hitstop = 5; G.shake = 7; SFX.hit(); burst(t.x, t.y - 90, src.def.paints, 16); splat(t.x + dir * 20, FLOOR, pick(src.def.paints), 10);
    src.score += Math.round(dmg * 10);
  }
  src.meter = Math.min(100, src.meter + dmg * 1.3); t.meter = Math.min(100, t.meter + dmg * 0.6);
  if (t.hp <= 0) {
    t.hp = 0; t.st = 'ko'; t.st_t = 0; t.vy = -9; t.vx = dir * 6; t.mv = null; t.hitstun = 0;
    endRound(src); G.slowmo = 50; SFX.ko(); burst(t.x, t.y - 80, src.def.paints, 40);
  }
}
function endRound(w) {
  G.phase = 'ko'; G.phaseT = 0; G.roundWinner = w;
  if (w) { w.wins++; w.score += 1000 + Math.round(w.hp) * 20 + Math.ceil(G.timer / 60) * 20 + (w.hp >= 100 ? 3000 : 0); }
}

/* ---------- fighter update ---------- */
function physics(f) { f.x += f.vx; if (f.y < FLOOR || f.vy < 0) { f.vy += 0.8; f.y += f.vy; if (f.y >= FLOOR) { f.y = FLOOR; f.vy = 0; } } f.x = Math.max(40, Math.min(W - 40, f.x)); }
/* quarter circle forward: down, then forward within the last 16 frames */
function qcf(f) { const h = f.hist; let sawDown = -1; for (let i = Math.max(0, h.length - 16); i < h.length; i++) { if (h[i] === 'd' || h[i] === 'df') { if (sawDown < 0) sawDown = i; } else if (h[i] === 'f' && sawDown >= 0 && i >= h.length - 5) return true; } return false; }
function update(f, o, inp) {
  if (f.slow > 0) { f.slow--; if (frame % 2) return; }
  if (f.cd > 0) f.cd--;
  const fwd = f.face > 0 ? inp.right : inp.left, back = f.face > 0 ? inp.left : inp.right, grounded = f.y >= FLOOR;
  f.hist.push((inp.down ? 'd' : '') + (fwd ? 'f' : '')); if (f.hist.length > 20) f.hist.shift();
  if (f.st === 'ko') { f.st_t++; if (f.y >= FLOOR) f.vx *= 0.85; physics(f); return; }
  if (f.hitstun > 0) { f.hitstun--; f.vx *= 0.85; physics(f); return; }
  if (f.blockstun > 0) { f.blockstun--; f.vx *= 0.8; physics(f); return; }
  if (f.superT > 0) { f.superT--; SUPER[f.def.id](f, o, 149 - f.superT); physics(f); return; }
  if (f.mv) {
    const m = f.mv; f.st_t++;
    if (f.st_t >= m.start && f.st_t < m.start + m.active && !f.hitDone) melee(f, o, m);
    if (f.st_t >= (m.type === 'special' ? m.rec : m.start + m.active + m.rec)) f.mv = null;
    if (grounded) f.vx *= 0.7; physics(f); return;
  }
  f.crouch = grounded && inp.down; f.blocking = grounded && back && !inp.up;
  if (grounded) {
    f.face = o.x > f.x ? 1 : -1;
    const sp = f.def.speed * (f.crouch ? 0 : 1) * (f.blocking ? 0.65 : 1);
    f.vx = inp.left ? -sp : inp.right ? sp : 0;
    if (inp.up && !f.crouch) { f.vy = -15.5; f.vx = (inp.left ? -1 : inp.right ? 1 : 0) * f.def.speed * 1.1; SFX.jump(); }
  }
  const classic = !f.cpu && Store.settings.controls === 'classic';
  const motion = qcf(f);
  const wantSuper = classic ? (inp.kick && motion) : (inp.super || (inp.kick && motion));
  const wantSpecial = classic ? (inp.punch && motion) : (inp.special || (inp.punch && motion));
  if (wantSuper && f.meter >= 100 && grounded && G.phase === 'fight') { startSuper(f); f.hist = []; }
  else if (wantSpecial) { if (startSpecial(f, o)) f.hist = []; else if (inp.punch) startMove(f, 'punch'); }
  else if (inp.punch) startMove(f, 'punch');
  else if (inp.kick) startMove(f, 'kick');
  physics(f);
}
function melee(f, o, m) {
  const x0 = f.face > 0 ? f.x : f.x - m.reach, x1 = f.face > 0 ? f.x + m.reach : f.x, y0 = f.y + m.h[0], y1 = f.y + m.h[1];
  const ox0 = o.x - 23, ox1 = o.x + 23, oy0 = o.y - (o.crouch ? 100 : 140), oy1 = o.y;
  if (x0 < ox1 && x1 > ox0 && y0 < oy1 && y1 > oy0) { f.hitDone = true; hit(o, f, m.dmg, f.face, m.kb, m.stun); }
}
function human(m) { return { left: isH(m, 'left'), right: isH(m, 'right'), up: isH(m, 'up'), down: isH(m, 'down'), punch: isE(m, 'punch'), kick: isE(m, 'kick'), special: isE(m, 'special'), super: isE(m, 'super') }; }
function ai(f, o) {
  const a = f.ai, L = f.level, inp = { left: false, right: false, up: false, down: false, punch: false, kick: false, special: false, super: false };
  const d = o.x - f.x, dist = Math.abs(d), tw = d > 0 ? 'right' : 'left', aw = d > 0 ? 'left' : 'right';
  if (a.t > 0) { a.t--; if (a.hold) inp[a.hold] = true; inp.down = a.down; return inp; }
  a.hold = null; a.down = false; const r = Math.random(), gr = f.y >= FLOOR;
  const threat = G.projs.find(p => p.own !== f && Math.abs(p.x - f.x) < 230 && (p.kind === 'clock' || Math.sign(f.x - p.x) === Math.sign(p.vx)));
  if (f.meter >= 100 && dist < 520 && r < 0.5) inp.super = true;
  else if (threat && gr && r < 0.35 + 0.4 * L) { if (threat.kind === 'clock') a.hold = Math.abs(threat.x - f.x) < 40 ? (f.x < W / 2 ? 'right' : 'left') : aw; else if (r < 0.45) { inp.up = true; inp[tw] = true; } else a.hold = aw; }
  else if ((o.mv || o.superT) && dist < 130 && r < Math.min(0.85, 0.45 * L)) a.hold = aw;
  else if (dist < 95) { if (r < 0.42) inp.punch = true; else if (r < 0.8) inp.kick = true; else a.hold = aw; }
  else if (dist > 260 && r < 0.3 && f.cd === 0) inp.special = true;
  else if (r < 0.06 && dist < 320 && gr) { inp.up = true; inp[tw] = true; }
  else a.hold = tw;
  a.t = Math.round((6 + Math.random() * 10) / L);
  if (a.hold) inp[a.hold] = true;
  return inp;
}

/* ---------- projectiles & particles ---------- */
const box = p => [p.x - p.rw, p.x + p.rw, p.y - p.rh, p.y + p.rh];
const live = p => p.kind === 'clock' ? p.t > p.delay : p.kind === 'vineUp' ? p.t > 14 && p.t < 30 : true;
function updProjs() {
  for (const p of G.projs) {
    p.t++; p.life--;
    if (p.kind === 'clock') { if (p.t > p.delay) { p.vy += 0.7; p.y += p.vy; } if (p.y > FLOOR - 22) { splat(p.x, FLOOR, '#e0b040', 18); p.life = 0; } }
    else { p.x += p.vx; p.vy += p.g; p.y += p.vy; if (p.kind === 'swirl') p.y += Math.sin(p.t * 0.2) * 1.5; }
    if (p.kind === 'blob' && p.y >= FLOOR - 4) { splat(p.x, FLOOR, p.col, 12); p.life = 0; }
    if (p.kind === 'shard' && p.y >= FLOOR - 6 && p.vy > 0) { burst(p.x, FLOOR - 8, [p.col], 4); p.life = 0; }
    if (p.x < -60 || p.x > W + 60) p.life = 0;
    const o = other(p.own);
    if (p.life > 0 && !p.hit && live(p) && o.st !== 'ko') {
      const [a0, a1, b0, b1] = box(p);
      if (a0 < o.x + 23 && a1 > o.x - 23 && b0 < o.y && b1 > o.y - (o.crouch ? 100 : 140)) {
        hit(o, p.own, p.dmg, Math.sign(p.vx) || (o.x > p.own.x ? 1 : -1), p.kb, p.stun, p.slow);
        if (p.wall || p.kind === 'vineUp') { p.hit = true; p.life = Math.min(p.life, 18); } else p.life = 0;
      }
    }
  }
  for (const a of G.projs) for (const b of G.projs) {
    if (a === b || a.own === b.own || a.life <= 0 || b.life <= 0) continue;
    const [a0, a1, a2, a3] = box(a), [b0, b1, b2, b3] = box(b);
    if (!(a0 < b1 && a1 > b0 && a2 < b3 && a3 > b2)) continue;
    if (a.wall && !b.wall) { b.life = 0; a.life -= 25; burst(b.x, b.y, ['#2f9a5a', '#d8283c'], 8); }
    else if (a.clash && b.clash && !a.wall && !b.wall) { a.life = 0; b.life = 0; burst((a.x + b.x) / 2, a.y, [...a.own.def.paints, ...b.own.def.paints], 16); }
  }
  G.projs = G.projs.filter(p => p.life > 0);
  for (const p of G.parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--; if (p.splat && p.y > FLOOR + 8) { splat(p.x, FLOOR, p.col, p.r * 0.8); p.life = 0; } }
  G.parts = G.parts.filter(p => p.life > 0);
}
function drawProj(p) {
  const c = ctx;
  if (p.kind === 'clock' && p.t <= p.delay + 20) { c.globalAlpha = 0.25 + 0.2 * Math.sin(p.t * 0.5); c.fillStyle = '#000'; c.beginPath(); c.ellipse(p.x, FLOOR + 4, 30, 7, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.save(); c.translate(p.x, p.y); c.lineCap = 'round'; c.lineJoin = 'round';
  if (p.own.def.shadow && 'filter' in c) c.filter = 'grayscale(1) brightness(.75)';
  switch (p.kind) {
    case 'swirl': { if (p.big) c.scale(1.3, 1.3); c.globalAlpha = 0.35; c.fillStyle = '#f4d03f'; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill(); c.globalAlpha = 1; for (let k = 0; k < 34; k++) { const a = p.t * 0.35 + k * 0.42; c.strokeStyle = k % 5 === 0 ? '#eef2ff' : k % 3 ? '#2a5caa' : '#f4d03f'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, k * 0.7 + 2, a, a + 0.5); c.stroke(); } c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); break; }
    case 'shard': { c.rotate(p.rot + p.t * 0.15); c.fillStyle = p.col; c.strokeStyle = OUT; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -17); c.lineTo(15, 10); c.lineTo(-13, 8); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 0.3; c.fillStyle = OUT; c.beginPath(); c.moveTo(0, -17); c.lineTo(1, 9); c.lineTo(-13, 8); c.closePath(); c.fill(); break; }
    case 'wall': case 'vineUp': {
      const g = Math.min(1, p.t / (p.kind === 'vineUp' ? 15 : 8)), hh = 120 * g; c.translate(0, 60);
      if (p.kind === 'vineUp' && p.t < 15) { c.fillStyle = '#5a3820'; c.beginPath(); c.ellipse(0, 4, 30, 7, 0, 0, 7); c.fill(); }
      for (const s of [-10, 0, 10]) { c.strokeStyle = '#2f7a3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(s, 0); for (let y = 0; y <= hh; y += 10) c.lineTo(s + Math.sin(y * 0.08 + s + p.t * 0.1) * 6, -y); c.stroke(); }
      for (let k = 1; k < 6; k++) { const y = -k * 20 * g; c.fillStyle = k % 2 ? '#3fa35a' : '#5cb870'; c.beginPath(); c.ellipse(k % 2 ? 12 : -12, y, 12, 5, k % 2 ? -0.5 : 0.5, 0, 7); c.fill(); }
      if (g > 0.6) [['#d8283c', -6, -hh + 6], ['#e85a9a', 8, -hh * 0.6], ['#f0a030', -4, -hh * 0.3]].forEach(([cl, x, y]) => flower(c, x, y, 6, cl));
      break;
    }
    case 'ripple': { c.strokeStyle = 'rgba(210,235,255,.85)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, 8, 16 + k * 10 + (p.t % 10), 4 + k * 2, 0, 0, 7); c.stroke(); } c.fillStyle = '#4f9a5a'; c.strokeStyle = OUT; c.beginPath(); c.ellipse(0, 0, 24, 9, 0, 0.3, 6.1); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#f0a8c8' : '#fbe0ec'; c.beginPath(); c.ellipse(4 + Math.cos(k) * 4, -5 + Math.sin(k) * 2, 6, 3, k, 0, 7); c.fill(); } c.fillStyle = '#f8e070'; c.beginPath(); c.arc(4, -6, 2.5, 0, 7); c.fill(); break; }
    case 'blob': { c.globalAlpha = 0.5; c.fillStyle = p.col; c.beginPath(); c.arc(-p.vx * 1.4, -p.vy * 1.4, 5, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.stroke(); break; }
    case 'clock': drawClock(c, 0, 0, 1, 0.5 + Math.min(0.7, p.vy * 0.04)); break;
  }
  c.restore();
}

/* ---------- tick: one 60th of a second ---------- */
function tick() {
  frame++; pollPads();
  if (anyE('KeyM') && G.screen !== 'initials') { Store.cycle('music'); Store.settings.sfx = Store.settings.music; Store.saveSettings(); }
  if (click) { const b = [...btns].reverse().find(b => click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h); if (b) { b.fn(); click = { used: true }; } }
  (SCREENS[G.screen].tick)();
  edge.clear(); click = null; typed = [];
}

/* ---------- title ---------- */
const titleItems = () => [
  { label: 'ARCADE', fn: () => { G.mode = 'arcade'; G.players = 1; toSelect(); } },
  { label: 'STORY', fn: () => { G.mode = 'story'; G.players = 1; toSelect(); } },
  { label: 'VERSUS  CPU', fn: () => { G.mode = 'versus'; G.players = 1; toSelect(); } },
  { label: 'VERSUS  2 PLAYERS', fn: () => { G.mode = 'versus'; G.players = 2; toSelect(); } },
  { label: 'HIGH SCORES', fn: () => { G.lastEntry = null; goto('scores'); } },
  { label: 'SETTINGS', fn: () => { G.settingsFrom = 'title'; goto('settings'); } }
];
function toSelect() { G.locked = [false, false]; G.lockT = 0; G.run = null; G.factIdx = [rand(0, 5) | 0, rand(0, 5) | 0]; goto('select'); }
const SCREENS = {};
SCREENS.title = {
  tick() { menuTick(titleItems()); },
  draw() {
    dim('vangogh', 0.42);
    drawFighter(ctx, ROSTER[0], 150, 500, 1, 'idle', frame, 1.6); drawFighter(ctx, ROSTER[5], 810, 500, -1, 'idle', frame, 1.6);
    txt('BRUSHSTROKE', 480, 64, 74, '#f4d03f'); txt('BRAWL', 480, 134, 86, '#fff');
    txt('Famous painters. Painted punches.', 480, 186, 20, '#f7efe0', 'center', true);
    drawMenu(titleItems(), 480, 212, 330, 40, 7, 24);
    txt('Arrows or W S to choose  ·  Enter or tap to start  ·  M toggles sound', 480, 524, 14, '#f7efe0', 'center', true);
  }
};

/* ---------- character select ---------- */
const CARD = { x0: 286, y0: 98, w: 124, h: 98, gx: 132, gy: 104 };
const cardXY = k => [CARD.x0 + (k % 3) * CARD.gx, CARD.y0 + (k / 3 | 0) * CARD.gy];
function selectActive() { if (G.mode !== 'versus') return [0]; if (G.players === 2) return [0, 1].filter(i => !G.locked[i]); return [G.locked[0] ? 1 : 0]; }
function lockPick(i) { if (GRID[G.sel[i]].locked) { SFX.no(); return; } G.locked[i] = true; SFX.ok(); }
SCREENS.select = {
  tick() {
    const act = selectActive();
    for (const i of act) {
      if (G.locked[i]) continue;
      const maps = G.mode === 'versus' && G.players === 2 ? [MAPS[i]] : MAPS;
      for (const m of maps) {
        let s = G.sel[i];
        if (isE(m, 'left')) s = s % 3 === 0 ? s + 2 : s - 1;
        if (isE(m, 'right')) s = s % 3 === 2 ? s - 2 : s + 1;
        if (isE(m, 'up')) s = (s + 6) % 9;
        if (isE(m, 'down')) s = (s + 3) % 9;
        if (s !== G.sel[i]) { G.sel[i] = s; G.factIdx[i] = rand(0, 5) | 0; SFX.sel(); }
        if (isE(m, 'ok')) { lockPick(i); break; }
      }
    }
    if (anyE('Enter')) { const i = act.find(i => !G.locked[i]); if (i !== undefined) lockPick(i); }
    if (click && !click.used) for (let k = 0; k < 9; k++) { const [x, y] = cardXY(k); if (click.x > x && click.x < x + CARD.w && click.y > y && click.y < y + CARD.h) { const i = act.find(i => !G.locked[i]); if (i !== undefined) { G.sel[i] = k; G.factIdx[i] = rand(0, 5) | 0; lockPick(i); } } }
    if (anyE('Escape', 'Backspace')) { if (G.locked[1]) G.locked[1] = false; else if (G.locked[0]) G.locked[0] = false; else goto('title'); }
    const done = G.mode === 'versus' ? G.locked[0] && G.locked[1] : G.locked[0];
    if (done) { if (++G.lockT > 40) { if (G.mode === 'versus') startVersus(); else beginRun(); } } else G.lockT = 0;
  },
  draw() {
    const solo = G.mode !== 'versus';
    const show = solo ? [GRID[G.sel[0]]] : [GRID[G.sel[0]], GRID[G.sel[1]]];
    const bgDef = show[!solo && G.locked[0] ? 1 : 0];
    dim(bgDef.locked ? 'picasso' : bgDef.id, 0.74, !!bgDef.locked);
    const head = G.mode === 'versus' && G.players === 1 && G.locked[0] && !G.locked[1] ? 'PICK YOUR RIVAL' : 'CHOOSE YOUR ARTIST';
    txt(head, 480, 40, 48, '#f4d03f');
    txt(MODE_NAME[G.mode].toUpperCase() + ' MODE  ·  Move: arrows, W A S D or pad  ·  Pick: F, comma, Enter or tap  ·  Esc: back', 480, 78, 13, '#fff', 'center', true);
    GRID.forEach((d, k) => {
      const [x, y] = cardXY(k);
      ctx.save(); rr(ctx, x, y, CARD.w, CARD.h, 10); ctx.clip();
      if (d.locked) {
        ctx.fillStyle = '#2a2430'; ctx.fillRect(x, y, CARD.w, CARD.h); txt('?', x + CARD.w / 2, y + 40, 60, '#6a6070');
        ctx.restore(); txt('COMING SOON', x + CARD.w / 2, y + CARD.h - 14, 16, '#8a8090');
      } else {
        ctx.drawImage(painting(d.id), x - 60, y - 20, CARD.w * 2, CARD.h * 1.4);
        ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x, y, CARD.w, CARD.h);
        drawFighter(ctx, d, x + CARD.w / 2 - 8, y + 150, 1, 'idle', frame + k * 20, 0.78);
        ctx.fillStyle = 'rgba(20,10,15,.85)'; ctx.fillRect(x, y + CARD.h - 22, CARD.w, 22); ctx.restore();
        txt(d.short.toUpperCase(), x + CARD.w / 2, y + CARD.h - 10, 19, '#fff');
      }
      ctx.strokeStyle = '#d8b04f'; ctx.lineWidth = 2; rr(ctx, x, y, CARD.w, CARD.h, 10); ctx.stroke();
    });
    const curs = solo ? [0] : [0, 1];
    for (const i of curs) {
      const [x, y] = cardXY(G.sel[i]), col = i ? '#3a8ee8' : '#e8453a', pulse = G.locked[i] ? 0 : Math.sin(frame * 0.2) * 2;
      ctx.strokeStyle = col; ctx.lineWidth = 5 + pulse; rr(ctx, x - 4 + i * 3, y - 4 + i * 3, CARD.w + 8 - i * 6, CARD.h + 8 - i * 6, 12); ctx.stroke();
      txt(i ? (G.players === 1 ? 'CPU' : 'P2') : 'P1', i ? x + CARD.w - 14 : x + 16, y + 13, 20, col);
    }
    show.forEach((d, i) => {
      const x = i ? 850 : 110;
      if (!d.locked) drawFighter(ctx, d, x, 392, i ? -1 : 1, G.locked[i] ? 'win' : 'idle', frame, 1.5);
      else txt('?', x, 280, 120, '#6a6070');
      const px = solo ? 256 : (i ? 492 : 20), pw = 448;
      ctx.fillStyle = 'rgba(10,5,10,.8)'; rr(ctx, px, 414, pw, 118, 10); ctx.fill();
      if (d.locked) { txt('LOCKED', px + 14, 436, 28, '#8a8090', 'left'); wrap('A new artist will join the brawl in a future update.', px + 14, 470, pw - 28, 18, 14, '#cbbfa8'); return; }
      txt(d.name.toUpperCase(), px + 14, 434, 26, i ? '#7ab8ff' : '#ff8a7a', 'left'); txt(d.style, px + pw - 14, 434, 13, '#d8b04f', 'right', true);
      wrap(d.special + ': ' + d.about + ' Super: ' + d.sup + '.', px + 14, 460, pw - 28, 17, 13, '#f7efe0');
      wrap('Fact: ' + d.facts[G.factIdx[i] % d.facts.length], px + 14, 498, pw - 28, 17, 13, '#e8d8a8');
    });
    if (solo && G.locked[0]) txt('GET READY!', 480, 395, 34, '#fff');
    if (!solo && G.locked[0] && G.locked[1]) txt('GET READY!', 480, 395, 34, '#fff');
  }
};

/* ---------- story & versus splash ---------- */
SCREENS.story = {
  tick() {
    const n = nav();
    if (n.ok || (click && !click.used)) { SFX.sel(); G.story.i++; if (G.story.i >= G.story.lines.length) G.story.done(); }
    if (n.back) G.story.done();
  },
  draw() {
    const ln = G.story.lines[G.story.i] || G.story.lines[G.story.lines.length - 1], who = ln.who;
    dim(who ? who.id : 'picasso', 0.5, !who || !!who.shadow);
    if (who) drawFighter(ctx, who, 210, 420, 1, who.shadow ? 'super' : 'idle', frame, 1.9);
    else txt('THE COLOR THIEF', 480, 130, 64, '#c8c8d0');
    ctx.fillStyle = 'rgba(244,236,216,.96)'; rr(ctx, who ? 360 : 140, 230, who ? 560 : 680, 190, 12); ctx.fill(); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 5; ctx.stroke();
    const tx = who ? 386 : 166;
    if (who) txt(who.name.toUpperCase(), tx, 262, 28, who.shadow ? '#6a6a72' : '#d8283c', 'left');
    wrap(ln.text, tx, who ? 304 : 272, who ? 508 : 628, 26, 19, '#2a1a10');
    txt('Enter or tap to continue', 480, 500, 16, '#fff', 'center', true);
    if (G.run) txt(G.mode === 'story' ? `STORY  ·  FIGHT ${Math.min(G.run.idx + 1, G.run.ladder.length)} OF ${G.run.ladder.length}` : '', 480, 40, 26, '#f4d03f');
  }
};
SCREENS.vs = {
  tick() { if (++G.vsT > 150 || nav().ok || (click && !click.used)) G.vsGo(); },
  draw() {
    const r = rivalDef(), me = G.run.me;
    ctx.fillStyle = '#d8283c'; ctx.fillRect(0, 0, W / 2, H); ctx.fillStyle = '#1f4fbf'; ctx.fillRect(W / 2, 0, W / 2, H);
    ctx.save(); ctx.globalAlpha = 0.35; ctx.drawImage(painting(me.id), 0, 0, W / 2, H); ctx.drawImage(painting(r.id), W / 2, 0, W / 2, H); ctx.restore();
    const k = Math.min(1, G.vsT / 20);
    drawFighter(ctx, me, 240 - (1 - k) * 300, 440, 1, 'win', frame, 1.8); drawFighter(ctx, r, 720 + (1 - k) * 300, 440, -1, 'idle', frame, 1.8);
    txt('VS', 480, 250, 120, '#f4d03f');
    txt(`FIGHT ${G.run.idx + 1} OF ${G.run.ladder.length}`, 480, 50, 34, '#fff');
    txt(me.short.toUpperCase(), 240, 480, 40, '#fff'); txt(r.short.toUpperCase(), 720, 480, 40, '#fff');
    txt('SCORE ' + G.run.score, 480, 92, 22, '#f4d03f');
  }
};

/* ---------- fight ---------- */
const pauseItems = () => [
  { label: 'RESUME', fn: () => { G.pause = false; } },
  { label: 'SETTINGS', fn: () => { G.settingsFrom = 'pause'; goto('settings'); } },
  { label: 'QUIT TO MENU', fn: () => { G.pause = false; G.run = null; goto('title'); } }
];
SCREENS.fight = {
  tick() {
    if (G.pause) { const n = menuTick(pauseItems()); if (n.back || anyE('Pad0Start', 'Pad1Start')) G.pause = false; return; }
    if (anyE('Escape', 'Pad0Start', 'Pad1Start') && G.phase !== 'ko') { G.pause = true; G.mi = 0; return; }
    if (G.shake > 0) G.shake--;
    if (G.cutin && --G.cutin.t <= 0) G.cutin = null;
    if (G.paint && --G.paint.t <= 0) G.paint = null;
    if (G.hitstop > 0) { G.hitstop--; return; }
    if (G.freeze > 0) { G.freeze--; return; }
    if (G.slowmo > 0) { G.slowmo--; if (frame % 3) return; }
    G.phaseT++;
    const [a, b] = G.f, fight = G.phase === 'fight', none = {};
    const ia = fight ? (a.cpu ? ai(a, b) : human(MAPS[0])) : none, ib = fight ? (b.cpu ? ai(b, a) : human(MAPS[1])) : none;
    update(a, b, ia); update(b, a, ib);
    const d = b.x - a.x;
    if (Math.abs(d) < 46 && Math.abs(a.y - b.y) < 110 && a.st !== 'ko' && b.st !== 'ko') { const push = (46 - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); a.x = Math.max(40, Math.min(W - 40, a.x - push)); b.x = Math.max(40, Math.min(W - 40, b.x + push)); }
    updProjs();
    for (const f of G.f) f.shown += (f.hp - f.shown) * 0.06;
    if (G.phase === 'intro' && G.phaseT > 120) { G.phase = 'fight'; G.phaseT = 0; }
    if (fight) { G.timer--; if (G.timer <= 0) { G.timeout = true; endRound(a.hp > b.hp ? a : b.hp > a.hp ? b : null); SFX.ko(); } }
    if (G.phase === 'ko' && G.phaseT > 170) {
      let champ = G.f.find(f => f.wins >= 2);
      if (!champ && G.round >= 5) champ = a.wins >= b.wins ? a : b;
      if (champ) onMatchEnd(champ); else { G.round++; startRound(); }
    }
  },
  draw() {
    ctx.save(); if (G.shake) ctx.translate(rand(-G.shake, G.shake), rand(-G.shake, G.shake));
    ctx.drawImage(G.stage, 0, 0, W, H);
    if (G.paint) { const t = G.paint.t, al = t > 430 ? (460 - t) / 30 : t < 60 ? t / 60 : 1; ctx.globalAlpha = al; ctx.drawImage(painting(G.paint.id, G.paint.gray), 0, 0, W, H); ctx.fillStyle = 'rgba(30,15,10,.45)'; ctx.fillRect(0, 392, W, H - 392); ctx.globalAlpha = 1; }
    ctx.drawImage(dec, 0, 0, W, H);
    for (const f of G.f) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(f.x, FLOOR + 3, 34 * Math.max(0.4, 1 - (FLOOR - f.y) / 300), 7, 0, 0, 7); ctx.fill(); }
    const order = [...G.f].sort((p, q) => (q.st === 'ko') - (p.st === 'ko') || (p.mv ? 1 : 0) - (q.mv ? 1 : 0));
    for (const f of order) {
      if (f.def.shadow) { ctx.globalAlpha = 0.35 + 0.1 * Math.sin(frame * 0.1); ctx.fillStyle = '#5a3a7a'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 70, 46, 96, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      const pose = poseOf(f); drawFighter(ctx, f.def, f.x, f.y, f.face, pose, frame, 1, { k: Math.min(1, f.st_t / 20), f: animFrame(f, pose) });
      if (f.slow > 0) drawClock(ctx, f.x, f.y - 182, 0.55, 0.6);
      if (f.superT > 0) { ctx.strokeStyle = f.def.paints[frame % f.def.paints.length]; ctx.lineWidth = 4; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(f.x, f.y - 70, 50 + Math.sin(frame * 0.4) * 6, 90, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    for (const p of G.projs) drawProj(p);
    for (const p of G.parts) { ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.restore();
    hud();
    if (G.phase === 'intro') {
      if (G.phaseT < 70) { txt('ROUND ' + G.round, 480, 220, 92, '#f4d03f'); txt(G.stageDef.name + '  ·  ' + G.stageDef.place, 480, 290, 22, '#fff', 'center', true); }
      else txt('PAINT!', 480, 230, 120, '#fff');
    }
    if (G.phase === 'ko') { txt(G.timeout ? 'TIME!' : 'K.O.!', 480, 220, 130, '#e84a3a'); if (G.phaseT > 50) txt(G.roundWinner ? G.roundWinner.def.short.toUpperCase() + ' WINS THE ROUND' : 'DRAW', 480, 310, 40, '#fff'); }
    if (G.cutin) {
      const c = G.cutin, f = c.f, k = Math.min(1, (55 - c.t) / 8);
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(W * k, 130); ctx.lineTo(W * k, 330); ctx.lineTo(0, 370); ctx.closePath(); ctx.clip(); ctx.drawImage(painting(f.def.id, !!f.def.shadow), 0, 0, W, H); ctx.restore();
      drawFighter(ctx, f.def, f.face > 0 ? 180 : 780, 360, f.face, 'super', frame, 1.4);
      txt((f.def.shadow ? 'GRAY ' : '') + f.def.sup.toUpperCase() + '!', 480, 230, 64, '#fff'); txt(f.def.name, 480, 290, 30, '#f4d03f');
    }
    if (G.pause) { ctx.fillStyle = 'rgba(10,5,10,.75)'; ctx.fillRect(0, 0, W, H); txt('PAUSED', 480, 140, 84, '#f4d03f'); drawMenu(pauseItems(), 480, 210, 300, 46, 12, 26); }
    else button(W / 2 - 22, 496, 44, 34, 'II', () => { G.pause = true; G.mi = 0; }, false, 20);
  }
};
function animFrame(f, pose) {
  const m = f.mv;
  if ((pose === 'punch' || pose === 'kick') && m) return f.st_t < m.start ? 0 : f.st_t < m.start + m.active ? 1 : 2;
  if (pose === 'special') return f.st_t < 6 ? 0 : f.st_t < 14 ? 1 : 2;
  if (pose === 'jump') return f.vy < 0 ? 0 : 1;
  if (pose === 'hit') return f.hitstun > 8 ? 0 : 1;
  if (pose === 'walk') return Math.floor(Math.abs(f.x) / 12) % 6;
  return undefined;
}
function poseOf(f) {
  const o = other(f);
  if (f.st === 'ko') return 'ko'; if (f.superT > 0) return 'super'; if (f.hitstun > 0) return 'hit';
  if (G.phase === 'ko' && G.roundWinner === f && f.y >= FLOOR) return 'win';
  if (f.blockstun > 0 || (f.blocking && (o.mv || o.superT || G.projs.some(p => p.own === o && Math.abs(p.x - f.x) < 240)))) return 'block';
  if (f.mv) return f.mv.type; if (f.y < FLOOR) return 'jump'; if (f.crouch) return 'crouch'; if (Math.abs(f.vx) > 0.5) return 'walk'; return 'idle';
}
function hud() {
  const [a, b] = G.f;
  bar(28, 20, 380, a, 1); bar(W - 28 - 380, 20, 380, b, -1);
  ctx.fillStyle = '#1a1420'; ctx.strokeStyle = '#d8b04f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(480, 40, 32, 0, 7); ctx.fill(); ctx.stroke();
  txt(String(Math.max(0, Math.ceil(G.timer / 60))), 480, 42, 40, '#fff');
  txt(a.def.short.toUpperCase(), 30, 66, 28, '#fff', 'left'); txt(b.def.short.toUpperCase(), W - 30, 66, 28, '#fff', 'right');
  for (let i = 0; i < 2; i++) for (const [f, x] of [[a, 30 + i * 22], [b, W - 30 - i * 22]]) { ctx.fillStyle = f.wins > i ? f.def.paints[0] : 'rgba(0,0,0,.4)'; ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 8, 94, 8, 0, 7); ctx.fill(); ctx.stroke(); }
  if (G.run) txt('SCORE ' + (G.run.score + Math.round(a.score * baseLevel())), 480, 90, 20, '#f4d03f');
  meter(28, 506, a, 1); meter(W - 28 - 240 - 60, 506, b, -1);
}
function bar(x, y, w, f, dir) {
  ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 4, y - 4, w + 8, 30); ctx.fillStyle = '#5a1a1a'; ctx.fillRect(x, y, w, 22);
  const sh = w * Math.max(0, f.shown) / 100, hp = w * f.hp / 100;
  ctx.fillStyle = '#e84a3a'; ctx.fillRect(dir > 0 ? x + w - sh : x, y, sh, 22);
  const g = ctx.createLinearGradient(0, y, 0, y + 22); g.addColorStop(0, '#fbe27a'); g.addColorStop(1, '#e0a62a'); ctx.fillStyle = g; ctx.fillRect(dir > 0 ? x + w - hp : x, y, hp, 22);
  ctx.strokeStyle = '#d8b04f'; ctx.lineWidth = 2; ctx.strokeRect(x - 4, y - 4, w + 8, 30);
}
function meter(x, y, f, dir) {
  const w = 240, full = f.meter >= 100;
  ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 3, y - 3, w + 6, 20);
  const m = w * f.meter / 100, g = ctx.createLinearGradient(x, 0, x + w, 0); f.def.paints.forEach((p, i, a) => g.addColorStop(i / (a.length - 1), p));
  ctx.fillStyle = g; ctx.fillRect(dir > 0 ? x : x + w - m, y, m, 14);
  const classic = Store.settings.controls === 'classic';
  const key = f.cpu ? '' : classic ? ' (↓↘→ + KICK)' : (f.i === 0 ? ' (T)' : " (')");
  if (full && frame % 40 < 28) txt('SUPER READY' + key, dir > 0 ? x + w + 10 : x - 10, y + 7, 18, '#fff', dir > 0 ? 'left' : 'right');
  else txt('PAINT', dir > 0 ? x + w + 10 : x - 10, y + 7, 16, '#d8b04f', dir > 0 ? 'left' : 'right');
}

/* ---------- after a match ---------- */
const resultItems = () => G.run
  ? [{ label: 'NEXT FIGHT', fn: preFight }, { label: 'QUIT TO MENU', fn: () => { G.run = null; goto('title'); } }]
  : [{ label: 'REMATCH', fn: startVersus }, { label: 'CHANGE ARTISTS', fn: toSelect }, { label: 'MAIN MENU', fn: () => goto('title') }];
SCREENS.result = {
  tick() { const n = menuTick(resultItems(), true); if (n.back) goto('title'); },
  draw() {
    const { w, pts, fact } = G.last;
    dim(w.def.id, 0.55, !!w.def.shadow);
    drawFighter(ctx, w.def, 230, 470, 1, 'win', frame, 2.1);
    txt(w.def.short.toUpperCase() + ' WINS!', 630, 70, 72, '#f4d03f');
    const who = w.cpu ? 'The computer takes the match' : G.players === 2 && !G.run ? `Player ${w.i + 1} takes the match` : 'You win the match!';
    txt(who + (w.cpu ? '' : `  ·  +${pts} points`), 630, 124, 20, '#fff', 'center', true);
    ctx.fillStyle = '#f4ecd8'; rr(ctx, 410, 160, 440, 200, 8); ctx.fill(); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#4a2e18'; ctx.font = '26px Bangers, Impact, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('ARTIST FACT: ' + w.def.name.toUpperCase(), 432, 192);
    wrap(fact, 432, 232, 396, 26, 19, '#2a1a10');
    if (G.run) txt(`SCORE ${G.run.score}  ·  NEXT: ${rivalDef().short.toUpperCase()}`, 630, 388, 24, '#fff');
    const items = resultItems(), bw = 200, gap = 14, tot = items.length * bw + (items.length - 1) * gap;
    items.forEach((it, i) => button(630 - tot / 2 + i * (bw + gap), 420, bw, 46, it.label, () => { G.mi = i; SFX.ok(); it.fn(); }, G.mi === i, 22));
  }
};
SCREENS.runover = {
  tick() {
    const n = nav();
    if (n.ok || (click && !click.used)) {
      const label = MODE_NAME[G.mode];
      if (Store.qualifies(G.run.score)) enterInitials(G.run.score, G.run.me, label, () => goto('scores'));
      else { G.lastEntry = null; goto('scores'); }
    }
  },
  draw() {
    const me = G.run.me;
    dim(me.id, G.endWon ? 0.4 : 0.7, !G.endWon);
    drawFighter(ctx, me, 480, 380, 1, G.endWon ? 'win' : 'ko', frame, 1.6);
    txt(G.endWon ? 'CHAMPION OF COLOR!' : 'GAME OVER', 480, 90, 80, G.endWon ? '#f4d03f' : '#e84a3a');
    txt('FINAL SCORE ' + G.run.score, 480, 170, 44, '#fff');
    txt(Store.qualifies(G.run.score) ? 'New high score! Press Enter or tap to sign your initials' : 'Press Enter or tap to see the high scores', 480, 470, 18, '#fff', 'center', true);
  }
};

/* ---------- initials ---------- */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function iniSave() {
  const I = G.ini, entry = { name: I.L.join(''), score: I.score, artist: I.def.short, mode: I.modeLabel, date: today() };
  Store.addScore(entry); G.lastEntry = entry; SFX.ok(); I.after();
}
function iniType(ch) { const I = G.ini; I.L[I.pos] = ch; if (I.pos < 2) I.pos++; SFX.sel(); }
SCREENS.initials = {
  tick() {
    const I = G.ini;
    for (const ch of typed) iniType(ch);
    const up = anyE('ArrowUp', 'Pad0Up', 'Pad1Up'), down = anyE('ArrowDown', 'Pad0Down', 'Pad1Down');
    if (up || down) { const i = ABC.indexOf(I.L[I.pos]); I.L[I.pos] = ABC[(i + (up ? 1 : 25)) % 26]; SFX.sel(); }
    if (anyE('ArrowLeft', 'Pad0Left', 'Pad1Left')) I.pos = Math.max(0, I.pos - 1);
    if (anyE('ArrowRight', 'Pad0Right', 'Pad1Right')) I.pos = Math.min(2, I.pos + 1);
    if (anyE('Backspace')) I.pos = Math.max(0, I.pos - 1);
    if (anyE('Enter', 'Pad0A', 'Pad1A', 'Pad0Start', 'Pad1Start')) { if (I.pos < 2 && typed.length === 0) I.pos++; else iniSave(); }
  },
  draw() {
    const I = G.ini;
    dim(I.def.id, 0.7);
    txt('NEW HIGH SCORE!', 480, 56, 64, '#f4d03f'); txt(String(I.score) + ' POINTS  ·  ' + I.def.short.toUpperCase(), 480, 108, 28, '#fff');
    txt('Type your initials, or use the arrows and tap the letters', 480, 140, 16, '#fff', 'center', true);
    for (let k = 0; k < 3; k++) {
      const x = 360 + k * 90, on = I.pos === k;
      ctx.fillStyle = on ? '#d8283c' : '#f4ecd8'; rr(ctx, x - 34, 166, 68, 84, 10); ctx.fill(); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = '64px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = on ? '#fff' : '#2a1a10'; ctx.fillText(I.L[k], x, 212);
      btns.push({ x: x - 34, y: 166, w: 68, h: 84, fn: () => { I.pos = k; } });
    }
    for (let k = 0; k < 26; k++) { const x = 84 + (k % 13) * 62, y = 280 + (k / 13 | 0) * 58; button(x, y, 54, 48, ABC[k], () => iniType(ABC[k]), false, 26); }
    button(300, 410, 160, 48, 'DELETE', () => { I.pos = Math.max(0, I.pos - 1); }, false, 22);
    button(500, 410, 160, 48, 'DONE', iniSave, true, 24);
  }
};

/* ---------- high scores ---------- */
SCREENS.scores = {
  tick() { const n = nav(); if (n.ok || n.back) goto('title'); },
  draw() {
    dim('monet', 0.7);
    txt('HIGH SCORES', 480, 50, 64, '#f4d03f');
    const s = Store.scores;
    ctx.fillStyle = 'rgba(10,5,10,.7)'; rr(ctx, 130, 90, 700, 360, 12); ctx.fill();
    const cols = [[170, 'RANK', 'left'], [260, 'NAME', 'left'], [500, 'SCORE', 'right'], [540, 'ARTIST', 'left'], [680, 'MODE', 'left']];
    for (const [x, h, al] of cols) txt(h, x, 116, 20, '#d8b04f', al);
    if (!s.length) txt('No scores yet. Win a fight to set one!', 480, 260, 24, '#fff');
    s.forEach((e, i) => {
      const y = 150 + i * 30, hl = G.lastEntry && e.name === G.lastEntry.name && e.score === G.lastEntry.score && e.date === G.lastEntry.date;
      const col = hl ? '#f4d03f' : '#fff';
      txt(String(i + 1), 170, y, 22, col, 'left'); txt(String(e.name), 260, y, 22, col, 'left'); txt(String(e.score), 500, y, 22, col, 'right');
      txt(String(e.artist), 540, y, 22, col, 'left'); txt(String(e.mode), 680, y, 22, col, 'left');
    });
    txt('Scores are saved in this browser on this device.', 480, 470, 14, '#cbbfa8', 'center', true);
    button(380, 488, 200, 42, 'MAIN MENU', () => goto('title'), true, 22);
  }
};

/* ---------- settings ---------- */
function leaveSettings() { if (G.settingsFrom === 'pause') { G.screen = 'fight'; G.pause = true; G.mi = 1; Music.play(G.f[1].def.shadow ? 'boss' : 'fight'); } else goto('title'); }
SCREENS.settings = {
  tick() {
    const n = nav(), rows = SETTING_DEFS.length + 1;
    if (n.up) { G.mi = (G.mi + rows - 1) % rows; SFX.sel(); }
    if (n.down) { G.mi = (G.mi + 1) % rows; SFX.sel(); }
    if (G.mi < SETTING_DEFS.length) { const key = SETTING_DEFS[G.mi].key; if (n.left) { Store.cycle(key, -1); SFX.sel(); } if (n.right || n.ok) { Store.cycle(key, 1); SFX.sel(); } }
    else if (n.ok) leaveSettings();
    if (n.back) leaveSettings();
  },
  draw() {
    dim('kahlo', 0.75);
    txt('SETTINGS', 480, 50, 64, '#f4d03f');
    SETTING_DEFS.forEach((d, i) => {
      const y = 96 + i * 56, on = G.mi === i;
      ctx.fillStyle = on ? 'rgba(216,40,60,.9)' : 'rgba(20,10,20,.78)'; rr(ctx, 170, y, 620, 46, 12); ctx.fill(); ctx.strokeStyle = on ? '#fff' : '#d8b04f'; ctx.lineWidth = 2; ctx.stroke();
      txt(d.label, 196, y + 24, 18, '#fff', 'left', true);
      txt('‹  ' + Store.valueName(d.key) + '  ›', 764, y + 25, 24, '#f4d03f', 'right');
      btns.push({ x: 170, y, w: 620, h: 46, fn: () => { G.mi = i; Store.cycle(d.key, 1); SFX.sel(); } });
    });
    const hint = Store.settings.controls === 'classic'
      ? 'Classic: special is down, down-forward, forward + punch. Super is the same motion + kick.'
      : 'Simple: special has its own button. The combo motions still work too.';
    txt(hint, 480, 440, 14, '#fff', 'center', true);
    button(380, 468, 200, 46, 'BACK', leaveSettings, G.mi === SETTING_DEFS.length, 24);
  }
};

/* ---------- main loop ---------- */
const touchBox = document.getElementById('touch');
let last = performance.now(), acc = 0;
function loop(now) {
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60; }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); btns = [];
  SCREENS[G.screen].draw();
  const showTouch = touchWanted() && G.screen === 'fight' && !G.pause;
  if (touchBox.hidden === showTouch) touchBox.hidden = !showTouch;
  requestAnimationFrame(loop);
}
setupTouch();
loadSprites();
Music.play('menu');
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ sel: G.sel, mode: G.mode, players: G.players }));
const boot = d => {
  if (d && Array.isArray(d.sel) && d.sel.every(k => k >= 0 && k < GRID.length)) { G.sel = d.sel; G.mode = d.mode || 'versus'; G.players = d.players || 1; }
  cv.focus({ preventScroll: true }); requestAnimationFrame(loop);
};
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
