import { notFound } from 'next/navigation';
import db from '../../../lib/db';

export const dynamic = 'force-dynamic';

// Penampil database untuk development. Otomatis 404 saat di-deploy (production).
export default async function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  const d = await db.dump();
  return (
    <main className="wrap" style={{ padding: '40px 22px' }}>
      <h1 style={{ fontSize: 38 }}>Database: {d.mode}</h1>
      {['bookings', 'services', 'stylists'].map(t => (
        <section key={t} style={{ padding: '28px 0 0' }}>
          <h2 style={{ fontSize: 26 }}>{t} ({d[t].length} baris)</h2>
          {d[t].length ? <div style={{ overflowX: 'auto' }}><table className="dt"><thead><tr>{Object.keys(d[t][0]).map(k => <th key={k}>{k}</th>)}</tr></thead>
            <tbody>{d[t].map((r, i) => <tr key={i}>{Object.keys(d[t][0]).map(k => <td key={k}>{typeof r[k] === 'object' ? JSON.stringify(r[k]) : String(r[k])}</td>)}</tr>)}</tbody></table></div> : <p className="note">Belum ada data.</p>}
        </section>))}
    </main>
  );
}
