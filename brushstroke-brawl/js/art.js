/* Brushstroke Brawl: everything drawn in code (paintings, fighters, stages) */
'use strict';

const W = 960, H = 540, FLOOR = 460, OUT = '#1a1420';

const rng = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const pk = (r, a) => a[Math.floor(r() * a.length)];
const pick = a => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function shade(hex, k = 0.72) { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

/* ---------- small shapes ---------- */
function drawClock(c, x, y, s, melt) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#e8c860'; c.strokeStyle = OUT; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-26, -14); c.bezierCurveTo(-26, -32, 26, -32, 26, -14);
  c.bezierCurveTo(26, 0, 18, 8 + 20 * melt, 10, 14 + 26 * melt);
  c.bezierCurveTo(4, 22 + 30 * melt, -2, 22 + 30 * melt, -6, 10 + 16 * melt);
  c.bezierCurveTo(-16, 4, -26, 2, -26, -14); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f6f0dc'; c.beginPath(); c.ellipse(0, -12, 19, 13, 0, 0, 7); c.fill();
  c.strokeStyle = '#5a4a2a'; c.lineWidth = 1.5;
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; c.beginPath(); c.moveTo(Math.cos(a) * 15, -12 + Math.sin(a) * 10); c.lineTo(Math.cos(a) * 18, -12 + Math.sin(a) * 12); c.stroke(); }
  c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -12); c.lineTo(8, -18); c.moveTo(0, -12); c.lineTo(-3, -3 + 6 * melt); c.stroke();
  c.restore();
}
function flower(c, x, y, r, col) {
  c.fillStyle = col;
  for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, 7); c.fill(); }
  c.fillStyle = '#f8d34a'; c.beginPath(); c.arc(x, y, r * 0.6, 0, 7); c.fill();
}
function sunflower(c, x, y, r) {
  c.fillStyle = '#f2b820';
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; c.beginPath(); c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.55, r * 0.2, a, 0, 7); c.fill(); }
  c.fillStyle = '#6a4a1a'; c.beginPath(); c.arc(x, y, r * 0.7, 0, 7); c.fill();
  c.fillStyle = '#8a6a2a'; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(x + Math.cos(k) * r * 0.35, y + Math.sin(k) * r * 0.35, 2, 0, 7); c.fill(); }
}

/* ---------- paintings ---------- */
const PAINT = {
  vangogh(c, w, h, r) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1c4a'); g.addColorStop(1, '#24478c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.lineCap = 'round';
    for (let i = 0; i < 2200; i++) { const x = r() * w, y = r() * h * 0.8, a = Math.sin(x * 0.008 + y * 0.004) * 1.6 + Math.cos(y * 0.012) * 1.2, l = 8 + r() * 14; c.strokeStyle = pk(r, ['#3b6bc4', '#5b8fd6', '#2a4c9a', '#8fb6e0', '#1c356e', '#c8dcef']); c.lineWidth = 3 + r() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (const [sx, sy, R] of [[w * 0.42, h * 0.3, 120], [w * 0.64, h * 0.24, 70]]) for (let k = 0; k < 260; k++) { const a = k * 0.11, rad = R * (k / 260); c.strokeStyle = k % 4 ? '#a9c6ea' : '#f0e6a0'; c.lineWidth = 4; c.beginPath(); c.arc(sx, sy, rad + 6, a, a + 0.35); c.stroke(); }
    for (let i = 0; i < 11; i++) { const x = r() * w, y = r() * h * 0.5, R = 10 + r() * 16; for (let k = 4; k > 0; k--) { c.globalAlpha = 0.25 + 0.18 * (4 - k); c.fillStyle = k % 2 ? '#f4d54a' : '#fff6c0'; c.beginPath(); c.arc(x, y, R * k / 2.2, 0, 7); c.fill(); } c.globalAlpha = 1; }
    for (let k = 5; k > 0; k--) { c.fillStyle = k % 2 ? '#f6c93c' : '#fbe58a'; c.beginPath(); c.arc(w * 0.87, h * 0.15, 12 * k, 0, 7); c.fill(); }
    c.fillStyle = '#1a2d5a'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 40) c.lineTo(x, h * 0.76 + Math.sin(x * 0.01) * 18); c.lineTo(w, h); c.fill();
    c.fillStyle = '#2b3550'; c.beginPath(); c.moveTo(w * 0.55 - 10, h * 0.8); c.lineTo(w * 0.55, h * 0.6); c.lineTo(w * 0.55 + 10, h * 0.8); c.fill();
    for (let i = 0; i < 26; i++) { const x = w * 0.25 + r() * w * 0.7, y = h * 0.8 + r() * h * 0.1; c.fillStyle = '#2b3550'; c.fillRect(x, y, 20, 15); c.fillStyle = '#f4d03f'; c.fillRect(x + 6, y + 5, 5, 5); }
    c.fillStyle = '#0f2a1a'; c.beginPath(); c.moveTo(w * 0.06, h); c.bezierCurveTo(w * 0.04, h * 0.6, w * 0.12, h * 0.3, w * 0.15, h * 0.06); c.bezierCurveTo(w * 0.18, h * 0.35, w * 0.24, h * 0.6, w * 0.22, h); c.fill();
    c.strokeStyle = '#22502f'; c.lineWidth = 4; for (let i = 0; i < 70; i++) { const y = h * 0.1 + r() * h * 0.9, x = w * 0.1 + r() * w * 0.1 * (y / h); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 12, x + 2, y - 24); c.stroke(); }
  },
  picasso(c, w, h, r) {
    c.fillStyle = '#b89a6a'; c.fillRect(0, 0, w, h); const P = ['#8a6a44', '#c4a574', '#5e6b73', '#2f3e4e', '#d9c7a0', '#a0522d', '#6f7f5f', '#3c3a34'];
    for (let i = 0; i < 110; i++) { const x = r() * w, y = r() * h, s = 40 + r() * 150, n = 3 + (r() * 2 | 0); c.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r(); c.lineTo(x + Math.cos(a) * s * (0.5 + r() * 0.5), y + Math.sin(a) * s * (0.5 + r() * 0.5)); } c.closePath(); c.globalAlpha = 0.85; c.fillStyle = pk(r, P); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#2a2018'; c.lineWidth = 2; c.stroke(); }
    const fx = w * 0.5, fy = h * 0.48; c.fillStyle = '#d9c7a0'; c.beginPath(); c.moveTo(fx - 90, fy - 120); c.lineTo(fx + 60, fy - 140); c.lineTo(fx + 110, fy + 40); c.lineTo(fx - 20, fy + 140); c.lineTo(fx - 110, fy + 20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8a6a44'; c.beginPath(); c.moveTo(fx, fy - 138); c.lineTo(fx + 110, fy + 40); c.lineTo(fx - 20, fy + 140); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f2efe6'; c.beginPath(); c.ellipse(fx - 40, fy - 30, 26, 14, -0.2, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1d2a44'; c.beginPath(); c.arc(fx - 40, fy - 30, 8, 0, 7); c.fill();
    c.fillStyle = '#f2efe6'; c.beginPath(); c.moveTo(fx + 40, fy - 50); c.lineTo(fx + 70, fy - 35); c.lineTo(fx + 40, fy - 22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#a0522d'; c.beginPath(); c.moveTo(fx - 5, fy - 40); c.lineTo(fx + 30, fy + 30); c.lineTo(fx - 5, fy + 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(fx - 30, fy + 70); c.lineTo(fx + 20, fy + 60); c.lineTo(fx - 10, fy + 84); c.closePath(); c.fill(); c.stroke();
  },
  kahlo(c, w, h, r) {
    c.fillStyle = '#244f2e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, s = 30 + r() * 60, a = r() * 6.28; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = pk(r, ['#2f7a3a', '#3fa35a', '#1f5a2a', '#5cb870', '#2a6b45']); c.beginPath(); c.ellipse(0, 0, s, s * 0.38, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,40,20,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke(); c.restore(); }
    for (let i = 0; i < 40; i++) flower(c, r() * w, r() * h, 6 + r() * 10, pk(r, ['#d8283c', '#e85a9a', '#f0a030', '#f4f0e0']));
    for (let i = 0; i < 10; i++) { const x = r() * w, y = r() * h; c.fillStyle = '#f6c93c'; c.beginPath(); c.ellipse(x - 7, y, 8, 12, -0.5, 0, 7); c.ellipse(x + 7, y, 8, 12, 0.5, 0, 7); c.fill(); c.fillStyle = OUT; c.fillRect(x - 1, y - 8, 2, 16); }
    c.fillStyle = '#e8d8b0'; c.beginPath(); c.ellipse(w * 0.5, h * 0.48, 110, 140, 0, 0, 7); c.fill(); c.strokeStyle = '#8a3020'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#d9a27a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.46, 52, 66, 0, 0, 7); c.fill(); c.fillStyle = '#1a1214'; c.beginPath(); c.ellipse(w * 0.5, h * 0.35, 60, 36, 0, Math.PI, 0); c.fill();
    c.strokeStyle = '#1a1214'; c.lineWidth = 5; c.beginPath(); c.moveTo(w * 0.5 - 30, h * 0.43); c.quadraticCurveTo(w * 0.5, h * 0.405, w * 0.5 + 30, h * 0.43); c.stroke();
    c.fillStyle = '#1a1214'; c.beginPath(); c.arc(w * 0.5 - 16, h * 0.455, 4, 0, 7); c.arc(w * 0.5 + 16, h * 0.455, 4, 0, 7); c.fill(); c.fillStyle = '#b8323a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.53, 10, 4, 0, 0, 7); c.fill();
    for (const [a, b, cl] of [[-36, -70, '#d8283c'], [0, -82, '#f0a030'], [36, -70, '#e85a9a']]) flower(c, w * 0.5 + a, h * 0.46 + b, 12, cl);
    c.fillStyle = '#c8283c'; c.beginPath(); c.moveTo(w * 0.5 - 80, h * 0.48 + 130); c.quadraticCurveTo(w * 0.5, h * 0.48 + 40, w * 0.5 + 80, h * 0.48 + 130); c.fill();
  },
  monet(c, w, h, r) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fa9b8'); g.addColorStop(1, '#2f5d63'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) { c.fillStyle = pk(r, ['#9ab8e0', '#6f9fb0', '#4f7f86', '#b9cfe0', '#c7b8e0', '#e8eef0', '#5f8f7a']); c.globalAlpha = 0.7; c.fillRect(r() * w, r() * h, 6 + r() * 12, 2 + r() * 3); }
    c.globalAlpha = 0.55; for (let i = 0; i < 120; i++) { const x = r() * w; c.fillStyle = pk(r, ['#3f6f4a', '#2f5a3a', '#7a9a5a']); c.fillRect(x, 0, 3 + r() * 4, h * 0.2 + r() * h * 0.35); } c.globalAlpha = 1;
    for (let i = 0; i < 46; i++) { const x = r() * w, y = h * 0.3 + r() * h * 0.7, s = 14 + r() * 24; c.fillStyle = pk(r, ['#4f9a5a', '#3f8a4f', '#6fb070', '#2f7a45']); c.beginPath(); c.ellipse(x, y, s, s * 0.4, 0, 0.25, 6.1); c.lineTo(x, y); c.fill(); if (r() < 0.45) for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#f0a8c8' : '#fbe0ec'; c.beginPath(); c.ellipse(x + 4 + Math.cos(k) * 4, y - 4 + Math.sin(k) * 2, 5, 2.5, k, 0, 7); c.fill(); } }
    c.strokeStyle = '#9ab06a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, h * 0.18); c.bezierCurveTo(w * 0.3, h * 0.02, w * 0.7, h * 0.02, w, h * 0.18); c.stroke(); c.strokeStyle = '#5a7a4a'; c.lineWidth = 3; c.stroke();
  },
  pollock(c, w, h, r) {
    c.fillStyle = '#e9e0c9'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const col of ['#8a7a5a', '#1a1a1a', '#f8f8f8', '#c9a14a', '#5a9cb0', '#c0392b', '#1a1a1a']) {
      for (let i = 0; i < 22; i++) { let x = r() * w, y = r() * h; c.strokeStyle = col; c.lineWidth = 1 + r() * 4; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 8; k++) { const nx = x + (r() - 0.5) * 260, ny = y + (r() - 0.5) * 200; c.quadraticCurveTo(x + (r() - 0.5) * 200, y + (r() - 0.5) * 200, nx, ny); x = nx; y = ny; } c.stroke(); }
      c.fillStyle = col; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); c.fill(); }
    }
  },
  dali(c, w, h, r) {
    const g = c.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, '#2e5f9e'); g.addColorStop(0.7, '#8fb3c8'); g.addColorStop(1, '#f0d9a0'); c.fillStyle = g; c.fillRect(0, 0, w, h * 0.62);
    c.fillStyle = '#4f86a8'; c.fillRect(0, h * 0.6, w, h * 0.05); const g2 = c.createLinearGradient(0, h * 0.62, 0, h); g2.addColorStop(0, '#a8763e'); g2.addColorStop(1, '#5a3820'); c.fillStyle = g2; c.fillRect(0, h * 0.64, w, h * 0.36);
    c.fillStyle = '#c8904a'; c.beginPath(); c.moveTo(w * 0.72, h * 0.64); c.lineTo(w * 0.8, h * 0.38); c.lineTo(w * 0.9, h * 0.36); c.lineTo(w, h * 0.42); c.lineTo(w, h * 0.64); c.fill(); c.fillStyle = '#8a5a2a'; c.beginPath(); c.moveTo(w * 0.8, h * 0.38); c.lineTo(w * 0.84, h * 0.64); c.lineTo(w * 0.72, h * 0.64); c.fill();
    c.fillStyle = '#6b4423'; c.fillRect(w * 0.06, h * 0.62, w * 0.26, h * 0.12); c.fillStyle = '#8a5a32'; c.fillRect(w * 0.06, h * 0.6, w * 0.26, h * 0.03);
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.2, h * 0.6); c.lineTo(w * 0.2, h * 0.38); c.lineTo(w * 0.32, h * 0.3); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.2, h * 0.45); c.lineTo(w * 0.14, h * 0.36); c.stroke();
    drawClock(c, w * 0.3, h * 0.32, 1.8, 1.2); drawClock(c, w * 0.2, h * 0.6, 1.6, 1.4); drawClock(c, w * 0.55, h * 0.74, 2, 0.8);
    c.fillStyle = '#d9c7a0'; c.beginPath(); c.moveTo(w * 0.42, h * 0.8); c.bezierCurveTo(w * 0.46, h * 0.7, w * 0.6, h * 0.7, w * 0.68, h * 0.82); c.bezierCurveTo(w * 0.6, h * 0.86, w * 0.5, h * 0.88, w * 0.42, h * 0.8); c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.5, h * 0.79); c.quadraticCurveTo(w * 0.53, h * 0.82, w * 0.57, h * 0.79); c.stroke();
    c.fillStyle = '#c0582a'; c.beginPath(); c.arc(w * 0.12, h * 0.58, 12, 0, 7); c.fill();
  },
  sunflowers(c, w, h, r) {
    c.fillStyle = '#e8c24a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9a830'; c.fillRect(0, h * 0.7, w, h * 0.3);
    c.fillStyle = '#e0b040'; c.beginPath(); c.moveTo(w * 0.36, h * 0.62); c.lineTo(w * 0.64, h * 0.62); c.lineTo(w * 0.6, h * 0.92); c.lineTo(w * 0.4, h * 0.92); c.closePath(); c.fill(); c.strokeStyle = '#8a5a1a'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = '#2f6a2a'; c.lineWidth = 6;
    const heads = [[0.5, 0.2], [0.34, 0.3], [0.66, 0.28], [0.42, 0.44], [0.6, 0.46], [0.28, 0.5], [0.72, 0.52]];
    for (const [x, y] of heads) { c.beginPath(); c.moveTo(w * 0.5, h * 0.64); c.quadraticCurveTo(w * (x + 0.5) / 2, h * (y + 0.7) / 2, w * x, h * y); c.stroke(); }
    for (const [x, y] of heads) sunflower(c, w * x, h * y, 34 + r() * 14);
  }
};
const PC = {};
function painting(id, gray = false) {
  const key = id + (gray ? ':g' : '');
  if (!PC[key]) {
    const p = mk(W, H), c = p.getContext('2d');
    if (gray) {
      c.drawImage(painting(id), 0, 0);
      const d = c.getImageData(0, 0, W, H), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const v = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * 0.8; a[i] = v * 0.95; a[i + 1] = v * 0.9; a[i + 2] = v * 1.05; }
      c.putImageData(d, 0, 0);
    } else PAINT[id](c, W, H, rng(id.length * 7919 + id.charCodeAt(0) * 31));
    PC[key] = p;
  }
  return PC[key];
}

/* ---------- fighters ---------- */
function limb(c, pts, col, w) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = OUT; c.lineWidth = w + 5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
const knee = (a, b, bend) => [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2];
const TORSO = {
  vangogh(c, x, y, w, h) { c.strokeStyle = '#5b8fd6'; c.lineWidth = 2.5; for (let i = 0; i < 14; i++) { const px = x + ((i * 13) % w), py = y + ((i * 23) % h); c.beginPath(); c.arc(px, py, 5, 0, 2.2); c.stroke(); } },
  picasso(c, x, y, w, h) { c.fillStyle = '#1d2a55'; for (let yy = y + 4; yy < y + h; yy += 9) c.fillRect(x, yy, w, 4); },
  kahlo(c, x, y, w, h) { c.strokeStyle = '#f0a030'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + i * w / 8, y + h * 0.35 + (i % 2 ? 6 : 0)); c.stroke(); c.strokeStyle = '#2f9a5a'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + i * w / 8, y + h * 0.55 + (i % 2 ? 6 : 0)); c.stroke(); },
  monet(c, x, y, w, h) { c.fillStyle = '#f4f0e0'; c.fillRect(x + w * 0.55, y, 6, h); c.fillStyle = '#e8a3c0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + w * 0.45, y + 14 + i * 14, 2.5, 0, 7); c.fill(); } },
  pollock(c, x, y) { const s = [['#f2f2f2', 6, 10], ['#c0392b', 28, 20], ['#f4d03f', 14, 34], ['#1a1a1a', 30, 44], ['#f2f2f2', 10, 48]]; for (const [cl, px, py] of s) { c.fillStyle = cl; c.beginPath(); c.arc(x + px, y + py, 3.5, 0, 7); c.arc(x + px + 5, y + py + 3, 1.8, 0, 7); c.fill(); } },
  dali(c, x, y, w, h) { c.fillStyle = '#e0b040'; c.fillRect(x + w * 0.5 - 2, y, 4, h); }
};
const FEAT = {
  vangogh(c, hx, hy) { c.lineWidth = 2; c.strokeStyle = OUT; c.fillStyle = '#d9692a'; c.beginPath(); c.moveTo(hx - 12, hy + 2); c.quadraticCurveTo(hx - 6, hy + 24, hx + 8, hy + 22); c.quadraticCurveTo(hx + 18, hy + 18, hx + 17, hy + 4); c.quadraticCurveTo(hx + 4, hy + 10, hx - 12, hy + 2); c.fill(); c.stroke(); c.beginPath(); c.arc(hx - 4, hy - 2, 15, Math.PI * 0.6, Math.PI * 1.4); c.fill();
    c.fillStyle = '#e9c75a'; c.beginPath(); c.ellipse(hx, hy - 12, 30, 6, -0.05, 0, 7); c.fill(); c.stroke(); rr(c, hx - 14, hy - 31, 28, 20, 6); c.fill(); c.stroke(); c.fillStyle = '#2f5fb3'; c.fillRect(hx - 13, hy - 17, 26, 4); },
  picasso(c, hx, hy) { c.fillStyle = '#111'; c.beginPath(); c.arc(hx + 9, hy - 3, 4.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 10, hy - 4, 1.5, 0, 7); c.fill(); c.fillStyle = '#9a9a9a'; c.beginPath(); c.arc(hx - 8, hy + 1, 9, Math.PI * 0.5, Math.PI * 1.2); c.fill(); },
  kahlo(c, hx, hy) { c.fillStyle = '#1a1214'; c.beginPath(); c.arc(hx - 2, hy - 2, 18, Math.PI * 0.78, Math.PI * 1.95); c.fill(); c.beginPath(); c.arc(hx - 8, hy - 16, 9, 0, 7); c.fill(); for (const [a, b, cl] of [[-16, -20, '#d8283c'], [-3, -25, '#f0a030'], [9, -21, '#e85a9a']]) flower(c, hx + a, hy + b, 4.5, cl);
    c.strokeStyle = '#1a1214'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + 2, hy - 8); c.quadraticCurveTo(hx + 10, hy - 12, hx + 18, hy - 8); c.stroke(); c.fillStyle = '#b8323a'; c.beginPath(); c.ellipse(hx + 12, hy + 8, 4, 2, 0, 0, 7); c.fill(); c.fillStyle = '#e0b040'; c.beginPath(); c.arc(hx - 2, hy + 8, 2.5, 0, 7); c.fill(); },
  monet(c, hx, hy) { c.lineWidth = 2; c.strokeStyle = OUT; c.fillStyle = '#eeeeea'; c.beginPath(); c.moveTo(hx - 12, hy); c.quadraticCurveTo(hx - 8, hy + 30, hx + 6, hy + 30); c.quadraticCurveTo(hx + 20, hy + 22, hx + 18, hy + 2); c.quadraticCurveTo(hx + 4, hy + 10, hx - 12, hy); c.fill(); c.stroke(); c.strokeStyle = '#b8b8b0'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(hx - 4 + i * 5, hy + 10); c.lineTo(hx - 3 + i * 5, hy + 24); c.stroke(); }
    c.fillStyle = '#4a4a52'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.ellipse(hx, hy - 13, 25, 5, 0, 0, 7); c.fill(); c.stroke(); rr(c, hx - 13, hy - 30, 26, 18, 7); c.fill(); c.stroke(); },
  pollock(c, hx, hy) { c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(hx - 2, hy - 2, 17.5, Math.PI * 0.85, Math.PI * 1.45); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(hx + 4, hy - 12, 2.5, 0, 7); c.fill(); },
  dali(c, hx, hy) { c.fillStyle = '#111'; c.beginPath(); c.arc(hx - 1, hy - 3, 18, Math.PI * 0.9, Math.PI * 1.9); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 9, hy - 4, 5.5, 0, 7); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(hx + 10, hy - 4, 2.2, 0, 7); c.fill();
    c.strokeStyle = '#111'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(hx + 13, hy + 5); c.quadraticCurveTo(hx + 25, hy + 4, hx + 25, hy - 14); c.moveTo(hx + 13, hy + 5); c.quadraticCurveTo(hx + 2, hy + 3, hx + 3, hy - 12); c.stroke(); }
};

/* pose: idle walk jump crouch punch kick special block hit ko win super */
function drawFighter(c, d, x, y, face, pose, t, s = 1, o = {}) {
  c.save(); c.translate(x, y); c.scale(face * s, s);
  if (d.shadow && 'filter' in c) c.filter = 'grayscale(1) brightness(0.6) contrast(1.3)';
  if (pose === 'ko') { const k = o.k ?? 1; c.translate(0, -14 * k); c.rotate(-Math.PI / 2 * k); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  const cr = pose === 'crouch' ? 30 : 0, bob = (pose === 'idle' || pose === 'win') ? Math.sin(t * 0.12) * 2 : 0;
  const hip = [2, -58 + cr + bob], sh = [4, -106 + cr + bob], hd = [8, -128 + cr + bob];
  let fF = [16, 0], fB = [-12, 0], bF = 10, bB = 10;
  if (pose === 'walk') { const w = Math.sin(t * 0.28) * 16; fF = [6 + w, 0]; fB = [-2 - w, 0]; }
  else if (pose === 'jump') { fF = [20, -26]; fB = [-14, -20]; bF = 16; bB = 12; }
  else if (pose === 'kick') { fF = [80, -52]; bF = 0; }
  else if (pose === 'crouch') { fF = [26, 0]; fB = [-22, 0]; bF = 18; bB = 14; }
  else if (pose === 'hit') { fF = [10, 0]; fB = [-20, 0]; }
  let hF = [22, -76 + cr + bob], eF = [14, -88 + cr + bob], hB = [-8, -78 + cr + bob], eB = [-6, -90 + cr + bob];
  switch (pose) {
    case 'punch': hF = [68, -104]; eF = [38, -106]; break;
    case 'kick': hF = [-24, -92]; eF = [-10, -100]; hB = [24, -110]; eB = [18, -96]; break;
    case 'special': hF = [54, -98]; eF = [30, -100]; hB = [48, -86]; eB = [24, -90]; break;
    case 'block': hF = [30, -124 + cr]; eF = [28, -98 + cr]; hB = [24, -114 + cr]; eB = [20, -92 + cr]; break;
    case 'hit': hF = [-14, -84]; eF = [-2, -96]; hB = [-26, -96]; eB = [-14, -104]; break;
    case 'jump': hF = [26, -120]; eF = [20, -104]; break;
    case 'win': case 'super': hF = [20, -170]; eF = [18, -140]; hB = [-16, -166]; eB = [-14, -138]; break;
    case 'walk': { const w = Math.sin(t * 0.28) * 10; hF = [18 - w, -76]; hB = [-6 + w, -78]; break; }
  }
  if (pose === 'hit') c.rotate(-0.12);
  if (d.id === 'dali') { c.fillStyle = '#4a1d50'; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, sh[1]); c.lineTo(-44 + Math.sin(t * 0.15) * 6, -14 + cr); c.lineTo(4, hip[1] + 16); c.closePath(); c.fill(); c.stroke(); }
  limb(c, [sh, eB, hB], shade(d.col), 11);
  limb(c, [hip, knee(hip, fB, bB), fB], shade(d.pants), 13);
  limb(c, [hip, knee(hip, fF, bF), fF], d.pants, 13);
  c.fillStyle = OUT; for (const f of [fB, fF]) { c.beginPath(); c.ellipse(f[0] + 5, f[1] - 2, 10, 5, 0, 0, 7); c.fill(); }
  const tx = -18, ty = sh[1] - 6, tw = 40, th = hip[1] - sh[1] + 14;
  c.fillStyle = d.col; c.strokeStyle = OUT; c.lineWidth = 4; rr(c, tx, ty, tw, th, 12); c.fill();
  c.save(); c.clip(); TORSO[d.id]?.(c, tx, ty, tw, th); c.restore(); rr(c, tx, ty, tw, th, 12); c.stroke();
  if (d.id === 'kahlo') { c.fillStyle = d.pants; c.beginPath(); c.moveTo(tx + 2, hip[1] - 4); c.lineTo(tx + tw - 2, hip[1] - 4); c.lineTo(tx + tw + 14, pose === 'kick' ? -34 : -16 + cr * 0.4); c.lineTo(tx - 16, -16 + cr * 0.4); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#d8283c'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 12, -24 + cr * 0.4); c.lineTo(tx + tw + 10, -24 + cr * 0.4); c.stroke(); }
  limb(c, [sh, eF, hF], d.col, 11);
  c.fillStyle = d.skin; c.strokeStyle = OUT; c.lineWidth = 2.5; for (const p of [hB, hF]) { c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); c.stroke(); }
  if (pose === 'idle' || pose === 'walk' || pose === 'punch' || pose === 'jump') { c.strokeStyle = '#7a4a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(hF[0] - 4, hF[1] + 6); c.lineTo(hF[0] + 12, hF[1] - 14); c.stroke(); c.fillStyle = d.paints[0]; c.beginPath(); c.ellipse(hF[0] + 14, hF[1] - 17, 3.5, 6, 0.7, 0, 7); c.fill(); }
  if (pose === 'block') { c.fillStyle = '#c89b5e'; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.ellipse(38, -108 + cr, 17, 25, 0.1, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(34, -96 + cr, 4, 0, 7); c.fill(); d.paints.slice(0, 4).forEach((p, i) => { c.fillStyle = p; c.beginPath(); c.arc(40 + (i % 2) * 5, -124 + cr + i * 8, 3.5, 0, 7); c.fill(); }); }
  c.fillStyle = d.skin; c.strokeStyle = OUT; c.lineWidth = 3; c.fillRect(hd[0] - 6, hd[1] + 10, 12, 10); c.beginPath(); c.arc(hd[0], hd[1], 17, 0, 7); c.fill(); c.stroke();
  const hurt = pose === 'hit' || pose === 'ko';
  c.strokeStyle = OUT; c.fillStyle = OUT; c.lineWidth = 2.5;
  if (hurt) { c.beginPath(); c.moveTo(hd[0] + 6, hd[1] - 6); c.lineTo(hd[0] + 12, hd[1]); c.moveTo(hd[0] + 12, hd[1] - 6); c.lineTo(hd[0] + 6, hd[1]); c.stroke(); }
  else { c.beginPath(); c.arc(hd[0] + 9, hd[1] - 3, 2.5, 0, 7); c.fill(); }
  c.beginPath(); c.moveTo(hd[0] + 16, hd[1] - 1); c.lineTo(hd[0] + 20, hd[1] + 4); c.lineTo(hd[0] + 15, hd[1] + 5); c.stroke();
  FEAT[d.id](c, hd[0], hd[1]);
  if (pose === 'win' || pose === 'super') { c.strokeStyle = OUT; c.lineWidth = 2.5; c.beginPath(); c.arc(hd[0] + 10, hd[1] + 8, 5, 0.2, 2.6); c.stroke(); }
  if (d.shadow) { c.filter = 'none'; c.fillStyle = '#e03a3a'; c.beginPath(); c.arc(hd[0] + 9, hd[1] - 3, 3, 0, 7); c.fill(); }
  c.restore();
}

/* ---------- stages ---------- */
function frameArt(c, x, y, w, h, id, gold = '#c9a24a') {
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x - 10, y - 6, w + 30, h + 30);
  c.fillStyle = gold; c.fillRect(x - 12, y - 12, w + 24, h + 24);
  c.strokeStyle = shade(gold.length === 7 ? gold : '#c9a24a', 0.6); c.lineWidth = 3; c.strokeRect(x - 7, y - 7, w + 14, h + 14);
  c.drawImage(painting(id), x, y, w, h);
}
function woodFloor(c, top, a, b) {
  const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, top, W, H - top);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
  for (let i = -24; i <= 24; i++) { c.beginPath(); c.moveTo(480 + i * 32, top); c.lineTo(480 + i * 120, H); c.stroke(); }
}
function spot(c, x, top, w) { const g = c.createRadialGradient(x, top - 40, 10, x, top + 80, 260); g.addColorStop(0, 'rgba(255,235,180,.32)'); g.addColorStop(1, 'rgba(255,235,180,0)'); c.fillStyle = g; c.fillRect(x - w, 0, w * 2, 392); }
function sky(c, top, bottom, a, b) { const g = c.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, top, W, bottom - top); }

const STAGE_ART = {
  louvre(c, pics) {
    c.fillStyle = '#e6d7b8'; c.fillRect(0, 0, W, 392);
    c.fillStyle = '#cdb88e'; for (let x = 20; x < W; x += 180) c.fillRect(x, 60, 26, 300);
    c.fillStyle = '#b8954a'; c.fillRect(0, 0, W, 54); c.fillStyle = '#e8c860'; for (let x = 0; x < W; x += 60) { c.beginPath(); c.arc(x + 30, 54, 26, Math.PI, 0); c.fill(); }
    c.fillStyle = '#8fb6d8'; c.beginPath(); c.moveTo(395, 330); c.lineTo(395, 150); c.arc(480, 150, 85, Math.PI, 0); c.lineTo(565, 330); c.closePath(); c.fill();
    c.fillStyle = '#d9c7a0'; c.fillRect(395, 270, 170, 60);
    c.fillStyle = 'rgba(220,240,255,.85)'; c.strokeStyle = '#5a7a9a'; c.lineWidth = 2; c.beginPath(); c.moveTo(420, 280); c.lineTo(480, 190); c.lineTo(540, 280); c.closePath(); c.fill(); c.stroke();
    for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(480 - 12 * k, 190 + 18 * k); c.lineTo(480 + 12 * k, 190 + 18 * k); c.stroke(); }
    c.strokeStyle = '#6b5a3a'; c.lineWidth = 8; c.beginPath(); c.moveTo(395, 330); c.lineTo(395, 150); c.arc(480, 150, 85, Math.PI, 0); c.lineTo(565, 330); c.stroke();
    frameArt(c, 90, 120, 210, 150, pics[0]); frameArt(c, 660, 120, 210, 150, pics[1]);
    c.fillStyle = '#9a7a4a'; c.fillRect(0, 352, W, 40);
    woodFloor(c, 392, '#a8743e', '#6a4424');
    c.strokeStyle = 'rgba(0,0,0,.12)'; for (let y = 404; y < H; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  },
  moma(c, pics) {
    c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, 392);
    c.fillStyle = '#1e2430'; c.fillRect(380, 60, 200, 250);
    for (let i = 0; i < 12; i++) { const bw = 12 + (i * 37) % 22, bh = 60 + (i * 53) % 150; c.fillStyle = i % 2 ? '#3a4458' : '#2c3446'; c.fillRect(384 + i * 16, 306 - bh, bw, bh); c.fillStyle = '#f4d03f'; for (let k = 0; k < 4; k++) c.fillRect(388 + i * 16, 310 - bh + k * 14 + 8, 3, 4); }
    c.strokeStyle = '#9aa0a8'; c.lineWidth = 6; c.strokeRect(380, 60, 200, 250); c.beginPath(); c.moveTo(480, 60); c.lineTo(480, 310); c.stroke();
    frameArt(c, 80, 110, 220, 150, pics[0], '#2a2a2a'); frameArt(c, 660, 110, 220, 150, pics[1], '#2a2a2a');
    c.fillStyle = '#fff'; c.fillRect(170, 300, 40, 18); c.fillRect(750, 300, 40, 18);
    c.fillStyle = '#c8c4bc'; c.fillRect(0, 380, W, 12);
    c.fillStyle = '#9a968e'; c.fillRect(0, 392, W, H - 392); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let x = 0; x < W; x += 120) { c.beginPath(); c.moveTo(x, 392); c.lineTo(x - 60, H); c.stroke(); }
    c.fillStyle = '#5a4a3a'; c.fillRect(420, 400, 120, 14); c.fillRect(428, 414, 8, 18); c.fillRect(524, 414, 8, 18);
  },
  vgm(c, pics) {
    c.fillStyle = '#d9dde0'; c.fillRect(0, 0, W, 392); c.fillStyle = '#c6cbd0'; c.fillRect(0, 0, W, 40);
    spot(c, 200, 120, 150); spot(c, 480, 100, 150); spot(c, 760, 120, 150);
    frameArt(c, 95, 110, 210, 150, 'vangogh'); frameArt(c, 385, 80, 190, 210, 'sunflowers'); frameArt(c, 655, 110, 210, 150, pics[1]);
    c.fillStyle = '#4a5058'; c.font = '16px Bangers, Impact, sans-serif'; c.textAlign = 'center'; c.fillText('VAN GOGH MUSEUM', 480, 28);
    c.fillStyle = '#b4b9be'; c.fillRect(0, 380, W, 12);
    woodFloor(c, 392, '#c9a878', '#8a6a44');
  },
  prado(c, pics) {
    c.fillStyle = '#7a2228'; c.fillRect(0, 0, W, 392);
    c.fillStyle = '#5a1418'; for (let x = 0; x < W; x += 320) { c.beginPath(); c.moveTo(x + 280, 392); c.lineTo(x + 280, 120); c.arc(x + 320, 120, 40, Math.PI, 0); c.lineTo(x + 360, 392); c.fill(); }
    c.fillStyle = '#e8d8b8'; c.fillRect(0, 0, W, 34);
    for (const x of [200, 760]) { c.strokeStyle = '#c9a24a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 34); c.lineTo(x, 62); c.stroke(); c.fillStyle = '#e8c860'; c.beginPath(); c.ellipse(x, 72, 30, 10, 0, 0, 7); c.fill(); for (let k = -2; k <= 2; k++) { c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(x + k * 13, 64, 4, 0, 7); c.fill(); } }
    frameArt(c, 80, 110, 200, 200, pics[0]); frameArt(c, 380, 100, 200, 210, pics[1]); frameArt(c, 680, 110, 200, 200, 'picasso');
    woodFloor(c, 392, '#6a3a20', '#3a1e10');
  },
  cafe(c) {
    sky(c, 0, 392, '#0f2a6a', '#2a5aa8');
    for (let i = 0; i < 18; i++) { const x = (i * 157) % W, y = 20 + (i * 71) % 150; c.fillStyle = 'rgba(250,240,180,.4)'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    c.fillStyle = '#3a4a7a'; c.fillRect(640, 60, 320, 340); for (let i = 0; i < 6; i++) { c.fillStyle = '#f4d03f'; c.fillRect(670 + (i % 3) * 90, 100 + (i / 3 | 0) * 90, 34, 46); }
    c.fillStyle = '#f2c230'; c.fillRect(0, 130, 520, 270);
    c.fillStyle = '#f7d860'; c.beginPath(); c.moveTo(0, 90); c.lineTo(560, 90); c.lineTo(600, 170); c.lineTo(0, 170); c.closePath(); c.fill(); c.strokeStyle = '#c08a1a'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#e8a020'; for (let x = 0; x < 600; x += 40) { c.beginPath(); c.moveTo(x, 170); c.lineTo(x + 20, 186); c.lineTo(x + 40, 170); c.fill(); }
    c.fillStyle = '#c05a2a'; c.fillRect(70, 230, 60, 120); c.fillStyle = '#5a3a1a'; c.fillRect(220, 220, 120, 80);
    c.fillStyle = '#fff2a0'; c.beginPath(); c.arc(300, 200, 16, 0, 7); c.fill();
    for (const x of [120, 300, 470]) { c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(x, 360, 34, 8, 0, 0, 7); c.fill(); c.fillStyle = '#5a4a3a'; c.fillRect(x - 3, 360, 6, 32); }
    c.fillStyle = '#6a7a9a'; c.fillRect(0, 392, W, H - 392);
    for (let y = 400; y < H; y += 16) for (let x = (y / 16 % 2) * 20; x < W; x += 40) { c.fillStyle = (x + y) % 3 ? '#7a8aaa' : '#5a6a8a'; c.beginPath(); c.ellipse(x, y, 17, 6, 0, 0, 7); c.fill(); }
  },
  giverny(c) {
    sky(c, 0, 200, '#a8d0e8', '#e8f0e0');
    c.fillStyle = '#4f8a4a'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(i * 66, 190, 70, 0, 7); c.fill(); }
    c.fillStyle = '#3f6f7a'; c.fillRect(0, 230, W, 162);
    for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = 250 + (i * 37) % 130; c.fillStyle = i % 2 ? '#5aa05a' : '#4a8a4a'; c.beginPath(); c.ellipse(x, y, 22, 7, 0, 0.3, 6.1); c.lineTo(x, y); c.fill(); if (i % 3 === 0) { c.fillStyle = '#f0a8c8'; c.beginPath(); c.arc(x + 4, y - 3, 5, 0, 7); c.fill(); } }
    c.strokeStyle = '#2f8a4a'; c.lineWidth = 12; c.beginPath(); c.moveTo(220, 300); c.quadraticCurveTo(480, 140, 740, 300); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(220, 260); c.quadraticCurveTo(480, 100, 740, 260); c.stroke();
    for (let k = 0; k <= 12; k++) { const t = k / 12, x = 220 + 520 * t, y1 = 260 - 160 * t * (1 - t) * 2 * 1, y2 = 300 - 160 * t * (1 - t) * 2; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y1 + 2); c.lineTo(x, y2); c.stroke(); }
    c.strokeStyle = '#6aa04a'; c.lineWidth = 3; for (let i = 0; i < 30; i++) { const x = 20 + i * 8; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 10, 120, x - 4, 200 + (i % 5) * 20); c.stroke(); }
    c.fillStyle = '#c8b890'; c.fillRect(0, 392, W, H - 392);
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(120,100,70,.3)'; c.beginPath(); c.arc((i * 131) % W, 400 + (i * 47) % 140, 3, 0, 7); c.fill(); }
    for (let x = 10; x < W; x += 34) { flower(c, x, 398, 5, ['#e85a9a', '#f0a030', '#d8283c', '#f4f0e0'][(x / 34 | 0) % 4]); }
  },
  casa(c) {
    sky(c, 0, 120, '#5ab0e8', '#a8d8f0');
    c.fillStyle = '#1f4fbf'; c.fillRect(0, 70, W, 322);
    c.fillStyle = '#c8282c'; c.fillRect(0, 70, W, 14); c.fillRect(0, 378, W, 14);
    for (const x of [110, 410, 710]) { c.fillStyle = '#2f9a5a'; c.fillRect(x, 140, 140, 180); c.fillStyle = '#1a5a3a'; c.fillRect(x + 66, 140, 8, 180); c.fillStyle = '#c8282c'; c.fillRect(x - 8, 132, 156, 10); }
    const cols = ['#e85a9a', '#f0a030', '#2f9a5a', '#d8283c', '#f4d03f', '#5ab0e8'];
    for (let r = 0; r < 2; r++) { c.strokeStyle = '#333'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 30 + r * 40); c.quadraticCurveTo(480, 60 + r * 40, W, 30 + r * 40); c.stroke(); for (let i = 0; i < 24; i++) { const x = i * 40 + 10, y = 30 + r * 40 + Math.sin(i / 24 * Math.PI) * 15; c.fillStyle = cols[(i + r) % cols.length]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.lineTo(x + 24, y + 26); c.lineTo(x + 2, y + 26); c.closePath(); c.fill(); } }
    for (const x of [40, 330, 630, 910]) { c.fillStyle = '#b8582a'; c.beginPath(); c.moveTo(x - 24, 392); c.lineTo(x - 18, 350); c.lineTo(x + 18, 350); c.lineTo(x + 24, 392); c.fill(); c.fillStyle = '#3a8a4a'; rr(c, x - 9, 260, 18, 92, 9); c.fill(); rr(c, x - 34, 290, 14, 40, 7); c.fill(); rr(c, x + 20, 280, 14, 46, 7); c.fill(); c.fillRect(x - 28, 318, 24, 8); c.fillRect(x + 6, 312, 20, 8); flower(c, x, 258, 5, '#e85a9a'); }
    c.fillStyle = '#c0703a'; c.fillRect(0, 392, W, H - 392); c.strokeStyle = 'rgba(80,30,10,.35)'; c.lineWidth = 2;
    for (let y = 392; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let x = 0; x < W; x += 52) { c.beginPath(); c.moveTo(x, 392); c.lineTo(x + (x - 480) * 0.3, H); c.stroke(); }
  },
  lligat(c) {
    sky(c, 0, 250, '#3a8ad8', '#bfe0f4');
    c.fillStyle = '#c8b090'; c.beginPath(); c.moveTo(0, 250); c.lineTo(180, 170); c.lineTo(360, 240); c.lineTo(0, 260); c.fill();
    c.fillStyle = '#2a6ab0'; c.fillRect(0, 250, W, 100); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = (i * 113) % W, y = 260 + (i * 29) % 80; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y); c.stroke(); }
    for (const [x, col] of [[180, '#e84a3a'], [330, '#f4d03f'], [820, '#3aa05a']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 30, 300); c.lineTo(x + 30, 300); c.lineTo(x + 20, 314); c.lineTo(x - 20, 314); c.closePath(); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = '#f6f2ea'; c.fillRect(470, 120, 380, 230); c.fillRect(560, 70, 160, 60);
    c.fillStyle = '#c0582a'; c.beginPath(); c.moveTo(460, 120); c.lineTo(660, 90); c.lineTo(860, 120); c.fill(); c.beginPath(); c.moveTo(550, 70); c.lineTo(640, 50); c.lineTo(730, 70); c.fill();
    for (const x of [520, 600, 700, 790]) { c.fillStyle = '#2a5aa8'; c.fillRect(x, 170, 30, 40); c.fillRect(x, 250, 30, 40); }
    for (const x of [580, 700]) { c.fillStyle = '#f6f2ea'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 30, 20, 26, 0, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = '#e0c890'; c.fillRect(0, 350, W, H - 350);
    c.fillStyle = 'rgba(160,120,70,.35)'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc((i * 89) % W, 360 + (i * 41) % 180, 2, 0, 7); c.fill(); }
  },
  barn(c) {
    c.fillStyle = '#7a5032'; c.fillRect(0, 0, W, 392);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 392); c.stroke(); }
    c.fillStyle = '#5a3a22'; c.fillRect(0, 0, W, 30); c.fillRect(100, 30, 20, 362); c.fillRect(840, 30, 20, 362);
    c.fillStyle = '#d8ecf8'; c.fillRect(400, 60, 160, 110); c.strokeStyle = '#5a3a22'; c.lineWidth = 8; c.strokeRect(400, 60, 160, 110); c.beginPath(); c.moveTo(480, 60); c.lineTo(480, 170); c.moveTo(400, 115); c.lineTo(560, 115); c.stroke();
    c.fillStyle = 'rgba(255,250,220,.18)'; c.beginPath(); c.moveTo(400, 170); c.lineTo(560, 170); c.lineTo(700, 392); c.lineTo(300, 392); c.closePath(); c.fill();
    c.save(); c.translate(160, 130); c.rotate(-0.05); c.drawImage(painting('pollock'), 0, 0, 200, 230); c.restore();
    c.save(); c.translate(620, 120); c.rotate(0.04); c.drawImage(painting('pollock'), 300, 200, 300, 300, 0, 0, 200, 240); c.restore();
    for (const [x, col] of [[60, '#c0392b'], [890, '#f4d03f'], [915, '#1a1a1a']]) { c.fillStyle = '#9aa0a8'; c.fillRect(x - 14, 352, 28, 36); c.fillStyle = col; c.fillRect(x - 14, 352, 28, 8); c.fillStyle = col; c.beginPath(); c.ellipse(x + 6, 390, 14, 4, 0, 0, 7); c.fill(); }
    woodFloor(c, 392, '#8a6a4a', '#5a4230');
    c.save(); c.globalAlpha = 0.8; c.beginPath(); c.moveTo(150, 420); c.lineTo(810, 420); c.lineTo(900, 530); c.lineTo(60, 530); c.closePath(); c.clip(); c.drawImage(painting('pollock'), 60, 410, 840, 130); c.restore();
  }
};

function buildStage(stageId, ids) {
  const s = mk(W, H), c = s.getContext('2d');
  const others = ROSTER.map(d => d.id).filter(id => !ids.includes(id));
  const pics = [ids[0], ids[1] === ids[0] ? (others[0] || 'monet') : ids[1]];
  STAGE_ART[stageId](c, pics);
  return s;
}
