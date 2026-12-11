/**
 * Health Card Studio — turn-in API on Cloudflare Workers + D1.
 *
 * Bindings (set in wrangler.toml or the Cloudflare dashboard):
 *   DB           D1 database (schema in schema.sql — the Worker also creates it on first use)
 *   TEACHER_KEY  secret: the key you type on teacher.html
 *   ALLOWED_ORIGINS  optional, comma-separated; defaults to ravenracing.net + localhost
 *
 * Routes
 *   POST /turnin               student turns in a card            (no key)
 *   GET  /cards                list every card                    (Authorization: Bearer <key>)
 *   POST /cards/:id/feedback   { feedback, starred }               (key)
 *   DELETE /cards/:id                                              (key)
 */

const DEFAULT_ORIGINS = ['https://ravenracing.net', 'https://www.ravenracing.net', 'http://localhost:8000', 'http://localhost:8765'];
const MAX_IMAGE = 600_000;            // ~450 KB JPEG, plenty for a 750×1050 card
const IMAGE_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const RATE_LIMIT = 30;                // turn-ins per IP per 10 minutes

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS cards (
     id TEXT PRIMARY KEY, name TEXT NOT NULL, period TEXT, note TEXT,
     card_name TEXT, card_type TEXT, card TEXT, image TEXT,
     submitted TEXT NOT NULL, feedback TEXT DEFAULT '', starred INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS hits (ip TEXT, at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, at)`,
];
let ready = false;
async function ensureSchema(db) {
  if (ready) return;
  await db.batch(SCHEMA.map(s => db.prepare(s)));
  ready = true;
}

function cors(req, env) {
  const allowed = (env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',') : DEFAULT_ORIGINS).map(s => s.trim());
  const origin = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', ...headers } });
const str = (v, max) => String(v == null ? '' : v).slice(0, max);

// Constant-time comparison so the key can't be guessed by timing
function sameKey(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function isTeacher(req, env) {
  const h = req.headers.get('Authorization') || '';
  const key = h.startsWith('Bearer ') ? h.slice(7) : '';
  return !!env.TEACHER_KEY && env.TEACHER_KEY.length >= 6 && sameKey(key, env.TEACHER_KEY);
}

export default {
  async fetch(req, env) {
    const h = cors(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      if (path === '/' && req.method === 'GET') return json({ ok: true, app: 'Health Card Studio' }, 200, h);
      await ensureSchema(env.DB);

      // ---- Student turn-in ----
      if (path === '/turnin' && req.method === 'POST') {
        const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
        const now = Date.now();
        const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM hits WHERE ip = ? AND at > ?').bind(ip, now - 600_000).first();
        if (n >= RATE_LIMIT) return json({ ok: false, error: 'slow_down' }, 429, h);

        const text = await req.text();
        if (text.length > MAX_IMAGE + 20_000) return json({ ok: false, error: 'too_big' }, 413, h);
        const d = JSON.parse(text);
        if (!d.id || !d.name || str(d.name, 40).trim().length < 2) return json({ ok: false, error: 'missing' }, 400, h);
        const image = String(d.thumb || '');
        if (!IMAGE_RE.test(image) || image.length > MAX_IMAGE) return json({ ok: false, error: 'bad_image' }, 400, h);
        const card = {};
        Object.keys(d.card || {}).slice(0, 60).forEach(k => { card[str(k, 20)] = str(d.card[k], 200); });

        await env.DB.batch([
          env.DB.prepare('INSERT INTO hits (ip, at) VALUES (?, ?)').bind(ip, now),
          env.DB.prepare('DELETE FROM hits WHERE at < ?').bind(now - 3_600_000),
          // Re-turning in the same card replaces it but keeps the teacher's feedback and star
          env.DB.prepare(`INSERT INTO cards (id, name, period, note, card_name, card_type, card, image, submitted)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                          ON CONFLICT(id) DO UPDATE SET name = excluded.name, period = excluded.period, note = excluded.note,
                            card_name = excluded.card_name, card_type = excluded.card_type, card = excluded.card,
                            image = excluded.image, submitted = excluded.submitted`)
            .bind(str(d.id, 40), str(d.name, 40).trim(), str(d.period, 10), str(d.note, 200), str(card.name, 30),
                  str(card.type, 12), JSON.stringify(card), image, new Date().toISOString()),
        ]);
        return json({ ok: true }, 200, h);
      }

      // ---- Teacher routes ----
      if (path === '/cards' || path.startsWith('/cards/')) {
        if (!isTeacher(req, env)) return json({ ok: false, error: 'bad_key' }, 401, h);

        if (path === '/cards' && req.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM cards ORDER BY submitted DESC').all();
          const cards = results.map(r => {
            let card = {}; try { card = JSON.parse(r.card || '{}'); } catch {}
            return { id: r.id, name: r.name, period: r.period, note: r.note, submitted: r.submitted,
                     card, thumb: r.image, feedback: r.feedback || '', starred: !!r.starred };
          });
          return json({ ok: true, cards }, 200, h);
        }
        const m = path.match(/^\/cards\/([^/]+)(\/feedback)?$/);
        if (m) {
          const id = decodeURIComponent(m[1]);
          if (m[2] && req.method === 'POST') {
            const d = await req.json();
            const r = await env.DB.prepare('UPDATE cards SET feedback = ?, starred = ? WHERE id = ?')
              .bind(str(d.feedback, 500), d.starred ? 1 : 0, id).run();
            return json({ ok: r.meta.changes > 0, error: r.meta.changes ? undefined : 'not_found' }, 200, h);
          }
          if (!m[2] && req.method === 'DELETE') {
            const r = await env.DB.prepare('DELETE FROM cards WHERE id = ?').bind(id).run();
            return json({ ok: r.meta.changes > 0, error: r.meta.changes ? undefined : 'not_found' }, 200, h);
          }
        }
      }
      return json({ ok: false, error: 'not_found' }, 404, h);
    } catch (err) {
      return json({ ok: false, error: 'server_error' }, 500, h);
    }
  },
};
