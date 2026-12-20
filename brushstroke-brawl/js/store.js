/* Brushstroke Brawl: settings and high scores (saved in this browser) */
'use strict';

const SETTING_DEFS = [
  { key: 'music', label: 'Music', values: [true, false], names: ['On', 'Off'] },
  { key: 'sfx', label: 'Sound effects', values: [true, false], names: ['On', 'Off'] },
  { key: 'controls', label: 'Controls', values: ['simple', 'classic'], names: ['Simple: special button', 'Classic: combo inputs'] },
  { key: 'difficulty', label: 'Computer difficulty', values: ['easy', 'normal', 'hard'], names: ['Easy', 'Normal', 'Hard'] },
  { key: 'roundTime', label: 'Round time', values: [60, 99], names: ['60 seconds', '99 seconds'] },
  { key: 'touch', label: 'Touch buttons', values: ['auto', 'on', 'off'], names: ['Auto', 'On', 'Off'] }
];

const Store = {
  settings: { music: true, sfx: true, controls: 'simple', difficulty: 'normal', roundTime: 60, touch: 'auto' },
  scores: [],
  load() {
    try {
      const s = JSON.parse(localStorage.getItem('bb.settings') || '{}');
      for (const d of SETTING_DEFS) if (d.values.includes(s[d.key])) this.settings[d.key] = s[d.key];
      const h = JSON.parse(localStorage.getItem('bb.scores') || '[]');
      if (Array.isArray(h)) this.scores = h.filter(e => e && typeof e.score === 'number').slice(0, 10);
    } catch (e) { /* storage may be unavailable */ }
  },
  saveSettings() { try { localStorage.setItem('bb.settings', JSON.stringify(this.settings)); } catch (e) {} },
  cycle(key, dir = 1) {
    const d = SETTING_DEFS.find(x => x.key === key);
    const i = d.values.indexOf(this.settings[key]);
    this.settings[key] = d.values[(i + dir + d.values.length) % d.values.length];
    this.saveSettings();
  },
  valueName(key) {
    const d = SETTING_DEFS.find(x => x.key === key);
    return d.names[d.values.indexOf(this.settings[key])];
  },
  qualifies(score) {
    return score > 0 && (this.scores.length < 10 || score > this.scores[this.scores.length - 1].score);
  },
  addScore(entry) {
    this.scores.push(entry);
    this.scores.sort((a, b) => b.score - a.score);
    this.scores = this.scores.slice(0, 10);
    try { localStorage.setItem('bb.scores', JSON.stringify(this.scores)); } catch (e) {}
    return this.scores.indexOf(entry);
  }
};
Store.load();
