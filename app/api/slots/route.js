import db from '../../../lib/db';
import { check, bad, fail } from '../../../lib/rules';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const q = new URL(req.url).searchParams, day = q.get('day'), nowMin = check(day), duration = parseInt(q.get('duration'), 10);
    if (!(duration > 0 && duration <= 600)) throw bad('Pilih layanan dulu.');
    return Response.json(await db.slots({ day, duration, cats: (q.get('cats') || '').split(',').filter(Boolean), stylistId: parseInt(q.get('stylist'), 10) || 0, nowMin }));
  } catch (e) { return fail(e); }
}
