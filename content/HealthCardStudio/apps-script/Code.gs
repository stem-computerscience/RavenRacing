/**
 * Health Card Studio — class turn-in sheet.
 *
 * Paste this whole file into Extensions → Apps Script of a new Google
 * Sheet, change TEACHER_KEY below, then Deploy → New deployment →
 * Web app (Execute as: Me, Who has access: Anyone). Copy the web app
 * URL into config.js. Full steps are in readme.md.
 */

// Change this! You type it on teacher.html to see the class's cards.
const TEACHER_KEY = 'change-me-to-something-secret';

const SHEET_NAME = 'Cards';
const HEADER = ['id', 'name', 'period', 'cardName', 'type', 'note', 'submitted', 'card', 'thumb', 'feedback', 'starred'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Keep student-typed text from being read as a spreadsheet formula.
function clean_(v, max) {
  let s = String(v == null ? '' : v).slice(0, max || 60);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function keyOk_(k) {
  return k && k === TEACHER_KEY && TEACHER_KEY !== 'change-me-to-something-secret';
}

function rows_() {
  const values = sheet_().getDataRange().getValues();
  values.shift();
  return values.filter(r => r[0]).map(r => {
    let card = {};
    try { card = JSON.parse(String(r[7] || '{}')); } catch (e) {}
    return {
      id: String(r[0]), name: String(r[1]), period: String(r[2]), cardName: String(r[3]), type: String(r[4]),
      note: String(r[5]), submitted: r[6] instanceof Date ? r[6].toISOString() : String(r[6] || ''),
      card: card, thumb: String(r[8] || ''), feedback: String(r[9] || ''), starred: r[10] === true || r[10] === 'TRUE'
    };
  });
}

function rowIndex_(sh, id) {
  const ids = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), 1).getValues().map(r => String(r[0]));
  return ids.indexOf(String(id)) + 1; // 0 when missing
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'all') {
    if (!keyOk_(p.key)) return json_({ ok: false, error: 'bad_key' });
    return json_({ ok: true, cards: rows_() });
  }
  return json_({ ok: true, app: 'Health Card Studio' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = sheet_();

    // Student turns in (or re-turns in) a card
    if (d.action === 'turnin') {
      if (!d.id || !d.name) return json_({ ok: false, error: 'missing' });
      const thumb = String(d.thumb || '');
      if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(thumb) || thumb.length > 49000) return json_({ ok: false, error: 'bad_image' });
      const card = {};
      Object.keys(d.card || {}).slice(0, 60).forEach(k => { card[String(k).slice(0, 20)] = String(d.card[k]).slice(0, 200); });
      const id = clean_(d.id, 40);
      const row = rowIndex_(sh, id);
      const keep = row > 0 ? sh.getRange(row, 10, 1, 2).getValues()[0] : ['', false];
      const values = [id, clean_(d.name, 40), clean_(d.period, 10), clean_(card.name, 30), clean_(card.type, 12),
                      clean_(d.note, 200), new Date(), JSON.stringify(card), thumb, keep[0], keep[1]];
      if (row < 1) sh.appendRow(values);
      else sh.getRange(row, 1, 1, values.length).setValues([values]);
      return json_({ ok: true });
    }

    // Teacher actions
    if (!keyOk_(d.key)) return json_({ ok: false, error: 'bad_key' });
    const row = rowIndex_(sh, d.id);
    if (row < 2) return json_({ ok: false, error: 'not_found' });
    if (d.action === 'feedback') {
      sh.getRange(row, 10, 1, 2).setValues([[clean_(d.feedback, 500), !!d.starred]]);
      return json_({ ok: true });
    }
    if (d.action === 'delete') {
      sh.deleteRow(row);
      return json_({ ok: true });
    }
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
