/* Brushstroke Brawl: everything drawn in code (paintings, fighters, stages) */
'use strict';

const W = 960, H = 540, FLOOR = 460, OUT = '#1a1420';

const rng = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const pk = (r, a) => a[Math.floor(r() * a.length)];
const pick = a => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function shade(hex, k = 0.72) { const n = parseInt(hex.slice(1), 16); const f = v => Math.min(255, Math.round(v * k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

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
function limb(c, pts, col, w) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.strokeStyle = '#1e1418'; c.lineWidth = w + 2.4; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  c.save(); c.translate(-w * 0.18, -w * 0.1); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = w * 0.3; c.stroke(); c.restore();
}
const knee = (a, b, bend) => [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2];
const TORSO = {
  vangogh(c, x, y, w, h) { c.strokeStyle = '#5b8fd6'; c.lineWidth = 2.5; for (let i = 0; i < 14; i++) { const px = x + ((i * 13) % w), py = y + ((i * 23) % h); c.beginPath(); c.arc(px, py, 5, 0, 2.2); c.stroke(); } },
  picasso(c, x, y, w, h) { c.fillStyle = '#1d2a55'; for (let yy = y + 4; yy < y + h; yy += 9) c.fillRect(x, yy, w, 4); },
  kahlo(c, x, y, w, h) { c.strokeStyle = '#f0a030'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + i * w / 8, y + h * 0.35 + (i % 2 ? 6 : 0)); c.stroke(); c.strokeStyle = '#2f9a5a'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + i * w / 8, y + h * 0.55 + (i % 2 ? 6 : 0)); c.stroke(); },
  monet(c, x, y, w, h) { c.fillStyle = '#f4f0e0'; c.fillRect(x + w * 0.55, y, 6, h); c.fillStyle = '#e8a3c0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + w * 0.45, y + 14 + i * 14, 2.5, 0, 7); c.fill(); } },
  pollock(c, x, y) { const s = [['#f2f2f2', 6, 10], ['#c0392b', 28, 20], ['#f4d03f', 14, 34], ['#1a1a1a', 30, 44], ['#f2f2f2', 10, 48]]; for (const [cl, px, py] of s) { c.fillStyle = cl; c.beginPath(); c.arc(x + px, y + py, 3.5, 0, 7); c.arc(x + px + 5, y + py + 3, 1.8, 0, 7); c.fill(); } },
  dali(c, x, y, w, h) { c.fillStyle = '#e0b040'; c.fillRect(x + w * 0.5 - 2, y, 4, h); }
};
const COLLAR = {
  vangogh(c, x, y, w, h) { c.fillStyle = '#f0ece0'; c.beginPath(); c.moveTo(x + w / 2 - 6, y); c.lineTo(x + w / 2 + 6, y); c.lineTo(x + w / 2, y + 12); c.fill(); c.fillStyle = '#24488a'; c.beginPath(); c.moveTo(x + w / 2 - 6, y); c.lineTo(x + w / 2, y + 22); c.lineTo(x + w / 2 - 12, y + 4); c.fill(); c.beginPath(); c.moveTo(x + w / 2 + 6, y); c.lineTo(x + w / 2, y + 22); c.lineTo(x + w / 2 + 12, y + 4); c.fill(); c.fillStyle = '#d8c070'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + w / 2 + 2, y + 26 + k * 9, 1.6, 0, 7); c.fill(); } },
  picasso(c, x, y, w) { c.fillStyle = '#e8e4d8'; c.beginPath(); c.ellipse(x + w / 2, y, 9, 4, 0, 0, Math.PI); c.fill(); },
  kahlo(c, x, y, w, h) { c.fillStyle = '#f0c030'; c.beginPath(); c.ellipse(x + w / 2, y + 1, 12, 7, 0, 0, Math.PI); c.fill(); c.fillStyle = '#2f9a5a'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + w / 2 + k * 4.5, y + 5 - Math.abs(k), 1.8, 0, 7); c.fill(); } },
  monet(c, x, y, w, h) { c.fillStyle = '#f6f2ea'; c.beginPath(); c.moveTo(x + w / 2 - 7, y); c.lineTo(x + w / 2 + 7, y); c.lineTo(x + w / 2, y + 18); c.fill(); c.fillStyle = '#5a4a6a'; c.fillRect(x + w / 2 - 1.5, y + 2, 3, 14); c.fillStyle = '#c8b898'; c.beginPath(); c.moveTo(x + w / 2 - 9, y + 12); c.lineTo(x + w / 2 + 9, y + 12); c.lineTo(x + w / 2 + 8, y + h); c.lineTo(x + w / 2 - 8, y + h); c.fill(); },
  pollock(c, x, y, w, h) { c.fillStyle = '#f2f2f2'; c.beginPath(); c.ellipse(x + w / 2, y, 8, 5, 0, 0, Math.PI); c.fill(); c.strokeStyle = '#2a3a5a'; c.lineWidth = 1.2; c.strokeRect(x + 6, y + 14, 9, 8); c.strokeRect(x + w - 15, y + 14, 9, 8); c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h); c.stroke(); c.strokeStyle = '#d8a040'; c.setLineDash([1.5, 1.5]); c.strokeRect(x + 7, y + 15, 7, 6); c.setLineDash([]); },
  dali(c, x, y, w, h) { c.fillStyle = '#f2eee6'; c.beginPath(); c.moveTo(x + w / 2 - 6, y); c.lineTo(x + w / 2 + 6, y); c.lineTo(x + w / 2, y + 14); c.fill(); c.fillStyle = '#c03030'; c.beginPath(); c.moveTo(x + w / 2 - 4, y + 3); c.lineTo(x + w / 2 + 4, y + 3); c.lineTo(x + w / 2, y + 7); c.fill(); }
};
/* Realistic portrait heads: drawn around (0,0) in a three-quarter view facing right */
const HR = {}; // cached random seeds so hair strokes stay still between frames
function seeded(key) { return rng(([...key].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 2147483646) + 1); }
function skinFill(c, skin) { const g = c.createRadialGradient(6, -6, 1, 2, 0, 22); g.addColorStop(0, shade(skin, 1.12)); g.addColorStop(0.55, skin); g.addColorStop(1, shade(skin, 0.72)); return g; }
function facePath(c, jaw = 1, chin = 1) {
  c.beginPath(); c.moveTo(-12.5, -4);
  c.bezierCurveTo(-14, -21, 10, -23, 14, -10);
  c.quadraticCurveTo(15.4, -6, 14.6, -3);
  c.quadraticCurveTo(15.2, 3, 14 * jaw + 0.5, 7);
  c.quadraticCurveTo(13 * jaw, 14 * chin, 7, 18 * chin);
  c.quadraticCurveTo(2, 20 * chin, -3, 16.5 * chin);
  c.quadraticCurveTo(-10.5 * jaw, 12, -12.5, -4); c.closePath();
}
function face(c, skin, jaw, chin, gaunt = 0.12) {
  const line = shade(skin, 0.45);
  facePath(c, jaw, chin); c.fillStyle = skinFill(c, skin); c.fill(); c.strokeStyle = line; c.lineWidth = 0.9; c.stroke();
  c.save(); facePath(c, jaw, chin); c.clip();
  c.fillStyle = `rgba(80,30,20,${gaunt})`; c.beginPath(); c.ellipse(5, 7, 6, 3.4, -0.3, 0, 7); c.fill();     // under cheekbone
  c.fillStyle = 'rgba(80,30,20,.18)'; c.beginPath(); c.ellipse(-6, 2, 7, 14, 0, 0, 7); c.fill();          // side of face in shadow
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(8, -13, 6, 3, -0.2, 0, 7); c.fill();    // forehead light
  c.restore();
}
function ear(c, skin, x = -7, y = 1, s = 1) {
  c.fillStyle = shade(skin, 0.92); c.strokeStyle = shade(skin, 0.45); c.lineWidth = 0.9;
  c.beginPath(); c.ellipse(x, y, 3.2 * s, 5 * s, 0.15, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = shade(skin, 0.6); c.beginPath(); c.arc(x + 0.4, y, 2 * s, -1.2, 1.4); c.stroke();
}
function realEye(c, x, y, w, iris, o, skin, ir = 0.46) {
  w *= 1.22; const line = '#2a1a14';
  if (o.hurt) { c.strokeStyle = line; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - w, y - 0.6); c.quadraticCurveTo(x, y + 0.8, x + w, y - 0.6); c.stroke(); c.beginPath(); c.moveTo(x - w * 0.8, y - 2); c.lineTo(x + w * 0.6, y - 1.2); c.stroke(); return; }
  if (o.happy) { c.strokeStyle = line; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - w, y + 0.4); c.quadraticCurveTo(x, y - 1.4, x + w, y + 0.4); c.stroke(); return; }
  const almond = () => { c.beginPath(); c.moveTo(x - w, y + 0.2); c.quadraticCurveTo(x - 0.2, y - w * 0.95, x + w, y - 0.1); c.quadraticCurveTo(x, y + w * 0.75, x - w, y + 0.2); c.closePath(); };
  almond(); c.fillStyle = '#f1ebe2'; c.fill();
  c.save(); almond(); c.clip();
  c.fillStyle = iris; c.beginPath(); c.arc(x + w * 0.18, y, w * ir * 1.05, 0, 7); c.fill();
  c.fillStyle = '#0c0806'; c.beginPath(); c.arc(x + w * 0.2, y, w * ir * 0.45, 0, 7); c.fill();
  c.fillStyle = 'rgba(60,30,20,.16)'; c.fillRect(x - w, y - w, w * 2, w * 0.5);   // lid shadow
  c.restore();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w * 0.05, y - w * 0.2, w * 0.13, 0, 7); c.fill();
  c.strokeStyle = line; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w, y + 0.2); c.quadraticCurveTo(x - 0.2, y - w * 0.95, x + w, y - 0.1); c.stroke();   // upper lid
  c.strokeStyle = shade(skin, 0.55); c.lineWidth = 0.6; c.beginPath(); c.moveTo(x - w * 0.9, y - w * 0.75); c.quadraticCurveTo(x, y - w * 1.25, x + w * 0.9, y - w * 0.7); c.stroke();  // crease
  c.beginPath(); c.moveTo(x - w * 0.7, y + w * 0.45); c.quadraticCurveTo(x, y + w * 0.75, x + w * 0.8, y + w * 0.3); c.stroke();  // lower lid
}
function brow(c, col, x1, y1, x2, y2, t1 = 1.4, t2 = 0.6, arch = -1) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1 - t1 / 2); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + arch - t1 / 2, x2, y2 - t2 / 2);
  c.lineTo(x2, y2 + t2 / 2); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + arch + t1 / 2, x1, y1 + t1 / 2); c.closePath(); c.fill();
}
function realNose(c, skin, k = 1) {
  c.fillStyle = shade(skin, 0.9); c.strokeStyle = shade(skin, 0.5); c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(12.6, -4); c.quadraticCurveTo(14.6 * k, 1, 16 * k, 5); c.quadraticCurveTo(16.8 * k, 7.4, 14.6, 7.4); c.quadraticCurveTo(13.2, 7.8, 12.2, 6.6); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(12.6, 5.8, 2, 1.6, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(40,15,10,.55)'; c.beginPath(); c.ellipse(13.8, 6.8, 1, 0.5, 0.2, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(14.4 * k, 1.5, 0.6, 2.2, -0.4, 0, 7); c.fill();
  c.strokeStyle = shade(skin, 0.6); c.lineWidth = 0.6; c.beginPath(); c.moveTo(11.2, 7.5); c.quadraticCurveTo(10, 10, 8.4, 11.8); c.stroke();   // smile line
}
function lips(c, o, col = '#a8524a', x = 11.3, y = 11) {
  if (o.hurt) { c.fillStyle = '#3a1410'; c.beginPath(); c.ellipse(x, y + 0.6, 2, 1.6, 0, 0, 7); c.fill(); return; }
  if (o.happy) { c.fillStyle = '#3a1410'; c.beginPath(); c.moveTo(x - 3, y - 0.4); c.quadraticCurveTo(x, y + 3.2, x + 2.6, y - 0.8); c.closePath(); c.fill(); c.fillStyle = '#f4f0e8'; c.fillRect(x - 2.2, y - 0.4, 4.2, 0.9); return; }
  c.fillStyle = shade(col, 0.8); c.beginPath(); c.moveTo(x - 2.8, y); c.quadraticCurveTo(x - 0.6, y - 1.3, x + 2.4, y - 0.4); c.quadraticCurveTo(x, y + 0.5, x - 2.8, y); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(x - 2.6, y + 0.2); c.quadraticCurveTo(x, y + 2.3, x + 2.2, y - 0.1); c.quadraticCurveTo(x, y + 0.6, x - 2.6, y + 0.2); c.fill();
}
function strands(c, key, cols, n, gen, w = 0.8) {
  const r = seeded(key); c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const [x1, y1, cx, cy, x2, y2] = gen(r, i); c.strokeStyle = cols[i % cols.length]; c.lineWidth = w * (0.6 + r() * 0.8); c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); }
}
function rose(c, x, y, r, col) {
  c.fillStyle = shade(col, 0.7); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  for (let k = 0; k < 3; k++) { c.fillStyle = shade(col, 0.85 + k * 0.12); c.beginPath(); c.arc(x + Math.cos(k * 2.1) * r * 0.35, y + Math.sin(k * 2.1) * r * 0.35, r * (0.7 - k * 0.15), 0, 7); c.fill(); }
  c.strokeStyle = shade(col, 0.55); c.lineWidth = 0.6; c.beginPath(); c.arc(x, y, r * 0.35, 0, 5); c.stroke();
}
const HEAD = {
  vangogh(c, d, o) {
    const s = d.skin;
    face(c, s, 0.94, 1.04, 0.22);
    strands(c, 'vg-hair', ['#c8622a', '#e07a30', '#a8441a', '#e8a040'], 40, r => { const x = -12 + r() * 14, y = -14 + r() * 10; return [x, y, x - 2, y + 3, x - 3 + r() * 2, y + 6]; }, 1.4);  // cropped hair
    c.fillStyle = '#f2ede4'; c.strokeStyle = '#b8b0a4'; c.lineWidth = 0.7;    // bandage over the ear
    c.beginPath(); c.moveTo(-11, -12); c.quadraticCurveTo(-4, -4, -6, 8); c.quadraticCurveTo(-3, 16, 4, 19); c.lineTo(1, 21); c.quadraticCurveTo(-7, 17, -9, 9); c.quadraticCurveTo(-11, 0, -14, -10); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-8, 2, 4.2, 5.6, 0.1, 0, 7); c.fill(); c.stroke();
    c.save(); facePath(c, 0.94, 1.04); c.clip();                              // short painterly beard
    c.fillStyle = '#c8622a'; c.beginPath(); c.moveTo(-4, 6); c.quadraticCurveTo(-2, 15, 4, 20); c.lineTo(10, 21); c.quadraticCurveTo(15, 14, 15, 7); c.quadraticCurveTo(12, 10, 9, 8.6); c.quadraticCurveTo(4, 8, -4, 6); c.fill();
    c.restore();
    strands(c, 'vg-beard', ['#e07a30', '#a8441a', '#d89a40', '#c8622a', '#7a8a4a', '#f0b060'], 110, r => { let x = -2 + r() * 16, y = 9 + r() * 10; if (y > 20 - Math.abs(x - 6) * 0.4) y -= 4; return [x, y, x + 0.3, y + 0.8, x + 0.5, y + 1.8]; }, 1);
    strands(c, 'vg-mus', ['#c8622a', '#e8a040', '#a8441a'], 14, r => { const x = 9 + r() * 6, y = 8.6 + r(); return [x, y, x + 0.5, y + 0.8, x + 1.2, y + 1.6]; }, 1);
    realEye(c, 3.5, -2.6, 2.9, '#5a9080', o, s); realEye(c, 11.6, -3, 2.3, '#5a9080', o, s);
    c.fillStyle = 'rgba(80,30,20,.25)'; c.beginPath(); c.ellipse(4, -5.5, 4, 1.4, 0, 0, 7); c.fill();       // deep brow shadow
    brow(c, '#a8441a', 0, -6.2, 7, -6.6, 1.6, 0.8, 0.4); brow(c, '#a8441a', 9.6, -6.8, 14.6, -7.6, 1.2, 0.5, -0.3);
    c.strokeStyle = shade(s, 0.55); c.lineWidth = 0.6; c.beginPath(); c.moveTo(8, -8.5); c.lineTo(8.4, -5.6); c.stroke();   // worried crease
    realNose(c, s, 1.02);
    if (o.hurt || o.happy) lips(c, o, '#a85a4a', 11.6, 12.4);
    c.fillStyle = '#d9b354'; c.strokeStyle = '#8a6a2a'; c.lineWidth = 0.8;    // straw hat
    c.beginPath(); c.ellipse(0, -15, 23, 4.4, -0.06, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-11, -16); c.quadraticCurveTo(-11, -29, 0, -29); c.quadraticCurveTo(11, -29, 11, -16); c.closePath(); c.fill(); c.stroke();
    strands(c, 'vg-hat', ['#b8923a', '#f0d070', '#a07a2a'], 40, r => { const a = r() * 6.28, rr_ = 12 + r() * 10; const x = Math.cos(a) * rr_, y = -15 + Math.sin(a) * rr_ * 0.18; return [x, y, x * 1.04, y, x * 1.08, y + 0.2]; }, 0.8);
    c.fillStyle = '#2f5fb3'; c.fillRect(-10.8, -19.4, 21.6, 3);
  },
  picasso(c, d, o) {
    const s = d.skin;
    ear(c, s, -7.4, 1, 1.25);
    face(c, s, 1.06, 1.02, 0.14);
    c.save(); facePath(c, 1.06, 1.02); c.clip(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(1, -16, 9, 4, -0.1, 0, 7); c.fill(); c.restore();  // shiny bald dome
    strands(c, 'pi-fringe', ['#e8e8e4', '#bdbdb8', '#9a9a96'], 36, r => { const y = -8 + r() * 12, x = -12.5 + r() * 3; return [x, y, x - 0.6, y + 1.5, x - 0.2, y + 3]; }, 1.1);
    realEye(c, 3.4, -3, 3.4, '#1a1008', o, s, 0.6); realEye(c, 12, -3.4, 2.8, '#1a1008', o, s, 0.6);   // the famous intense stare
    brow(c, '#1e1a16', -0.6, -7.4, 7.4, -7.2, 1.9, 1.1, -0.8); brow(c, '#1e1a16', 9.6, -7.4, 15, -8.6, 1.6, 0.7, -0.6);
    realNose(c, s, 1.06);
    c.strokeStyle = shade(s, 0.55); c.lineWidth = 0.6; for (const y of [-13, -11.4]) { c.beginPath(); c.moveTo(1, y); c.quadraticCurveTo(7, y - 1, 12, y); c.stroke(); }
    lips(c, o, '#9a5040', 11.4, 11.6);
  },
  kahlo(c, d, o) {
    const s = d.skin;
    c.fillStyle = '#16100f'; c.beginPath(); c.ellipse(-3, -2, 13.5, 15, 0, 0, 7); c.fill();   // hair behind
    face(c, s, 0.95, 1, 0.1);
    c.fillStyle = '#16100f'; c.beginPath(); c.moveTo(-13, 3); c.bezierCurveTo(-15, -18, 6, -21, 13, -12); c.quadraticCurveTo(7, -14.5, 4, -13.6); c.quadraticCurveTo(-3, -12, -7, -3); c.quadraticCurveTo(-8, 2, -7, 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 0.7; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-9 + k, -2 - k * 3); c.quadraticCurveTo(-4 + k, -13 - k, 6 + k, -15 + k * 0.3); c.stroke(); }
    ear(c, s, -6.8, 2, 0.95);
    for (let k = 0; k < 7; k++) { const x = -13 + k * 4.4, y = -17.5 - Math.sin(k / 6 * Math.PI) * 4; c.fillStyle = '#241a1c'; c.beginPath(); c.ellipse(x, y, 2.8, 2.1, 0.5, 0, 7); c.fill(); c.strokeStyle = '#c8282c'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 2, y - 1); c.lineTo(x + 2, y + 1); c.stroke(); }  // braid crown with ribbon
    for (const [x, y, a] of [[-15, -19, -0.6], [-4, -26, 0], [8, -24, 0.6], [-10, -24, -0.3]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#2f7a3a'; c.beginPath(); c.ellipse(-4.5, 1.5, 4, 1.5, 0.3, 0, 7); c.ellipse(4.5, 1.5, 4, 1.5, -0.3, 0, 7); c.fill(); c.restore(); }
    rose(c, -12, -21, 3.8, '#c8202c'); rose(c, -2, -24.5, 4.4, '#e0508a'); rose(c, 7.6, -21.6, 3.4, '#f09030');
    realEye(c, 3.8, -2.8, 2.8, '#2a1408', o, s, 0.55); realEye(c, 11.8, -3.1, 2.3, '#2a1408', o, s, 0.55);
    c.fillStyle = '#16100f'; c.beginPath(); c.moveTo(-0.6, -6.2); c.quadraticCurveTo(4, -9.4, 7.6, -7.2); c.quadraticCurveTo(8.6, -6.6, 9.6, -7.3); c.quadraticCurveTo(12.6, -9.6, 15.6, -7.6); c.lineTo(15.4, -6.7); c.quadraticCurveTo(12.4, -8, 9.6, -6.2); c.quadraticCurveTo(8.6, -5.6, 7.6, -6.1); c.quadraticCurveTo(4, -7.8, -0.4, -5.2); c.closePath(); c.fill();  // the famous unibrow
    realNose(c, s, 0.97);
    c.strokeStyle = 'rgba(22,16,15,.3)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(9, 9.2); c.quadraticCurveTo(11.5, 8.4, 14, 9); c.stroke();    // faint mustache
    lips(c, o, '#a8202c', 11.4, 10.8);
    c.strokeStyle = '#c8a030'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-6.5, 6); c.lineTo(-6.5, 9); c.stroke();
    c.fillStyle = '#e0b040'; c.beginPath(); c.moveTo(-6.5, 9); c.lineTo(-4.4, 12.5); c.lineTo(-6.5, 16); c.lineTo(-8.6, 12.5); c.closePath(); c.fill(); c.strokeStyle = '#8a6a1a'; c.stroke();  // gold earring
  },
  monet(c, d, o) {
    const s = d.skin;
    ear(c, s, -7, 1);
    face(c, s, 1, 1, 0.1);
    c.fillStyle = 'rgba(220,80,70,.28)'; c.beginPath(); c.ellipse(8.4, 3.5, 3.8, 2.6, 0, 0, 7); c.fill();   // ruddy cheek
    strands(c, 'mo-side', ['#e8e6e0', '#c8c6c0'], 20, r => { const x = -12 + r() * 3, y = -10 + r() * 10; return [x, y, x + 0.5, y + 2, x, y + 4]; }, 1);
    const beard = () => { c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-9, 22, -2, 34); c.quadraticCurveTo(4, 42, 10, 34); c.quadraticCurveTo(17, 24, 15.6, 7); c.quadraticCurveTo(12, 9.6, 10, 9.2); c.quadraticCurveTo(4, 8, -6, 4); c.closePath(); };
    const g = c.createLinearGradient(0, 4, 0, 40); g.addColorStop(0, '#f4f2ec'); g.addColorStop(1, '#b8b6ae');
    beard(); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a8880'; c.lineWidth = 0.8; c.stroke();
    strands(c, 'mo-beard', ['#ffffff', '#c8c6be', '#9e9c94', '#e8e6de'], 110, r => { const x = -6 + r() * 20, y = 7 + r() * 24; return [x, y, x + (r() - 0.5) * 2, y + 4, x + (r() - 0.5) * 2, y + 8]; }, 0.9);
    c.fillStyle = '#eeece6'; c.beginPath(); c.moveTo(8, 9.6); c.quadraticCurveTo(12, 7.6, 16.6, 10.4); c.quadraticCurveTo(12, 11.6, 8, 9.6); c.fill();   // mustache
    realEye(c, 3.6, -2.4, 2.4, '#5a7aa0', o, s, 0.5); realEye(c, 11.6, -2.8, 2, '#5a7aa0', o, s, 0.5);
    c.strokeStyle = shade(s, 0.6); c.lineWidth = 0.5; for (const k of [-1, 0.5]) { c.beginPath(); c.moveTo(-0.4, -2 + k); c.lineTo(-2, -2.6 + k * 1.6); c.stroke(); }  // crow's feet
    brow(c, '#e4e2dc', 0, -5.8, 7, -6.2, 1.8, 1, -0.6); brow(c, '#e4e2dc', 9.4, -6.4, 14.6, -6.8, 1.5, 0.8, -0.4);
    c.fillStyle = 'rgba(220,90,80,.3)'; realNose(c, s, 1.03); c.beginPath(); c.arc(16.4, 4.6, 1.6, 0, 7); c.fill();
    if (o.hurt || o.happy) lips(c, o, '#a85a4a', 12, 12.2);
    c.fillStyle = '#34302c'; c.strokeStyle = '#141210'; c.lineWidth = 0.8;   // soft felt hat
    c.beginPath(); c.ellipse(1, -14, 19, 3.6, -0.05, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-10, -15); c.quadraticCurveTo(-11, -27, 1, -27); c.quadraticCurveTo(12, -27, 11, -15); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1a1816'; c.fillRect(-10.4, -18, 21.4, 2.4);
  },
  pollock(c, d, o) {
    const s = d.skin;
    ear(c, s, -7.2, 1.5, 1.05);
    face(c, s, 1.1, 1.06, 0.16);
    c.save(); facePath(c, 1.1, 1.06); c.clip();
    c.fillStyle = 'rgba(70,60,55,.22)'; c.beginPath(); c.moveTo(-4, 8); c.quadraticCurveTo(2, 22, 12, 19); c.quadraticCurveTo(17, 12, 15, 7.5); c.quadraticCurveTo(10, 12, -4, 8); c.fill();   // stubble shadow
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(3, -15, 9, 3.5, -0.1, 0, 7); c.fill();   // high bare forehead
    c.restore();
    c.fillStyle = '#4a3220'; c.beginPath(); c.moveTo(-12.6, -2); c.bezierCurveTo(-14, -14, -8, -19, -2, -19.5); c.quadraticCurveTo(-7, -14, -8, -2); c.closePath(); c.fill();   // receding hairline
    strands(c, 'po-hair', ['#5a3e28', '#3a2818', '#7a5a3a'], 30, r => { const x = -12 + r() * 6, y = -16 + r() * 13; return [x, y, x - 1, y + 2, x - 1.4, y + 4]; }, 1);
    for (let k = 0; k < 3; k++) { c.strokeStyle = shade(s, 0.55); c.lineWidth = 0.55; c.beginPath(); c.moveTo(0, -12.6 + k * 1.6); c.quadraticCurveTo(6, -14 + k * 1.6, 12, -12.4 + k * 1.6); c.stroke(); }
    realEye(c, 3.8, -1.6, 2.5, '#4e6e8c', o, s, 0.5); realEye(c, 11.8, -1.9, 2.1, '#4e6e8c', o, s, 0.5);
    brow(c, '#3a2818', -0.4, -5.2, 7, -3.9, 1.9, 1.2, 0.2); brow(c, '#3a2818', 9.6, -4, 15, -5.8, 1.6, 0.8, 0.2);   // scowl
    c.strokeStyle = shade(s, 0.5); c.lineWidth = 0.6; c.beginPath(); c.moveTo(7.8, -7.6); c.lineTo(8.2, -4.4); c.moveTo(9, -7.6); c.lineTo(9.2, -4.6); c.stroke();
    realNose(c, s, 1.02);
    lips(c, o, '#9a5a4a', 11.4, 12.4);
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(-3, -9, 0.9, 0, 7); c.fill(); c.fillStyle = '#e8c040'; c.beginPath(); c.arc(6, 14, 0.7, 0, 7); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(2, -15, 0.6, 0, 7); c.fill();
  },
  dali(c, d, o) {
    const s = d.skin;
    c.fillStyle = '#120e0c'; c.beginPath(); c.moveTo(-12, -6); c.quadraticCurveTo(-16, 8, -10, 16); c.lineTo(-5, 14); c.quadraticCurveTo(-9, 4, -7, -4); c.closePath(); c.fill();   // hair long at the back
    face(c, s, 0.9, 1.1, 0.16);
    c.fillStyle = '#120e0c'; c.beginPath(); c.moveTo(-12.6, -2); c.bezierCurveTo(-15, -20, 6, -23, 13.4, -11.5); c.quadraticCurveTo(5, -16.5, -3, -13); c.quadraticCurveTo(-7, -9, -8, 0); c.closePath(); c.fill();   // slicked-back hair
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.6; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(10 - k * 2, -13.5 + k * 0.6); c.quadraticCurveTo(0 - k, -18 + k, -11 + k * 0.4, -6 + k * 2); c.stroke(); }
    ear(c, s, -6.6, 2, 0.95);
    const stare = { hurt: o.hurt, happy: o.happy };
    realEye(c, 3.8, -3.4, 3.4, '#3a2414', stare, s, 0.34); realEye(c, 12.2, -3.8, 2.9, '#3a2414', stare, s, 0.34);   // wide surreal stare
    if (!o.hurt && !o.happy) { c.strokeStyle = '#2a1a14'; c.lineWidth = 0.6; c.beginPath(); c.arc(3.8, -2.8, 3.2, 0.4, 2.7); c.stroke(); }
    brow(c, '#120e0c', 0, -8.2, 7, -9.4, 1, 0.4, -2.2); brow(c, '#120e0c', 9.6, -9.4, 15, -9.6, 0.9, 0.3, -1.8);   // high arched brows
    realNose(c, s, 1.04);
    c.strokeStyle = '#0e0a08'; c.lineWidth = 0.9; c.lineCap = 'round';   // thin waxed mustache, tips pointing at the sky
    c.beginPath(); c.moveTo(11.5, 8.8); c.quadraticCurveTo(16.5, 9.6, 18, 5); c.quadraticCurveTo(18.8, 0, 20.4, -4);
    c.moveTo(11.5, 8.8); c.quadraticCurveTo(7.4, 9.6, 6.8, 5.4); c.quadraticCurveTo(6.4, 1.5, 5.2, -1.5); c.stroke();
    lips(c, o, '#9a5040', 11.8, 11.6);
  }
};

/* pose: idle walk jump crouch punch kick special block hit ko win super */
function drawFighterVector(c, d, x, y, face, pose, t, s = 1, o = {}) {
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
  if (o.p != null && o.p < 1) {   // in-between frames for sprite animation
    const L = (a, b) => [b[0] + (a[0] - b[0]) * o.p, b[1] + (a[1] - b[1]) * o.p];
    hF = L(hF, [22, -76 + cr]); eF = L(eF, [14, -88 + cr]); hB = L(hB, [-8, -78 + cr]); eB = L(eB, [-6, -90 + cr]);
    fF = L(fF, [16, 0]); fB = L(fB, [-12, 0]);
  }
  if (pose === 'hit') c.rotate(-0.12 * (o.p ?? 1));
  if (d.id === 'dali') { c.fillStyle = '#4a1d50'; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, sh[1]); c.lineTo(-44 + Math.sin(t * 0.15) * 6, -14 + cr); c.lineTo(4, hip[1] + 16); c.closePath(); c.fill(); c.stroke(); }
  limb(c, [sh, eB, hB], shade(d.col, 0.78), 9);
  limb(c, [hip, knee(hip, fB, bB), fB], shade(d.pants, 0.78), 11);
  limb(c, [hip, knee(hip, fF, bF), fF], d.pants, 11);
  for (const f of [fB, fF]) { c.fillStyle = '#2a1c16'; c.beginPath(); c.moveTo(f[0] - 6, f[1]); c.lineTo(f[0] - 5, f[1] - 6); c.quadraticCurveTo(f[0] + 8, f[1] - 7, f[0] + 14, f[1] - 1); c.lineTo(f[0] + 14, f[1] + 1); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(f[0] - 3, f[1] - 5, 9, 1.4); }
  const tx = -17, ty = sh[1] - 5, tw = 37, th = hip[1] - sh[1] + 13;
  const torso = () => { c.beginPath(); c.moveTo(tx + 3, ty); c.lineTo(tx + tw - 3, ty); c.quadraticCurveTo(tx + tw + 3, ty + 2, tx + tw + 1, ty + 14); c.lineTo(tx + tw - 4, ty + th); c.lineTo(tx + 6, ty + th); c.lineTo(tx - 1, ty + 14); c.quadraticCurveTo(tx - 3, ty + 2, tx + 3, ty); c.closePath(); };
  torso(); c.fillStyle = d.col; c.fill();
  c.save(); c.clip(); TORSO[d.id]?.(c, tx, ty, tw, th);
  const tg = c.createLinearGradient(tx, 0, tx + tw, 0); tg.addColorStop(0, 'rgba(0,0,0,.28)'); tg.addColorStop(0.45, 'rgba(255,255,255,.08)'); tg.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = tg; c.fillRect(tx - 4, ty, tw + 8, th);
  COLLAR[d.id]?.(c, tx, ty, tw, th);
  c.restore(); torso(); c.strokeStyle = '#1e1418'; c.lineWidth = 2; c.stroke();
  if (d.id === 'kahlo') { c.fillStyle = d.pants; c.beginPath(); c.moveTo(tx + 2, hip[1] - 4); c.lineTo(tx + tw - 2, hip[1] - 4); c.lineTo(tx + tw + 14, pose === 'kick' ? -34 : -16 + cr * 0.4); c.lineTo(tx - 16, -16 + cr * 0.4); c.closePath(); c.fill(); c.strokeStyle = '#1e1418'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(); c.strokeStyle = '#d8283c'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 12, -24 + cr * 0.4); c.lineTo(tx + tw + 10, -24 + cr * 0.4); c.stroke(); }
  limb(c, [sh, eF, hF], d.col, 11);
  c.fillStyle = d.skin; c.strokeStyle = shade(d.skin, 0.45); c.lineWidth = 1.4; for (const p of [hB, hF]) { c.beginPath(); c.ellipse(p[0], p[1], 5.2, 4.6, 0, 0, 7); c.fill(); c.stroke(); }
  if (pose === 'idle' || pose === 'walk' || pose === 'punch' || pose === 'jump') { c.strokeStyle = '#7a4a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(hF[0] - 4, hF[1] + 6); c.lineTo(hF[0] + 12, hF[1] - 14); c.stroke(); c.fillStyle = d.paints[0]; c.beginPath(); c.ellipse(hF[0] + 14, hF[1] - 17, 3.5, 6, 0.7, 0, 7); c.fill(); }
  if (pose === 'block') { c.fillStyle = '#c89b5e'; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.ellipse(38, -108 + cr, 17, 25, 0.1, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(34, -96 + cr, 4, 0, 7); c.fill(); d.paints.slice(0, 4).forEach((p, i) => { c.fillStyle = p; c.beginPath(); c.arc(40 + (i % 2) * 5, -124 + cr + i * 8, 3.5, 0, 7); c.fill(); }); }
  c.fillStyle = d.skin; c.fillRect(hd[0] - 6, hd[1] + 4, 12, 16);
  c.save(); c.translate(hd[0] + 2, hd[1] - 6); c.scale(1.4, 1.4); c.lineCap = 'round'; c.lineJoin = 'round';
  HEAD[d.id](c, d, { hurt: pose === 'hit' || pose === 'ko', happy: pose === 'win' || pose === 'super', t });
  if (d.shadow) { c.filter = 'none'; c.fillStyle = '#e03a3a'; c.beginPath(); c.arc(3.6, -2.8, 1.6, 0, 7); c.arc(11.8, -3.2, 1.4, 0, 7); c.fill(); }
  c.restore();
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
