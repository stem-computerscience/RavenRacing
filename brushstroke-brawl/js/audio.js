/* Brushstroke Brawl: sound effects and chiptune music, all made with Web Audio */
'use strict';

let ac = null, musicGain = null, sfxGain = null;
function audio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(ac.destination);
      sfxGain = ac.createGain(); sfxGain.gain.value = 1; sfxGain.connect(ac.destination);
    } catch (e) { ac = null; }
  }
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function tone(f, d = 0.1, type = 'square', slide = 0, vol = 0.06, when = 0, out = null) {
  if (!ac) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out || sfxGain); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.12, vol = 0.15, when = 0, out = null, freq = 1600) {
  if (!ac) return;
  const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter();
  fl.type = 'lowpass'; fl.frequency.value = freq; s.buffer = b; g.gain.value = vol;
  s.connect(fl); fl.connect(g); g.connect(out || sfxGain); s.start(ac.currentTime + when);
}

const sfxOn = () => ac && Store.settings.sfx;
const SFX = {
  hit() { if (sfxOn()) { noise(0.12, 0.22); tone(150, 0.12, 'square', -90, 0.05); } },
  block() { if (sfxOn()) tone(560, 0.06, 'triangle', 0, 0.06); },
  whiff() { if (sfxOn()) noise(0.05, 0.04); },
  jump() { if (sfxOn()) tone(260, 0.1, 'triangle', 200, 0.04); },
  special() { if (sfxOn()) tone(300, 0.25, 'sawtooth', 500, 0.04); },
  sup() { if (sfxOn()) { tone(200, 0.7, 'sawtooth', 800, 0.06); tone(300, 0.7, 'square', 900, 0.03); } },
  ko() { if (sfxOn()) tone(420, 1, 'sawtooth', -360, 0.08); },
  sel() { if (sfxOn()) tone(660, 0.06, 'square', 0, 0.04); },
  ok() { if (sfxOn()) { tone(523, 0.08, 'square', 0, 0.05); tone(784, 0.14, 'square', 0, 0.05, 0.08); } },
  no() { if (sfxOn()) tone(140, 0.18, 'square', -40, 0.05); },
  heal() { if (sfxOn()) tone(700, 0.2, 'sine', 500, 0.05); },
  win() { if (sfxOn()) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'square', 0, 0.05, i * 0.12)); }
};

/* ---- music: a tiny step sequencer ---- */
const NOTE = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, ((+m[3] + 1) * 12 + base - 69) / 12); };
const seq = s => s.split(' ').map(x => (x === '-' ? null : NOTE(x)));
const SONGS = {
  menu: {
    bpm: 108, lead: 'triangle', bass: 'triangle',
    leadNotes: seq('E5 G5 C6 G5 E5 G5 C6 G5 C5 E5 A5 E5 C5 E5 A5 E5 A4 C5 F5 C5 A4 C5 F5 C5 B4 D5 G5 D5 B4 D5 G5 B5'),
    bassNotes: seq('C3 - - - C3 - - - A2 - - - A2 - - - F2 - - - F2 - - - G2 - - - G2 - - -'),
    hat: false
  },
  fight: {
    bpm: 140, lead: 'square', bass: 'sawtooth',
    leadNotes: seq('A4 C5 E5 C5 A4 E5 D5 C5 B4 D5 G5 D5 B4 G5 F5 D5 A4 C5 F5 C5 A4 F5 E5 C5 G#4 B4 E5 B4 G#4 E5 D5 B4 ' +
                   'E5 - E5 D5 C5 - A4 - D5 - D5 C5 B4 - G4 - C5 - C5 B4 A4 - F4 - B4 - G#4 - E4 - - -'),
    bassNotes: seq('A2 A2 A3 A2 A2 A2 A3 A2 G2 G2 G3 G2 G2 G2 G3 G2 F2 F2 F3 F2 F2 F2 F3 F2 E2 E2 E3 E2 E2 E2 G#2 E2'),
    hat: true
  },
  boss: {
    bpm: 150, lead: 'square', bass: 'sawtooth',
    leadNotes: seq('D5 - F5 D5 A5 - G#5 - G5 - F5 - E5 - C#5 - D5 - F5 D5 A5 - C6 - A#5 - A5 - G5 - E5 -'),
    bassNotes: seq('D2 D2 D3 D2 D2 D2 D3 D2 A#1 A#1 A#2 A#1 A1 A1 A2 A1 D2 D2 D3 D2 D2 D2 D3 D2 G1 G1 G2 G1 A1 A1 A2 C#2'),
    hat: true
  }
};
const Music = {
  song: null, step: 0, next: 0, timer: null,
  play(name) {
    if (this.song === name) return;
    this.song = name; this.step = 0; this.next = ac ? ac.currentTime + 0.05 : 0;
    if (!this.timer) this.timer = setInterval(() => this.pump(), 30);
  },
  stop() { this.song = null; },
  pump() {
    if (!ac || !this.song || !Store.settings.music) { if (ac) this.next = ac.currentTime + 0.05; return; }
    const s = SONGS[this.song], dt = 60 / s.bpm / 2;
    if (this.next < ac.currentTime) this.next = ac.currentTime + 0.02;
    while (this.next < ac.currentTime + 0.15) {
      const w = this.next - ac.currentTime;
      const l = s.leadNotes[this.step % s.leadNotes.length], b = s.bassNotes[this.step % s.bassNotes.length];
      if (l) tone(l, dt * 0.9, s.lead, 0, 0.05, w, musicGain);
      if (b) tone(b, dt * 0.95, s.bass, 0, 0.07, w, musicGain);
      if (s.hat && this.step % 2 === 1) noise(0.03, 0.05, w, musicGain, 7000);
      if (s.hat && this.step % 8 === 0) tone(110, 0.12, 'sine', -60, 0.2, w, musicGain);
      this.step++; this.next += dt;
    }
  }
};
