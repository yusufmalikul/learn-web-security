import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { WEEKS, ITEMS, POINTS, LEVELS } from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'tracker.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS progress (
    item_id TEXT PRIMARY KEY,
    done_at TEXT NOT NULL,   -- waktu lokal ISO
    day     TEXT NOT NULL    -- YYYY-MM-DD lokal, untuk streak
  );
  CREATE TABLE IF NOT EXISTS peeked (item_id TEXT PRIMARY KEY);
`);

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function computeState() {
  const done = Object.fromEntries(db.prepare('SELECT item_id, done_at FROM progress').all().map((r) => [r.item_id, r.done_at]));
  const peeked = db.prepare('SELECT item_id FROM peeked').all().map((r) => r.item_id);

  let base = 0, dayBonus = 0, weekBonus = 0, weeksDone = 0;
  for (const id in done) if (ITEMS.has(id)) base += ITEMS.get(id).points;
  for (const w of WEEKS) {
    let all = true, any = false;
    for (const d of w.days) {
      if (!d.items.length) continue;
      any = true;
      if (d.items.every((i) => done[i.id])) dayBonus += POINTS.day;
      else all = false;
    }
    if (any && all) { weekBonus += POINTS.week; weeksDone++; }
  }
  const points = base + dayBonus + weekBonus;

  const days = new Set(db.prepare('SELECT DISTINCT day FROM progress').all().map((r) => r.day));
  let streak = 0;
  const c = new Date();
  if (!days.has(ymd(c))) c.setDate(c.getDate() - 1); // hari ini belum belajar tidak memutus streak
  while (days.has(ymd(c))) { streak++; c.setDate(c.getDate() - 1); }

  let li = 0;
  LEVELS.forEach((l, i) => { if (points >= l.min) li = i; });
  const next = LEVELS[li + 1] || null;
  return {
    done, peeked, points, breakdown: { base, dayBonus, weekBonus }, streak, weeksDone,
    level: { index: li + 1, name: LEVELS[li].name, min: LEVELS[li].min, next: next && { name: next.name, min: next.min } },
  };
}

function toggle(id) {
  if (!ITEMS.has(id)) return false;
  if (db.prepare('SELECT 1 FROM progress WHERE item_id = ?').get(id)) {
    db.prepare('DELETE FROM progress WHERE item_id = ?').run(id);
  } else {
    const now = new Date();
    const iso = `${ymd(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    db.prepare('INSERT INTO progress (item_id, done_at, day) VALUES (?, ?, ?)').run(id, iso, ymd(now));
  }
  return true;
}

function togglePeek(id) {
  if (ITEMS.get(id)?.type !== 'lab') return false;
  if (db.prepare('SELECT 1 FROM peeked WHERE item_id = ?').get(id)) db.prepare('DELETE FROM peeked WHERE item_id = ?').run(id);
  else db.prepare('INSERT INTO peeked (item_id) VALUES (?)').run(id);
  return true;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const json = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};
const readBody = (req) => new Promise((resolve) => {
  let s = '';
  req.on('data', (c) => { s += c; if (s.length > 1e4) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { resolve({}); } });
});

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/curriculum') return json(res, 200, { weeks: WEEKS, points: POINTS, levels: LEVELS });
  if (url.pathname === '/api/state' && req.method === 'GET') return json(res, 200, computeState());
  if ((url.pathname === '/api/toggle' || url.pathname === '/api/peek') && req.method === 'POST') {
    const { id } = await readBody(req);
    const ok = url.pathname === '/api/toggle' ? toggle(id) : togglePeek(id);
    return ok ? json(res, 200, computeState()) : json(res, 400, { error: 'invalid id' });
  }
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = path.join(__dirname, 'public', rel);
  if (!file.startsWith(path.join(__dirname, 'public') + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); return res.end('Not found');
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Tracker jalan di http://localhost:${PORT}`));
