/* Critter Card Studio – card editor, renderer and local gallery. No build step, no dependencies. */
(() => {
  'use strict';

  // ---------- Types ----------
  const TYPES = {
    blaze:   { name: 'Blaze',   icon: '🔥', color: '#e2572b', light: '#ffc9a8', dark: '#8f2a10' },
    verdant: { name: 'Verdant', icon: '🌿', color: '#4caf50', light: '#c9eec2', dark: '#22652a' },
    tide:    { name: 'Tide',    icon: '💧', color: '#2f8fe0', light: '#bfe0fb', dark: '#174f86' },
    volt:    { name: 'Volt',    icon: '⚡', color: '#f2c318', light: '#fff1a6', dark: '#8d6d00' },
    mystic:  { name: 'Mystic',  icon: '🔮', color: '#a052d6', light: '#e8cdfa', dark: '#5a2385' },
    brawn:   { name: 'Brawn',   icon: '👊', color: '#c0763a', light: '#f2d3b5', dark: '#6b3a14' },
    neutral: { name: 'Neutral', icon: '⭐', color: '#b9b3a6', light: '#f1eee7', dark: '#6b665c' },
    umbra:   { name: 'Umbra',   icon: '🌙', color: '#3d4259', light: '#a9adc4', dark: '#161925' },
    alloy:   { name: 'Alloy',   icon: '⚙️', color: '#8f9aa6', light: '#dde3e9', dark: '#4a535d' },
  };
  const TYPE_KEYS = Object.keys(TYPES);
  const STAGE_LABEL = { basic: 'BASIC', stage1: 'STAGE 1', stage2: 'STAGE 2' };
  const RARITY = { common: '●', uncommon: '◆', rare: '★' };
  const W = 750, H = 1050;
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const FONT = '"Trebuchet MS","Segoe UI",system-ui,sans-serif';
  const STORE_DRAFT = 'ccs.draft.v1';
  const STORE_GALLERY = 'ccs.gallery.v1';
  const CARD_BRAND = (window.CCS_CONFIG && window.CCS_CONFIG.className) || 'Health Card Studio';

  // ---------- DOM ----------
  const form = document.getElementById('form');
  const canvas = document.getElementById('card');
  const ctx = canvas.getContext('2d');
  const images = { image: null, evoImage: null };      // HTMLImageElement
  const imageData = { image: null, evoImage: null };   // data URLs (for saving)

  // Fill type selects
  document.querySelectorAll('select[data-types]').forEach(sel => {
    if (sel.hasAttribute('data-blank')) sel.add(new Option('—', ''));
    TYPE_KEYS.forEach(k => sel.add(new Option(`${TYPES[k].icon} ${TYPES[k].name}`, k)));
  });
  const hpSel = document.getElementById('hpSelect');
  for (let hp = 30; hp <= 300; hp += 10) hpSel.add(new Option(hp, hp));

  const DEFAULTS = {
    type: 'blaze', hp: '70', atk1Cost1: 'blaze', atk2Cost1: 'blaze', atk2Cost2: 'neutral',
    weakType: 'tide', resType: '',
  };

  // ---------- State helpers ----------
  function readForm() {
    const s = {};
    for (const el of form.elements) {
      if (!el.name || el.type === 'file') continue;
      s[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    }
    return s;
  }
  function writeForm(s) {
    for (const el of form.elements) {
      if (!el.name || el.type === 'file' || !(el.name in s)) continue;
      if (el.type === 'checkbox') el.checked = !!s[el.name];
      else el.value = s[el.name];
    }
  }
  function loadImage(src) {
    return new Promise(res => {
      if (!src) return res(null);
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });
  }
  async function applyState(s, imgs = {}) {
    form.reset();
    writeForm({ ...DEFAULTS, ...s });
    imageData.image = imgs.image || null;
    imageData.evoImage = imgs.evoImage || null;
    images.image = await loadImage(imageData.image);
    images.evoImage = await loadImage(imageData.evoImage);
    render();
  }

  // Resize uploads so the gallery/localStorage stays small
  function fileToDataURL(file, maxSide) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onerror = rej;
      r.onload = async () => {
        const img = await loadImage(r.result);
        if (!img) return rej(new Error('Not an image'));
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.88));
      };
      r.readAsDataURL(file);
    });
  }

  // ---------- Drawing helpers ----------
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : (ctx.rect(x, y, w, h));
  }
  function wrap(text, x, y, maxW, lineH, maxLines = 99) {
    const words = String(text).split(/\s+/).filter(Boolean);
    let line = '', lines = [];
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…';
    }
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
    return lines.length * lineH;
  }
  function measureWrap(text, maxW, lineH, maxLines = 99) {
    if (!text) return 0;
    const words = String(text).split(/\s+/).filter(Boolean);
    let line = '', n = 0;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { n++; line = w; } else line = test;
    }
    if (line) n++;
    return Math.min(n, maxLines) * lineH;
  }
  function fitFont(text, weight, size, maxW, family = FONT) {
    let s = size;
    do { ctx.font = `${weight} ${s}px ${family}`; s -= 1; } while (ctx.measureText(text).width > maxW && s > 10);
  }
  function typeIcon(key, cx, cy, r) {
    const t = TYPES[key];
    if (!t) return;
    ctx.save();
    const g = ctx.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r);
    g.addColorStop(0, t.light); g.addColorStop(1, t.color);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = Math.max(1.5, r * .12); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
    ctx.font = `${Math.round(r * 1.15)}px ${EMOJI_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t.icon, cx, cy + r * .06);
    ctx.restore();
  }
  function drawCover(img, x, y, w, h, zoom = 1, panX = 0, panY = 0) {
    const s = Math.max(w / img.width, h / img.height) * zoom;
    const dw = img.width * s, dh = img.height * s;
    const dx = x + (w - dw) / 2 + panX * (dw - w) / 2;
    const dy = y + (h - dh) / 2 + panY * (dh - h) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }
  // Friendly placeholder critter, drawn in the card's type colour
  function placeholderCritter(t, x, y, w, h) {
    const cx = x + w / 2, cy = y + h * .58, r = h * .3;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath(); ctx.ellipse(cx, y + h * .9, r * 1.1, r * .18, 0, 0, Math.PI * 2); ctx.fill();
    // ears
    ctx.fillStyle = t.dark;
    [-1, 1].forEach(d => {
      ctx.beginPath();
      ctx.moveTo(cx + d * r * .35, cy - r * .75);
      ctx.lineTo(cx + d * r * .95, cy - r * 1.35);
      ctx.lineTo(cx + d * r * .9, cy - r * .45);
      ctx.fill();
    });
    // body
    const g = ctx.createRadialGradient(cx - r * .3, cy - r * .4, r * .2, cx, cy, r * 1.1);
    g.addColorStop(0, t.light); g.addColorStop(1, t.color);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.05, r * .92, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = t.dark; ctx.stroke();
    // eyes
    [-1, 1].forEach(d => {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(cx + d * r * .35, cy - r * .15, r * .2, r * .25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1f2230';
      ctx.beginPath(); ctx.arc(cx + d * r * .32, cy - r * .1, r * .11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(cx + d * r * .28, cy - r * .16, r * .04, 0, Math.PI * 2); ctx.fill();
    });
    // smile + cheeks
    ctx.strokeStyle = '#1f2230'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + r * .2, r * .18, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,110,110,.45)';
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.ellipse(cx + d * r * .62, cy + r * .15, r * .12, r * .08, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.font = `600 20px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Upload your own artwork →', cx, y + 34);
  }

  // ---------- Card renderer ----------
  function render() {
    const s = readForm();
    form.classList.toggle('evolved', s.stage !== 'basic');
    const t = TYPES[s.type] || TYPES.neutral;
    const legend = s.legend;
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = 'alphabetic';

    // Outer frame
    rr(0, 0, W, H, 34); ctx.fillStyle = '#1d1f2b'; ctx.fill();
    const fg = ctx.createLinearGradient(0, 0, W, H);
    if (legend) { fg.addColorStop(0, '#f7e08a'); fg.addColorStop(.5, '#fff6d0'); fg.addColorStop(1, '#d9a93a'); }
    else { fg.addColorStop(0, '#c9ccd8'); fg.addColorStop(1, '#8f93a5'); }
    rr(14, 14, W - 28, H - 28, 24); ctx.fillStyle = fg; ctx.fill();

    // Inner panel
    const bg = ctx.createLinearGradient(0, 30, 0, H - 30);
    bg.addColorStop(0, t.light); bg.addColorStop(.45, t.color); bg.addColorStop(1, t.dark);
    rr(28, 28, W - 56, H - 56, 18); ctx.fillStyle = bg; ctx.fill();
    // subtle diagonal texture
    ctx.save(); rr(28, 28, W - 56, H - 56, 18); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 14;
    for (let i = -H; i < W; i += 46) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); }
    ctx.restore();

    const evolved = s.stage !== 'basic';
    // Stage pill
    ctx.font = `800 17px ${FONT}`;
    const stageTxt = STAGE_LABEL[s.stage] || 'BASIC';
    const pillW = ctx.measureText(stageTxt).width + 24;
    const pillX = evolved ? 120 : 46;
    rr(pillX, 44, pillW, 26, 13); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
    ctx.fillStyle = '#1f2230'; ctx.textAlign = 'left'; ctx.fillText(stageTxt, pillX + 12, 63);

    // Evolves-from text and bubble
    if (evolved) {
      ctx.font = `italic 600 16px ${FONT}`; ctx.fillStyle = 'rgba(0,0,0,.65)';
      ctx.fillText(`Evolves from ${s.evolvesFrom || '???'}`, pillX + pillW + 10, 63);
      ctx.save();
      ctx.beginPath(); ctx.arc(82, 82, 44, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#d8b45a'; ctx.stroke();
      ctx.beginPath(); ctx.arc(82, 82, 40, 0, Math.PI * 2); ctx.clip();
      if (images.evoImage) drawCover(images.evoImage, 42, 42, 80, 80);
      else { ctx.fillStyle = t.light; ctx.fillRect(42, 42, 80, 80); ctx.font = `30px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.fillText('🥚', 82, 94); }
      ctx.restore();
    }

    // Name
    const name = (s.name || 'Unnamed') + (legend ? ' ★' : '');
    const nameX = evolved ? 132 : 48;
    ctx.textAlign = 'left'; ctx.fillStyle = '#1f2230';
    fitFont(name, '800', 44, 440 - (evolved ? 84 : 0));
    ctx.fillText(name, nameX, 112);

    // HP + type
    ctx.textAlign = 'right';
    ctx.font = `800 40px ${FONT}`; ctx.fillStyle = '#b3141b';
    const hpX = W - 102;
    ctx.fillText(s.hp, hpX, 112);
    const hpW = ctx.measureText(s.hp).width;
    ctx.font = `800 18px ${FONT}`; ctx.fillText('HP', hpX - hpW - 6, 110);
    typeIcon(s.type, W - 70, 98, 25);

    // Art window
    const ax = 54, ay = 132, aw = W - 108, ah = 410;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
    ctx.fillStyle = legend ? '#f1d27a' : '#d8b45a'; ctx.fillRect(ax - 8, ay - 8, aw + 16, ah + 16);
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.rect(ax, ay, aw, ah); ctx.clip();
    const ag = ctx.createRadialGradient(ax + aw / 2, ay + ah / 2, 20, ax + aw / 2, ay + ah / 2, aw * .7);
    ag.addColorStop(0, '#fffaf0'); ag.addColorStop(1, t.light);
    ctx.fillStyle = ag; ctx.fillRect(ax, ay, aw, ah);
    if (images.image) drawCover(images.image, ax, ay, aw, ah, +s.zoom, +s.panX, +s.panY);
    else placeholderCritter(t, ax, ay, aw, ah);
    if (legend) {
      const hg = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
      ['#ff5f6d', '#ffc371', '#fff36b', '#6bff95', '#5ec8ff', '#b06bff', '#ff5f6d'].forEach((c, i, a) => hg.addColorStop(i / (a.length - 1), c));
      ctx.globalAlpha = .2; ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = hg; ctx.fillRect(ax, ay, aw, ah);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .9;
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 18; i++) {
        const px = ax + ((i * 137) % aw), py = ay + ((i * 89) % ah), sz = 3 + (i % 4) * 2;
        ctx.beginPath(); ctx.moveTo(px, py - sz * 2); ctx.lineTo(px + sz * .5, py); ctx.lineTo(px, py + sz * 2); ctx.lineTo(px - sz * .5, py); ctx.fill();
        ctx.beginPath(); ctx.moveTo(px - sz * 2, py); ctx.lineTo(px, py + sz * .5); ctx.lineTo(px + sz * 2, py); ctx.lineTo(px, py - sz * .5); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Species strip
    rr(ax + 30, ay + ah + 12, aw - 60, 28, 14);
    ctx.fillStyle = legend ? '#f1d27a' : '#d8b45a'; ctx.fill();
    ctx.fillStyle = '#3a2d0b'; ctx.textAlign = 'center';
    fitFont(s.species || '', 'italic 600', 16, aw - 90);
    ctx.fillText(s.species || '', W / 2, ay + ah + 32);

    // ---- Body: ability + attacks ----
    const bodyTop = 600, bodyBottom = legend ? 838 : 870;
    const bx = 56, bw = W - 112;
    const blocks = [];
    if (s.abilityName || s.abilityText) blocks.push({ kind: 'ability', name: s.abilityName, text: s.abilityText });
    [1, 2].forEach(n => {
      const nm = s[`atk${n}Name`], tx = s[`atk${n}Text`];
      if (nm || tx) blocks.push({
        kind: 'attack', name: nm, text: tx, dmg: s[`atk${n}Dmg`],
        cost: [1, 2, 3, 4].map(i => s[`atk${n}Cost${i}`]).filter(Boolean),
      });
    });
    ctx.font = `17px ${FONT}`;
    const textLH = 22;
    const heights = blocks.map(b => 44 + measureWrap(b.text, bw - 10, textLH, 4));
    const total = heights.reduce((a, b) => a + b, 0);
    const gap = blocks.length > 1 ? Math.max(8, Math.min(30, (bodyBottom - bodyTop - total) / (blocks.length - 1))) : 0;
    let y = bodyTop + Math.max(0, (bodyBottom - bodyTop - total - gap * (blocks.length - 1)) / 2) - 6;
    ctx.fillStyle = '#fff';

    blocks.forEach((b, i) => {
      if (i > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx + 40, y - gap / 2); ctx.lineTo(bx + bw - 40, y - gap / 2); ctx.stroke();
      }
      if (b.kind === 'ability') {
        rr(bx, y, 104, 30, 8); ctx.fillStyle = '#b3141b'; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `italic 800 16px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('ABILITY', bx + 52, y + 21);
        ctx.textAlign = 'left'; ctx.fillStyle = '#b3141b';
        ctx.save(); ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 6;
        fitFont(b.name || '', '800', 28, bw - 124);
        ctx.fillText(b.name || '', bx + 118, y + 26);
        ctx.restore();
      } else {
        // cost icons
        const costs = b.cost.length ? b.cost : [];
        costs.forEach((c, j) => typeIcon(c, bx + 16 + j * 34, y + 16, 15));
        const nameStart = bx + Math.max(costs.length, 1) * 34 + 14;
        ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
        fitFont(b.name || '', '800', 30, bw - (nameStart - bx) - 90);
        ctx.fillText(b.name || '', nameStart, y + 26);
        if (b.dmg) { ctx.textAlign = 'right'; ctx.font = `800 34px ${FONT}`; ctx.fillText(b.dmg, bx + bw, y + 28); }
        ctx.restore();
      }
      if (b.text) {
        ctx.textAlign = 'left'; ctx.font = `17px ${FONT}`; ctx.fillStyle = '#fff';
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 3;
        wrap(b.text, bx + 4, y + 58, bw - 10, textLH, 4);
        ctx.restore();
      }
      y += heights[i] + gap;
    });

    // Legend rule
    if (legend) {
      rr(bx, 846, bw, 30, 8); ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fill();
      ctx.fillStyle = '#7a5600'; ctx.textAlign = 'center';
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText('★ Legend rule: when this card is knocked out, your opponent takes 2 prize cards.', W / 2, 866);
    }

    // ---- Weakness / resistance / retreat ----
    const sy = 884;
    rr(44, sy, W - 88, 54, 12); ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fill();
    const col = (W - 88) / 3;
    ctx.fillStyle = '#1f2230'; ctx.font = `700 14px ${FONT}`; ctx.textAlign = 'center';
    ['weakness', 'resistance', 'retreat'].forEach((l, i) => ctx.fillText(l, 44 + col * i + col / 2, sy + 18));
    const row = sy + 37;
    const pair = (cx, key, val) => {
      if (!key) { ctx.font = `700 18px ${FONT}`; ctx.fillText('—', cx, row + 6); return; }
      typeIcon(key, cx - 18, row, 13);
      ctx.font = `800 18px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(val, cx, row + 6); ctx.textAlign = 'center';
    };
    pair(44 + col / 2, s.weakType, s.weakVal);
    pair(44 + col * 1.5, s.resType, s.resVal);
    const rc = +s.retreat;
    if (!rc) { ctx.font = `700 18px ${FONT}`; ctx.fillText('0', 44 + col * 2.5, row + 6); }
    for (let i = 0; i < rc; i++) typeIcon('neutral', 44 + col * 2.5 - (rc - 1) * 15 + i * 30, row, 13);

    // ---- Flavor text ----
    const fy = 948;
    rr(44, fy, W - 88, 52, 10);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = `italic 14px ${FONT}`;
    wrap(s.flavor || '', 56, fy + 21, W - 112, 18, 2);

    // ---- Footer line ----
    ctx.font = `600 13px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.textAlign = 'left'; ctx.fillText(`Illus. ${s.illustrator || 'Unknown'}`, 48, 1022);
    ctx.textAlign = 'right'; ctx.fillText(`${s.number || ''}  ${RARITY[s.rarity] || ''}`, W - 48, 1022);
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.fillText(CARD_BRAND, W / 2, 1022);

    scheduleDraftSave();
  }

  // ---------- Draft autosave ----------
  let saveTimer;
  function scheduleDraftSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORE_DRAFT, JSON.stringify({ state: readForm(), images: imageData })); }
      catch { try { localStorage.setItem(STORE_DRAFT, JSON.stringify({ state: readForm(), images: {} })); } catch {} }
    }, 400);
  }

  // ---------- Events ----------
  form.addEventListener('input', render);
  form.addEventListener('change', async e => {
    const el = e.target;
    if (el.type === 'file' && el.files[0]) {
      try {
        imageData[el.name] = await fileToDataURL(el.files[0], el.name === 'image' ? 1400 : 400);
        images[el.name] = await loadImage(imageData[el.name]);
        if (el.name === 'image') { form.zoom.value = 1; form.panX.value = 0; form.panY.value = 0; }
      } catch { toast('That file could not be read as an image.'); }
    }
    render();
  });

  function slug() { return (readForm().name || 'card').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'card'; }

  document.getElementById('downloadBtn').onclick = () => {
    canvas.toBlob(b => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = `${slug()}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  };

  function openPrint(dataUrls, title) {
    const win = window.open('', '_blank');
    if (!win) { toast('Allow pop-ups to print.'); return; }
    const imgs = dataUrls.map(u => `<img src="${u}">`).join('');
    win.document.write(`<!DOCTYPE html><html><head><title>${title}</title><style>
      @page { size: A4; margin: 10mm; }
      body { margin: 0; font-family: sans-serif; }
      .sheet { display: flex; flex-wrap: wrap; gap: 2mm; }
      img { width: 63mm; height: 88mm; border-radius: 3mm; outline: 0.2mm dashed #999; outline-offset: .5mm; }
      p { font-size: 12px; color: #666; } @media print { p { display: none; } }
    </style></head><body><p>Print at 100% scale (turn off “fit to page”).</p><div class="sheet">${imgs}</div>
    <script>window.onload = () => setTimeout(() => window.print(), 300);<\/script></body></html>`);
    win.document.close();
  }
  document.getElementById('printBtn').onclick = () => openPrint([canvas.toDataURL('image/png')], readForm().name || 'Card');

  document.getElementById('resetBtn').onclick = async () => {
    if (!confirm('Start a new card? Your current card will be cleared (saved gallery cards are kept).')) return;
    try { localStorage.removeItem('ccs.cardId'); } catch {}
    form.querySelectorAll('input[type=file]').forEach(f => f.value = '');
    await applyState(Object.fromEntries(
      [...form.elements].filter(e => e.name && e.type !== 'file').map(e => [e.name, e.type === 'checkbox' ? false : (e.tagName === 'SELECT' ? e.options[0]?.value : '')])
    ));
    writeForm({ ...DEFAULTS, hp: '60', retreat: '1', zoom: 1, panX: 0, panY: 0, illustrator: 'You', number: '001/150', atk1Cost1: '', atk2Cost1: '', atk2Cost2: '', weakType: '' });
    render();
    document.getElementById('editor').scrollIntoView();
  };

  // ---------- Surprise me ----------
  const R = a => a[Math.floor(Math.random() * a.length)];
  const PRE = { blaze: ['Ember', 'Cinder', 'Flare', 'Scorch'], verdant: ['Sprout', 'Moss', 'Bramble', 'Fern'], tide: ['Ripple', 'Brine', 'Drizzle', 'Splash'], volt: ['Zap', 'Static', 'Jolt', 'Spark'], mystic: ['Wisp', 'Hex', 'Rune', 'Glim'], brawn: ['Rock', 'Bash', 'Grit', 'Boulder'], neutral: ['Fluff', 'Patch', 'Whisk', 'Nib'], umbra: ['Shade', 'Dusk', 'Gloom', 'Murk'], alloy: ['Bolt', 'Rivet', 'Chrome', 'Gear'] };
  const SUF = ['pup', 'ling', 'fox', 'mite', 'claw', 'wing', 'tail', 'kit', 'toad', 'bun', 'owl', 'roo'];
  const MOVES = { blaze: ['Flame Burst', 'Hot Paws', 'Smolder'], verdant: ['Leaf Slice', 'Root Grip', 'Bloom Beam'], tide: ['Bubble Pop', 'Tidal Slam', 'Soak'], volt: ['Shock Snap', 'Thunder Dash', 'Charge Up'], mystic: ['Mind Twist', 'Star Gaze', 'Hex Ray'], brawn: ['Body Slam', 'Rock Toss', 'Headbutt'], neutral: ['Tackle', 'Scratch', 'Quick Hop'], umbra: ['Shadow Bite', 'Night Sneak', 'Gloom Fang'], alloy: ['Iron Spin', 'Gear Crunch', 'Metal Clang'] };
  const EFFECTS = ['Flip a coin. If heads, the defending creature is now Asleep.', 'Discard an energy attached to this creature.', 'Heal 20 damage from this creature.', 'This attack does 10 damage to each of your opponent\'s benched creatures.', 'Flip 2 coins. This attack does 30 damage for each heads.', 'Draw a card.', ''];
  const WEAK = { blaze: 'tide', verdant: 'blaze', tide: 'volt', volt: 'brawn', mystic: 'umbra', brawn: 'mystic', neutral: 'brawn', umbra: 'brawn', alloy: 'blaze' };
  document.getElementById('randomBtn').onclick = () => {
    const type = R(TYPE_KEYS);
    const stage = R(['basic', 'basic', 'stage1', 'stage2']);
    const hpBase = { basic: 50, stage1: 90, stage2: 130 }[stage];
    const [m1, m2] = [...MOVES[type]].sort(() => Math.random() - .5);
    writeForm({
      type, stage, hp: String(hpBase + 10 * Math.floor(Math.random() * 4)),
      name: R(PRE[type]) + R(SUF), evolvesFrom: stage !== 'basic' ? R(PRE[type]) + R(SUF) : '',
      atk1Name: m1, atk1Dmg: String(R([10, 20, 30])), atk1Text: R(EFFECTS), atk1Cost1: type, atk1Cost2: '', atk1Cost3: '', atk1Cost4: '',
      atk2Name: m2, atk2Dmg: String(R([50, 60, 80, 100]) + (stage === 'stage2' ? 40 : 0)), atk2Text: R(EFFECTS),
      atk2Cost1: type, atk2Cost2: type, atk2Cost3: R(['neutral', '']), atk2Cost4: '',
      weakType: WEAK[type], resType: R(['', '', R(TYPE_KEYS)]), retreat: String(R([0, 1, 1, 2, 3])),
      legend: Math.random() < .15, abilityName: '', abilityText: '',
    });
    render();
  };

  // ---------- Gallery ----------
  const grid = document.getElementById('galleryGrid');
  function getGallery() { try { return JSON.parse(localStorage.getItem(STORE_GALLERY)) || []; } catch { return []; } }
  function setGallery(g) {
    try { localStorage.setItem(STORE_GALLERY, JSON.stringify(g)); return true; }
    catch { toast('Browser storage is full – export and delete some cards.'); return false; }
  }
  function thumb() {
    const c = document.createElement('canvas'); c.width = 375; c.height = 525;
    c.getContext('2d').drawImage(canvas, 0, 0, 375, 525);
    return c.toDataURL('image/jpeg', 0.85);
  }
  function renderGallery() {
    const g = getGallery().sort((a, b) => (b.fav - a.fav) || (b.created - a.created));
    grid.innerHTML = '';
    if (!g.length) { grid.innerHTML = '<div class="gallery-empty">No saved cards yet. Make one and hit “Save to gallery”.</div>'; return; }
    g.forEach(card => {
      const el = document.createElement('div'); el.className = 'gallery-card';
      const img = new Image(); img.src = card.thumb; img.alt = card.state.name || 'Card'; img.title = 'Open in editor';
      img.onclick = async () => { try { localStorage.setItem('ccs.cardId', card.id); } catch {} await applyState(card.state, card.images); document.getElementById('editor').scrollIntoView(); toast(`Loaded ${card.state.name || 'card'}`); };
      const row = document.createElement('div'); row.className = 'row';
      const fav = document.createElement('button'); fav.className = 'fav' + (card.fav ? ' on' : ''); fav.textContent = card.fav ? '★' : '☆'; fav.title = 'Favorite';
      fav.onclick = () => { const all = getGallery(); const c = all.find(x => x.id === card.id); c.fav = !c.fav; setGallery(all); renderGallery(); };
      const nm = document.createElement('span'); nm.textContent = card.state.name || 'Untitled';
      const del = document.createElement('button'); del.textContent = '🗑'; del.title = 'Delete';
      del.onclick = () => { if (confirm(`Delete ${card.state.name || 'this card'} from the gallery?`)) { setGallery(getGallery().filter(x => x.id !== card.id)); renderGallery(); } };
      row.append(fav, nm, del); el.append(img, row); grid.append(el);
    });
  }
  document.getElementById('saveBtn').onclick = () => {
    const g = getGallery();
    g.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), created: Date.now(), fav: false, state: readForm(), images: { ...imageData }, thumb: thumb() });
    if (setGallery(g)) { renderGallery(); toast('Saved to your gallery ★'); }
  };
  document.getElementById('printSheetBtn').onclick = () => {
    const g = getGallery().sort((a, b) => (b.fav - a.fav) || (b.created - a.created)).slice(0, 9);
    if (!g.length) return toast('Save some cards first.');
    openPrint(g.map(c => c.thumb), 'Card sheet');
  };
  document.getElementById('exportBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(getGallery())], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'critter-cards.json'; a.click();
  };
  document.getElementById('importFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const incoming = JSON.parse(await f.text());
      if (!Array.isArray(incoming)) throw 0;
      const g = getGallery(); const ids = new Set(g.map(c => c.id));
      const clean = incoming.filter(c => c && c.id && c.state && typeof c.thumb === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(c.thumb) && !ids.has(c.id));
      if (setGallery(g.concat(clean))) { renderGallery(); toast(`Imported ${clean.length} card(s)`); }
    } catch { toast('That file is not a card export.'); }
    e.target.value = '';
  };

  // ---------- Turn in to teacher ----------
  const CFG = window.CCS_CONFIG || {};
  const API = (CFG.apiUrl || '').trim().replace(/\/+$/, '');   // Cloudflare Worker
  const SHEET = API || (CFG.sheetUrl || '').trim();               // any online turn-in
  const STORE_STUDENT = 'ccs.student.v1';
  const dlg = document.getElementById('turninDlg');
  const tiName = document.getElementById('tiName');
  const tiPeriod = document.getElementById('tiPeriod');
  const tiNote = document.getElementById('tiNote');
  const tiMsg = document.getElementById('tiMsg');
  const tiSend = document.getElementById('tiSend');
  (CFG.periods || ['1', '2', '3', '4', '5']).forEach(p => tiPeriod.add(new Option(`Period ${p}`, p)));
  document.getElementById('turninHow').textContent = SHEET
    ? 'Your card goes straight to your teacher. You can turn in the same card again after changing it.'
    : 'This downloads a turn-in file. Upload that file to the assignment your teacher gave you.';
  tiSend.textContent = SHEET ? 'Turn in' : 'Download turn-in file';

  // Card image to send. Cloudflare takes the full-size card; a Google Sheets cell holds 50,000 characters max.
  function turninThumb() {
    if (API) return canvas.toDataURL('image/jpeg', 0.88);
    for (const [w, h] of [[420, 588], [360, 504], [300, 420]]) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(canvas, 0, 0, w, h);
      for (let q = 0.82; q >= 0.4; q -= 0.08) {
        const url = c.toDataURL('image/jpeg', q);
        if (url.length < 45000) return url;
      }
    }
    return null;
  }
  // Each card in the editor keeps an id, so turning it in again replaces the old copy
  function cardId() {
    let id; try { id = localStorage.getItem('ccs.cardId'); } catch {}
    if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); try { localStorage.setItem('ccs.cardId', id); } catch {} }
    return id;
  }

  document.getElementById('turninBtn').onclick = () => {
    let st = {}; try { st = JSON.parse(localStorage.getItem(STORE_STUDENT)) || {}; } catch {}
    tiName.value = st.name || ''; if (st.period) tiPeriod.value = st.period;
    tiNote.value = ''; tiMsg.textContent = ''; tiMsg.className = 'ti-msg'; tiSend.disabled = false;
    dlg.showModal(); (st.name ? tiNote : tiName).focus();
  };
  document.getElementById('tiCancel').onclick = () => dlg.close();
  document.getElementById('turninForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name = tiName.value.trim();
    if (name.length < 2) { tiMsg.textContent = 'Type your name so your teacher knows whose card it is.'; tiMsg.className = 'ti-msg err'; tiName.focus(); return; }
    try { localStorage.setItem(STORE_STUDENT, JSON.stringify({ name, period: tiPeriod.value })); } catch {}
    const thumbUrl = turninThumb();
    const payload = {
      app: 'HealthCardStudio', id: cardId(), name, period: tiPeriod.value, note: tiNote.value.trim(),
      card: readForm(), thumb: thumbUrl, submitted: new Date().toISOString(),
    };
    if (!SHEET) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `turnin-${name.replace(/[^A-Za-z0-9]+/g, '-')}-${slug()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      dlg.close(); toast('Turn-in file downloaded – upload it to your assignment.');
      return;
    }
    tiSend.disabled = true; tiMsg.textContent = 'Sending…'; tiMsg.className = 'ti-msg';
    try {
      // text/plain keeps this a "simple" request, which Apps Script accepts from any site.
      const r = await fetch(API ? `${API}/turnin` : SHEET, { method: 'POST', body: JSON.stringify({ action: 'turnin', ...payload }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'failed');
      dlg.close(); toast('Turned in! Your teacher can see your card ✔');
    } catch {
      tiSend.disabled = false;
      tiMsg.textContent = 'Could not reach your teacher’s list. Check your internet and try again, or click “Download PNG” and hand that in.';
      tiMsg.className = 'ti-msg err';
    }
  });

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Boot ----------
  (async () => {
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(STORE_DRAFT)); } catch {}
    if (draft && draft.state) await applyState(draft.state, draft.images || {});
    else { writeForm(DEFAULTS); render(); }
    renderGallery();
    // Re-render once web fonts/emoji are ready
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  })();
})();
