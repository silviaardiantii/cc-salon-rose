'use client';
import { useEffect, useState } from 'react';
import { rp, hm, longDay, addDays } from '../lib/fmt';

export default function History() {
  const [q, setQ] = useState({ phone: '', name: '', id: '' });
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function search(v) {
    setBusy(true); setErr('');
    try {
      const p = new URLSearchParams({ phone: v.phone });
      if (v.name.trim()) p.set('name', v.name.trim());
      if (v.id.trim()) p.set('id', v.id.trim());
      const r = await fetch('/api/history?' + p), j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRows(j); if (!j.length) setErr('Tidak ada reservasi yang cocok. Periksa nomor WhatsApp, nama, atau nomor reservasi yang dipakai saat memesan.');
    } catch (e) { setErr(e.message); setRows(null); }
    setBusy(false);
  }
  // Perangkat yang pernah dipakai memesan langsung menampilkan riwayatnya.
  useEffect(() => {
    try { const me = JSON.parse(localStorage.getItem('salon_me')); if (me && me.phone) { const v = { phone: me.phone, name: '', id: '' }; setQ(v); search(v); } } catch {}
  }, []);
  async function cancel(b) {
    if (!confirm(`Batalkan reservasi #${b.id}?`)) return;
    try {
      const r = await fetch('/api/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id, phone: q.phone }) });
      if (!r.ok) throw new Error((await r.json()).error);
      search(q);
    } catch (e) { setErr(e.message); }
  }

  const today = addDays(0);
  const up = (rows || []).filter(b => b.status === 'Terjadwal' && b.day >= today).sort((a, b) => a.day.localeCompare(b.day) || a.start_min - b.start_min);
  const past = (rows || []).filter(b => !up.includes(b));
  const card = (b, can) => (
    <div className="hc" key={b.id}>
      <div><b>#{b.id}</b> atas nama {b.name} <span className={`badge${b.status === 'Batal' ? ' b' : ''}`}>{b.status === 'Terjadwal' && b.day < today ? 'Selesai' : b.status}</span></div>
      <p>{longDay(b.day)}, pukul {hm(b.start_min)} sampai {hm(b.end_min)} bersama {b.stylist || '-'}</p>
      <p className="note">{b.items.map(i => i.name).join(', ')}. Total {rp(b.total)}.</p>
      {can && <button className="btn o sm" onClick={() => cancel(b)}>Batalkan</button>}
    </div>);

  return (
    <>
      <div className="phero"><div className="wrap"><h1>Riwayat reservasi</h1><p>Lihat jadwal yang akan datang, reservasi yang sudah lewat, atau batalkan jadwal. Cukup dengan nomor WhatsApp.</p></div></div>
      <section><div className="wrap find">
        <form onSubmit={e => { e.preventDefault(); search(q); }}>
          <label>Nomor WhatsApp<input required inputMode="tel" value={q.phone} onChange={e => setQ({ ...q, phone: e.target.value })} placeholder="0812xxxxxxxx" /></label>
          <label>Nama (opsional)<input value={q.name} onChange={e => setQ({ ...q, name: e.target.value })} placeholder="Nama saat memesan" /></label>
          <label>Nomor reservasi (opsional)<input inputMode="numeric" value={q.id} onChange={e => setQ({ ...q, id: e.target.value })} /></label>
          <button className="btn" disabled={busy}>{busy ? 'Mencari...' : 'Tampilkan riwayat'}</button>
        </form>
        <div aria-live="polite">
          {err && <p className="note res">{err}</p>}
          {rows && rows.length > 0 && <>
            {up.length > 0 && <><h3 className="sub">Akan datang</h3>{up.map(b => card(b, true))}</>}
            {past.length > 0 && <><h3 className="sub">Riwayat</h3>{past.map(b => card(b, false))}</>}</>}
          {!rows && !err && <p className="note res">Riwayat reservasimu akan muncul di sini.</p>}
        </div>
      </div></section>
    </>
  );
}
