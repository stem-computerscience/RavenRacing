/* Health Card Studio – teacher dashboard. Reads turned-in cards from the class Google Sheet
   (via Apps Script) and/or from turn-in files dropped onto the page. */
(() => {
  'use strict';
  const CFG = window.CCS_CONFIG || {};
  const API = (CFG.apiUrl || '').trim().replace(/\/+$/, '');   // Cloudflare Worker
  const URL_ = API || (CFG.sheetUrl || '').trim();
  const STORE_KEY = 'ccs.teacher.key';
  const STORE_FILES = 'ccs.teacher.files.v1';
  const STORE_LOCALFB = 'ccs.teacher.localFeedback.v1';
  const TYPES = { blaze: '🔥 Blaze', verdant: '🌿 Verdant', tide: '💧 Tide', volt: '⚡ Volt', mystic: '🔮 Mystic', brawn: '👊 Brawn', neutral: '⭐ Neutral', umbra: '🌙 Umbra', alloy: '⚙️ Alloy' };
  const STAGES = { basic: 'Basic', stage1: 'Stage 1', stage2: 'Stage 2' };
  const THUMB_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

  const $ = id => document.getElementById(id);
  let sheetCards = [];   // from Google Sheet
  let fileCards = load(STORE_FILES, []);
  let localFb = load(STORE_LOCALFB, {});
  let teacherKey = '';
  try { teacherKey = sessionStorage.getItem(STORE_KEY) || ''; } catch {}
  let current = null;

  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast('Browser storage is full.'); return false; } }
  function msg(el, text, kind = '') { el.textContent = text; el.className = 't-msg' + (kind ? ' ' + kind : ''); }
  function when(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  // ---------- Setup ----------
  $('tSource').textContent = URL_
    ? `Connected to the class ${API ? 'turn-in server' : 'Google Sheet'}. Enter your teacher key to load turned-in cards.`
    : `No turn-in server connected yet (see readme.md). Drop students’ turn-in files below to see their cards.`;
  if (!URL_) $('tKeyForm').hidden = true;
  $('tPeriod').add(new Option('All', ''));
  (CFG.periods || []).forEach(p => $('tPeriod').add(new Option(`Period ${p}`, p)));
  $('tType').add(new Option('All', ''));
  Object.entries(TYPES).forEach(([k, v]) => $('tType').add(new Option(v, k)));
  if (teacherKey) $('tKey').value = teacherKey;

  // ---------- Data ----------
  function allCards() {
    const files = fileCards.map(c => ({ ...c, source: 'file', ...(localFb[c.id] || {}) }));
    const sheet = sheetCards.map(c => ({ ...c, source: 'sheet' }));
    const ids = new Set(sheet.map(c => c.id));
    return sheet.concat(files.filter(c => !ids.has(c.id)));
  }
  function filtered() {
    const per = $('tPeriod').value, type = $('tType').value, q = $('tSearch').value.trim().toLowerCase();
    const star = $('tStarred').checked, nofb = $('tNoFeedback').checked;
    const sort = $('tSort').value;
    return allCards().filter(c =>
      (!per || String(c.period) === per) &&
      (!type || (c.card || {}).type === type) &&
      (!star || c.starred) && (!nofb || !c.feedback) &&
      (!q || `${c.name} ${(c.card || {}).name || ''}`.toLowerCase().includes(q))
    ).sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'period') return String(a.period).localeCompare(String(b.period), undefined, { numeric: true }) || a.name.localeCompare(b.name);
      if (sort === 'card') return String((a.card || {}).name || '').localeCompare(String((b.card || {}).name || ''));
      return new Date(b.submitted) - new Date(a.submitted);
    });
  }

  async function loadSheet() {
    if (!URL_) return;
    if (!teacherKey) { msg($('tMsg'), 'Type your teacher key to load the class.'); return; }
    msg($('tMsg'), 'Loading…');
    try {
      const r = API
        ? await fetch(`${API}/cards`, { headers: { Authorization: `Bearer ${teacherKey}` } })
        : await fetch(`${URL_}?action=all&key=${encodeURIComponent(teacherKey)}`);
      const j = await r.json();
      if (!j.ok) {
        msg($('tMsg'), j.error === 'bad_key' ? `That key doesn’t match the TEACHER_KEY ${API ? 'secret on your Cloudflare Worker' : 'in your Apps Script (and it must not be the default)'}.` : 'The server returned an error.', 'err');
        return;
      }
      sheetCards = (j.cards || []).filter(c => THUMB_RE.test(c.thumb));
      try { sessionStorage.setItem(STORE_KEY, teacherKey); } catch {}
      msg($('tMsg'), `Loaded ${sheetCards.length} card${sheetCards.length === 1 ? '' : 's'} · ${new Date().toLocaleTimeString()}`, 'ok');
      draw();
    } catch {
      msg($('tMsg'), (API ? 'Couldn’t reach the Cloudflare Worker. Check apiUrl in config.js.' : 'Couldn’t reach the Google Sheet. Check the sheetUrl in config.js and that the web app is deployed for “Anyone”.'), 'err');
    }
  }

  // ---------- Drawing ----------
  function tile(n, label) { return `<div class="t-tile"><b>${n}</b><span>${label}</span></div>`; }
  function draw() {
    const all = allCards();
    const students = new Set(all.map(c => `${c.name.toLowerCase()}|${c.period}`));
    const week = Date.now() - 7 * 864e5;
    $('tTiles').innerHTML =
      tile(all.length, 'cards turned in') +
      tile(students.size, 'students') +
      tile(all.filter(c => new Date(c.submitted) > week).length, 'in the last 7 days') +
      tile(all.filter(c => !c.feedback).length, 'need feedback');

    const list = filtered();
    $('tCount').textContent = `${list.length} shown`;
    const grid = $('tGrid'); grid.innerHTML = '';
    if (!list.length) {
      const e = document.createElement('div'); e.className = 't-empty';
      e.textContent = all.length ? 'No cards match these filters.' : (URL_ ? 'No cards yet. Load the class with your key, or add turn-in files below.' : 'No cards yet. Add turn-in files below.');
      grid.append(e); return;
    }
    list.forEach(c => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 't-card';
      const img = new Image(); img.src = c.thumb; img.alt = `${(c.card || {}).name || 'Card'} by ${c.name}`; img.loading = 'lazy';
      const who = document.createElement('div'); who.className = 'who'; who.textContent = c.name;
      const sub = document.createElement('div'); sub.className = 'sub';
      sub.textContent = `P${c.period} · ${(c.card || {}).name || 'Untitled'} · ${when(c.submitted)}`;
      b.append(img, who, sub);
      if (c.starred) { const s = document.createElement('span'); s.className = 't-badge star'; s.textContent = '★'; b.append(s); }
      if (c.feedback) { const s = document.createElement('span'); s.className = 't-badge'; s.textContent = '✔ feedback'; b.append(s); }
      if (c.source === 'file') b.title = 'From a turn-in file';
      b.onclick = () => openCard(c);
      grid.append(b);
    });
  }

  // ---------- Detail dialog ----------
  function openCard(c) {
    current = c;
    const k = c.card || {};
    $('dImg').src = c.thumb; $('dImg').alt = k.name || 'Card';
    $('dTitle').textContent = k.name || 'Untitled card';
    $('dMeta').textContent = `${c.name} · Period ${c.period} · turned in ${when(c.submitted)}${c.source === 'file' ? ' · from file' : ''}`;
    $('dNote').textContent = c.note ? `Student note: ${c.note}` : '';
    const rows = [
      ['Type', TYPES[k.type] || k.type], ['HP', k.hp], ['Stage', STAGES[k.stage] + (k.evolvesFrom ? ` (from ${k.evolvesFrom})` : '')],
      ['Legend', String(k.legend).toLowerCase() === 'true' ? 'Yes' : ''],
      ['Ability', [k.abilityName, k.abilityText].filter(Boolean).join(' — ')],
      ['Attack 1', [k.atk1Name, k.atk1Dmg, k.atk1Text].filter(Boolean).join(' · ')],
      ['Attack 2', [k.atk2Name, k.atk2Dmg, k.atk2Text].filter(Boolean).join(' · ')],
      ['Weakness', k.weakType ? `${TYPES[k.weakType] || k.weakType} ${k.weakVal}` : ''],
      ['Resistance', k.resType ? `${TYPES[k.resType] || k.resType} ${k.resVal}` : ''],
      ['Retreat', k.retreat], ['Species', k.species], ['Flavor', k.flavor], ['Illustrator', k.illustrator],
    ].filter(r => r[1] !== undefined && r[1] !== '' && r[1] !== null);
    const dl = $('dDetails'); dl.innerHTML = '';
    rows.forEach(([a, b]) => { const dt = document.createElement('dt'); dt.textContent = a; const dd = document.createElement('dd'); dd.textContent = b; dl.append(dt, dd); });
    $('dFeedback').value = c.feedback || ''; $('dStar').checked = !!c.starred;
    msg($('dMsg'), '');
    $('tDlg').showModal();
  }
  $('dClose').onclick = () => $('tDlg').close();
  $('tDlg').addEventListener('click', e => { if (e.target === $('tDlg')) $('tDlg').close(); });

  async function postTeacher(body) {
    if (API) {
      const id = encodeURIComponent(body.id);
      const r = body.action === 'delete'
        ? await fetch(`${API}/cards/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${teacherKey}` } })
        : await fetch(`${API}/cards/${id}/feedback`, { method: 'POST', headers: { Authorization: `Bearer ${teacherKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ feedback: body.feedback, starred: body.starred }) });
      return r.json();
    }
    const r = await fetch(URL_, { method: 'POST', body: JSON.stringify({ ...body, key: teacherKey }) });
    return r.json();
  }

  $('dSave').onclick = async () => {
    const c = current; if (!c) return;
    const feedback = $('dFeedback').value.trim(), starred = $('dStar').checked;
    if (c.source === 'file') {
      localFb[c.id] = { feedback, starred }; store(STORE_LOCALFB, localFb);
      msg($('dMsg'), 'Saved in this browser.', 'ok'); draw(); return;
    }
    msg($('dMsg'), 'Saving…');
    try {
      const j = await postTeacher({ action: 'feedback', id: c.id, feedback, starred });
      if (!j.ok) throw 0;
      Object.assign(sheetCards.find(x => x.id === c.id) || {}, { feedback, starred });
      msg($('dMsg'), 'Saved.', 'ok'); draw();
    } catch { msg($('dMsg'), 'Couldn’t save. Check your connection and key.', 'err'); }
  };

  $('dDelete').onclick = async () => {
    const c = current; if (!c) return;
    if (!confirm(`Delete ${c.name}'s card “${(c.card || {}).name || 'Untitled'}”? This can't be undone.`)) return;
    if (c.source === 'file') {
      fileCards = fileCards.filter(x => x.id !== c.id); store(STORE_FILES, fileCards);
    } else {
      try { const j = await postTeacher({ action: 'delete', id: c.id }); if (!j.ok) throw 0; }
      catch { msg($('dMsg'), 'Couldn’t delete. Check your connection and key.', 'err'); return; }
      sheetCards = sheetCards.filter(x => x.id !== c.id);
    }
    $('tDlg').close(); draw(); toast('Card deleted');
  };

  $('dDownload').onclick = () => {
    const c = current; if (!c) return;
    const a = document.createElement('a'); a.href = c.thumb;
    a.download = `${c.name}-${(c.card || {}).name || 'card'}.jpg`.replace(/[^A-Za-z0-9.\-]+/g, '-');
    document.body.appendChild(a); a.click(); a.remove();
  };

  // ---------- Toolbar ----------
  ['tPeriod', 'tType', 'tSort', 'tStarred', 'tNoFeedback'].forEach(id => $(id).addEventListener('change', draw));
  $('tSearch').addEventListener('input', draw);
  $('tKeyForm').addEventListener('submit', e => { e.preventDefault(); teacherKey = $('tKey').value.trim(); loadSheet(); });
  $('tRefresh').onclick = () => { if (URL_) loadSheet(); else draw(); };

  $('tCsv').onclick = () => {
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Student', 'Period', 'Card name', 'Type', 'HP', 'Stage', 'Attack 1', 'Attack 2', 'Ability', 'Student note', 'Turned in', 'Starred', 'Feedback'];
    const lines = filtered().map(c => { const k = c.card || {}; return [c.name, c.period, k.name, (TYPES[k.type] || '').replace(/^\S+\s/, ''), k.hp, STAGES[k.stage], k.atk1Name, k.atk2Name, k.abilityName, c.note, c.submitted, c.starred ? 'yes' : '', c.feedback].map(q).join(','); });
    const blob = new Blob([[head.map(q).join(','), ...lines].join('\r\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'health-cards.csv';
    document.body.appendChild(a); a.click(); a.remove();
  };

  $('tPrint').onclick = () => {
    const list = filtered(); if (!list.length) return toast('No cards to print.');
    const win = window.open('', '_blank'); if (!win) return toast('Allow pop-ups to print.');
    const imgs = list.map(c => `<img src="${c.thumb}">`).join('');  // thumbs are validated data URLs
    win.document.write(`<!DOCTYPE html><html><head><title>Class cards</title><style>
      @page { size: A4; margin: 10mm; } body { margin: 0; }
      .sheet { display: flex; flex-wrap: wrap; gap: 2mm; }
      img { width: 63mm; height: 88mm; border-radius: 3mm; break-inside: avoid; }
    </style></head><body><div class="sheet">${imgs}</div>
    <script>window.onload = () => setTimeout(() => window.print(), 300);<\/script></body></html>`);
    win.document.close();
  };

  // ---------- Turn-in files ----------
  async function addFiles(files) {
    let added = 0, bad = 0;
    const ids = new Set(fileCards.map(c => c.id));
    for (const f of files) {
      try {
        const d = JSON.parse(await f.text());
        if (d.app !== 'HealthCardStudio' || !d.id || !d.name || !THUMB_RE.test(d.thumb || '')) { bad++; continue; }
        const card = {};
        Object.keys(d.card || {}).slice(0, 60).forEach(k => { card[String(k).slice(0, 20)] = String(d.card[k]).slice(0, 200); });
        const entry = { id: String(d.id).slice(0, 40), name: String(d.name).slice(0, 40), period: String(d.period || '').slice(0, 10), note: String(d.note || '').slice(0, 200), submitted: String(d.submitted || ''), card, thumb: d.thumb };
        if (ids.has(entry.id)) fileCards = fileCards.filter(c => c.id !== entry.id);  // newer turn-in replaces older
        fileCards.push(entry); ids.add(entry.id); added++;
      } catch { bad++; }
    }
    if (store(STORE_FILES, fileCards)) {
      msg($('tFileMsg'), `Added ${added} card${added === 1 ? '' : 's'}${bad ? ` · ${bad} file${bad === 1 ? '' : 's'} weren’t turn-in files` : ''}.`, bad ? 'err' : 'ok');
    }
    draw();
  }
  $('tFiles').addEventListener('change', e => { addFiles([...e.target.files]); e.target.value = ''; });
  const drop = $('tDrop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('over')));
  drop.addEventListener('drop', e => { e.preventDefault(); addFiles([...e.dataTransfer.files]); });
  $('tClearFiles').onclick = () => {
    if (!fileCards.length) return;
    if (!confirm(`Remove all ${fileCards.length} cards added from files? (Cards in the Google Sheet are not affected.)`)) return;
    fileCards = []; localFb = {}; store(STORE_FILES, fileCards); store(STORE_LOCALFB, localFb);
    msg($('tFileMsg'), 'Removed.'); draw();
  };

  // ---------- Toast ----------
  let tt;
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200); }

  draw();
  if (URL_ && teacherKey) loadSheet();
})();
