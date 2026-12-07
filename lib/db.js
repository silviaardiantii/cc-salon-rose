const fs = require('fs'), path = require('path');
const { services: SEED_S, stylists: SEED_T } = require('./data');
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = url ? require('@neondatabase/serverless').neon(url) : null;
const OPEN = 9 * 60, CLOSE = 19 * 60, STEP = 30;
const err = (m, status) => Object.assign(new Error(m), { status });
const norm = s => String(s || '').replace(/\D/g, '').replace(/^62/, '0');
let ready = null;

function init() {
  if (!sql) return Promise.resolve();
  return ready || (ready = (async () => {
    await sql`CREATE TABLE IF NOT EXISTS services (id INT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, minutes INT NOT NULL, price INT NOT NULL, description TEXT)`;
    await sql`CREATE TABLE IF NOT EXISTS stylists (id INT PRIMARY KEY, name TEXT NOT NULL, role TEXT, skills TEXT NOT NULL, color TEXT)`;
    await sql`CREATE TABLE IF NOT EXISTS bookings (id SERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, phone_norm TEXT, day TEXT NOT NULL,
      start_min INT NOT NULL, end_min INT NOT NULL, stylist_id INT NOT NULL, items JSONB NOT NULL, total INT NOT NULL, notes TEXT,
      status TEXT NOT NULL DEFAULT 'Terjadwal', created_at TIMESTAMPTZ DEFAULT now())`;
    await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS phone_norm TEXT`;
    await sql`UPDATE bookings SET phone_norm = regexp_replace(regexp_replace(phone, '[^0-9]', '', 'g'), '^62', '0') WHERE phone_norm IS NULL`;
    const [{ n }] = await sql`SELECT COUNT(*)::int AS n FROM services`;
    if (!n) {
      for (const s of SEED_S) await sql`INSERT INTO services (id,name,category,minutes,price,description) VALUES (${s.id},${s.name},${s.category},${s.minutes},${s.price},${s.description})`;
      for (const t of SEED_T) await sql`INSERT INTO stylists (id,name,role,skills,color) VALUES (${t.id},${t.name},${t.role},${t.skills},${t.color})`;
    }
  })().catch(e => { ready = null; throw e; }));
}

// Tanpa DATABASE_URL, reservasi disimpan di data/db.json (untuk uji coba lokal).
const file = path.join(process.cwd(), 'data', 'db.json');
let L = null;
const lo = () => L || (L = (() => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return { seq: 0, bookings: [] }; } })());
const save = () => { try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(L, null, 1)); } catch {} };

async function catalog() {
  if (!sql) return { services: SEED_S, stylists: SEED_T };
  await init();
  const [services, stylists] = await Promise.all([sql`SELECT * FROM services ORDER BY id`, sql`SELECT * FROM stylists ORDER BY id`]);
  return { services, stylists };
}
async function bookedOn(day) {
  if (!sql) return lo().bookings.filter(b => b.day === day && b.status !== 'Batal');
  await init();
  return sql`SELECT stylist_id, start_min, end_min FROM bookings WHERE day = ${day} AND status <> 'Batal'`;
}
const candidates = (stylists, cats, id) => stylists.filter(s => (!id || s.id === id) && cats.every(c => s.skills.split(',').includes(c)));
const isFree = (bk, sid, a, b) => !bk.some(x => x.stylist_id === sid && x.start_min < b && x.end_min > a);

async function slots({ day, duration, cats, stylistId, nowMin }) {
  const { stylists } = await catalog(), bk = await bookedOn(day), cand = candidates(stylists, cats, stylistId), out = [];
  for (let t = OPEN; t + duration <= CLOSE; t += STEP) out.push({ m: t, free: t >= nowMin && cand.some(s => isFree(bk, s.id, t, t + duration)) });
  return out;
}

async function insert(b, sid, items, total, start, end) {
  const pn = norm(b.phone);
  if (!sql) {
    const d = lo();
    if (!isFree(d.bookings.filter(x => x.day === b.day && x.status !== 'Batal'), sid, start, end)) return null;
    const id = ++d.seq; d.bookings.push({ id, name: b.name, phone: b.phone, phone_norm: pn, day: b.day, start_min: start, end_min: end, stylist_id: sid, items, total, notes: b.notes, status: 'Terjadwal', created_at: new Date().toISOString() }); save();
    return id;
  }
  await init();
  const rows = await sql`INSERT INTO bookings (name, phone, phone_norm, day, start_min, end_min, stylist_id, items, total, notes)
    SELECT ${b.name}::text, ${b.phone}::text, ${pn}::text, ${b.day}::text, ${start}::int, ${end}::int, ${sid}::int, ${JSON.stringify(items)}::jsonb, ${total}::int, ${b.notes}::text
    WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE stylist_id = ${sid}::int AND day = ${b.day}::text AND status <> 'Batal' AND start_min < ${end}::int AND end_min > ${start}::int)
    RETURNING id`;
  return rows[0] ? rows[0].id : null;
}

async function book(b) {
  const { services, stylists } = await catalog();
  const items = b.serviceIds.map(id => services.find(s => s.id === id));
  if (!items.length || items.some(x => !x)) throw err('Layanan tidak ditemukan.', 400);
  const duration = items.reduce((a, s) => a + s.minutes, 0), total = items.reduce((a, s) => a + s.price, 0);
  const cats = [...new Set(items.map(s => s.category))], end = b.start + duration;
  if (b.start < OPEN || end > CLOSE || b.start < b.nowMin) throw err('Jam tersebut tidak tersedia.', 400);
  const lines = items.map(s => ({ id: s.id, name: s.name, minutes: s.minutes, price: s.price }));
  for (const s of candidates(stylists, cats, b.stylistId)) {
    const id = await insert(b, s.id, lines, total, b.start, end);
    if (id) return { id, stylist: s.name, day: b.day, start_min: b.start, end_min: end, total };
  }
  throw err('Maaf, jam itu baru saja terisi. Pilih jam lain.', 409);
}

// Riwayat: semua reservasi untuk satu nomor WhatsApp, bisa dipersempit dengan nama dan/atau nomor reservasi.
async function history({ phone, name, id }) {
  const p = norm(phone);
  if (p.length < 8) return [];
  let rows;
  if (!sql) rows = lo().bookings.filter(b => b.phone_norm === p || norm(b.phone) === p);
  else { await init(); rows = await sql`SELECT * FROM bookings WHERE phone_norm = ${p}`; }
  if (id) rows = rows.filter(b => b.id === id);
  if (name) rows = rows.filter(b => b.name.toLowerCase().includes(name.toLowerCase()));
  const { stylists } = await catalog();
  return rows.sort((a, b) => b.day.localeCompare(a.day) || b.start_min - a.start_min).map(b => ({
    id: b.id, name: b.name, day: b.day, start_min: b.start_min, end_min: b.end_min,
    stylist: (stylists.find(s => s.id === b.stylist_id) || {}).name, items: b.items, total: b.total, status: b.status }));
}
async function cancel(id, phone) {
  const [b] = await history({ phone, id });
  if (!b || b.status !== 'Terjadwal') return b || null;
  if (!sql) { lo().bookings.find(x => x.id === b.id).status = 'Batal'; save(); }
  else await sql`UPDATE bookings SET status = 'Batal' WHERE id = ${b.id}`;
  return { ...b, status: 'Batal' };
}
// Isi mentah database untuk halaman /dev/db (hanya aktif saat development).
async function dump() {
  if (!sql) return { mode: 'file data/db.json', ...(await catalog()), bookings: lo().bookings };
  await init();
  const c = await catalog();
  return { mode: 'Postgres (Neon)', ...c, bookings: await sql`SELECT * FROM bookings ORDER BY id DESC LIMIT 200` };
}
module.exports = { catalog, slots, book, history, cancel, dump };
