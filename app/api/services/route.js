import db from '../../../lib/db';
import { fail } from '../../../lib/rules';
export const dynamic = 'force-dynamic';

export async function GET() {
  try { return Response.json(await db.catalog()); } catch (e) { return fail(e); }
}
