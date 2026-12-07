import db from '../../../lib/db';
import { fail } from '../../../lib/rules';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const b = await req.json().catch(() => ({}));
    const r = await db.cancel(parseInt(b.id, 10) || 0, String(b.phone || ''));
    return r ? Response.json(r) : Response.json({ error: 'Reservasi tidak ditemukan.' }, { status: 404 });
  } catch (e) { return fail(e); }
}
