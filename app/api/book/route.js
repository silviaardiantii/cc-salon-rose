import db from '../../../lib/db';
import { check, bad, fail } from '../../../lib/rules';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const b = await req.json().catch(() => ({}));
    const name = String(b.name || '').trim().slice(0, 80), phone = String(b.phone || '').trim();
    const serviceIds = (Array.isArray(b.service_ids) ? b.service_ids : []).map(Number).filter(Boolean).slice(0, 10);
    if (!name || !/^[0-9+\s-]{8,20}$/.test(phone) || !serviceIds.length) throw bad('Lengkapi nama, nomor WhatsApp, dan layanan.');
    const nowMin = check(b.day), start = parseInt(b.start, 10);
    if (!(start >= 0)) throw bad('Pilih jam terlebih dahulu.');
    const r = await db.book({ name, phone, day: b.day, start, nowMin, serviceIds, stylistId: parseInt(b.stylist_id, 10) || 0, notes: String(b.notes || '').trim().slice(0, 200) });
    return Response.json(r, { status: 201 });
  } catch (e) { return fail(e); }
}
