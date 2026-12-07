import db from '../../../lib/db';
import { bad, fail } from '../../../lib/rules';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const q = new URL(req.url).searchParams, phone = (q.get('phone') || '').trim();
    if (!/^[0-9+\s-]{8,20}$/.test(phone)) throw bad('Masukkan nomor WhatsApp yang dipakai saat memesan.');
    return Response.json(await db.history({ phone, name: (q.get('name') || '').trim().slice(0, 80), id: parseInt(q.get('id'), 10) || 0 }));
  } catch (e) { return fail(e); }
}
