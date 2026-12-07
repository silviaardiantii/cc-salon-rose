'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { rp, hm, dur, addDays, longDay } from '../lib/fmt';

const EM = { Rambut: '💇‍♀️', Kuku: '💅', Wajah: '🧖‍♀️', Tubuh: '🌸' };

export default function Booking({ services, stylists }) {
  const [cat, setCat] = useState('Semua');
  const [sel, setSel] = useState([]);
  const [sty, setSty] = useState(0);
  const [days, setDays] = useState([]);
  const [day, setDay] = useState('');
  const [time, setTime] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tick, setTick] = useState(0);
  const [f, setF] = useState({ name: '', phone: '', notes: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const it = services.filter(s => sel.includes(s.id));
  const d = it.reduce((a, s) => a + s.minutes, 0), total = it.reduce((a, s) => a + s.price, 0);
  const cats = [...new Set(it.map(s => s.category))];
  const eligible = s => cats.every(c => s.skills.split(',').includes(c));
  const sy = stylists.find(s => s.id === sty);
  const ok = sel.length > 0 && time != null && f.name.trim() && /^[0-9+\s-]{8,20}$/.test(f.phone.trim());

  // Tanggal dihitung di browser agar sesuai zona waktu pengunjung.
  useEffect(() => {
    const l = Array.from({ length: 14 }, (_, i) => addDays(i)); setDays(l); setDay(l[0]);
    try { const me = JSON.parse(localStorage.getItem('salon_me')); if (me) setF(x => ({ ...x, name: me.name || '', phone: me.phone || '' })); } catch {}
  }, []);
  useEffect(() => { if (sty && !eligible(stylists.find(s => s.id === sty))) setSty(0); }, [sel]);
  useEffect(() => {
    if (!sel.length || !day) { setSlots([]); setTime(null); return; }
    let alive = true; setLoading(true);
    fetch(`/api/slots?day=${day}&duration=${d}&cats=${cats.join(',')}&stylist=${sty}`).then(r => r.json()).then(r => {
      if (!alive) return;
      const l = Array.isArray(r) ? r : []; setSlots(l); setTime(t => l.some(s => s.m === t && s.free) ? t : null); setLoading(false);
    }).catch(() => { if (alive) { setSlots([]); setLoading(false); } });
    return () => { alive = false; };
  }, [sel, sty, day, tick]);

  const toggle = id => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  async function submit() {
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, phone: f.phone, day, start: time, service_ids: sel, stylist_id: sty || null, notes: f.notes }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      try { localStorage.setItem('salon_me', JSON.stringify({ name: f.name.trim(), phone: f.phone.trim() })); } catch {}
      setDone({ ...j, name: f.name.trim() }); setSel([]); setTime(null);
    } catch (e) { setMsg(e.message); }
    setTick(t => t + 1); setBusy(false);
  }

  return (
    <>
      <section id="layanan"><div className="wrap">
        <div className="head"><h2>Pilih perawatanmu</h2>
          <div className="chips" role="group" aria-label="Kategori">
            {['Semua', ...new Set(services.map(s => s.category))].map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
          </div></div>
        <div className="grid">
          {services.filter(s => cat === 'Semua' || s.category === cat).map(s => (
            <button key={s.id} className="svc" aria-pressed={sel.includes(s.id)} onClick={() => toggle(s.id)}>
              <div className="em">{EM[s.category] || '✨'}</div><h3>{s.name}</h3><p>{s.description}</p>
              <div className="meta"><span>{rp(s.price)}</span><span className="note">{dur(s.minutes)}</span></div>
              <span className="tg">{sel.includes(s.id) ? 'Dipilih, ketuk untuk batal' : 'Ketuk untuk memilih'}</span>
            </button>))}
        </div>
      </div></section>

      <section className="book" id="reservasi"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Atur jadwalmu</h2>
        <div className="bk"><div>
          <div className="step"><h3><span>1</span>Layanan terpilih</h3>
            <div className="note">{it.length ? it.map(s => <div key={s.id}>{s.name} <button className="x" onClick={() => toggle(s.id)} aria-label={`Hapus ${s.name}`}>&times;</button></div>) : 'Belum ada layanan. Pilih dulu di bagian atas.'}</div></div>
          <div className="step"><h3><span>2</span>Pilih stylist</h3>
            <div className="sty">
              <button aria-pressed={sty === 0} onClick={() => setSty(0)}><div className="av">✦</div>Siapa saja<small>Jadwal paling luang</small></button>
              {stylists.map(s => { const can = !it.length || eligible(s); return (
                <button key={s.id} aria-pressed={sty === s.id} disabled={!can} title={can ? '' : 'Tidak menangani layanan terpilih'} onClick={() => setSty(s.id)}>
                  <div className="av" style={{ '--c': s.color }}>{s.name[0]}</div>{s.name}<small>{s.role}</small></button>); })}
            </div></div>
          <div className="step"><h3><span>3</span>Pilih tanggal</h3>
            <div className="days">{days.map(s => { const dd = new Date(s + 'T00:00:00'); return (
              <button key={s} aria-pressed={s === day} onClick={() => { setDay(s); setTime(null); }}>
                <small>{dd.toLocaleDateString('id-ID', { weekday: 'short' })}</small><b>{dd.getDate()}</b><small>{dd.toLocaleDateString('id-ID', { month: 'short' })}</small></button>); })}</div></div>
          <div className="step"><h3><span>4</span>Pilih jam</h3>
            <div className="slots" aria-live="polite">{!loading && slots.map(s => <button key={s.m} aria-pressed={time === s.m} disabled={!s.free} onClick={() => setTime(s.m)}>{hm(s.m)}</button>)}</div>
            <p className="note" style={{ marginTop: 8 }}>{!sel.length ? 'Pilih layanan dulu untuk melihat jam kosong.' : loading ? 'Memeriksa jadwal...' : slots.some(s => s.free) ? 'Jam yang dicoret sudah terisi.' : 'Tidak ada jam kosong di tanggal ini. Coba tanggal lain.'}</p></div>
          <div className="step"><h3><span>5</span>Data kamu</h3>
            <div className="f2">
              <label>Nama<input value={f.name} autoComplete="name" onChange={e => setF({ ...f, name: e.target.value })} /></label>
              <label>Nomor WhatsApp<input value={f.phone} inputMode="tel" autoComplete="tel" placeholder="0812xxxxxxxx" onChange={e => setF({ ...f, phone: e.target.value })} /></label></div>
            <label>Catatan (opsional)<textarea rows={2} maxLength={200} value={f.notes} placeholder="Contoh: rambut sebahu, ingin warna cokelat" onChange={e => setF({ ...f, notes: e.target.value })} /></label></div>
        </div>
        <aside className="tk" aria-label="Ringkasan reservasi"><h3>Ringkasan</h3>
          <ul>{it.length ? it.map(s => <li key={s.id}><span>{s.name}</span><span>{rp(s.price)}</span></li>) : <li className="note">Belum ada layanan dipilih</li>}</ul><hr />
          <div className="r"><span>Durasi</span><span>{d ? dur(d) : '-'}</span></div>
          <div className="r"><span>Stylist</span><span>{sy ? sy.name : 'Siapa saja'}</span></div>
          <div className="r"><span>Tanggal</span><span>{day ? longDay(day) : '-'}</span></div>
          <div className="r"><span>Jam</span><span>{time != null ? `${hm(time)} sampai ${hm(time + d)}` : '-'}</span></div>
          <div className="tot"><span>Total</span><span>{rp(total)}</span></div>
          <div className="msg" role="alert">{msg}</div>
          <button className="btn" disabled={!ok || busy} onClick={submit}>Konfirmasi reservasi</button>
          <p className="note" style={{ marginTop: 10 }}>Pembayaran dilakukan di salon.</p></aside>
        </div>
      </div></section>

      <div className={`bar${it.length ? ' on' : ''}`}><span>{it.length} layanan, {d ? dur(d) : ''}, {rp(total)}</span><a className="btn" href="#reservasi">Pilih jadwal</a></div>

      {done && (
        <div className="modal" onClick={() => setDone(null)}><div className="mbox" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
          <h2>Reservasi berhasil</h2>
          <p>Atas nama <b>{done.name}</b>, nomor reservasi <b>#{done.id}</b>. {longDay(done.day)}, pukul {hm(done.start_min)} sampai {hm(done.end_min)} bersama {done.stylist}. Total {rp(done.total)}, dibayar di salon.</p><br />
          <div className="cta"><Link className="btn" href="/riwayat">Lihat riwayat</Link><button className="btn o" onClick={() => setDone(null)}>Tutup</button></div>
        </div></div>)}
    </>
  );
}
