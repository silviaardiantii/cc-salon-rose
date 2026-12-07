'use client';
import Link from 'next/link';
import { useRef } from 'react';

const star = d => <svg className="fl" style={d.s} viewBox="0 0 40 40"><path d="M20 0L24 16L40 20L24 24L20 40L16 24L0 20L16 16Z" fill={d.c} /></svg>;

export default function Hero() {
  const m = useRef(null);
  const move = e => {
    if (!m.current || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const r = m.current.getBoundingClientRect(), c = v => Math.max(-1, Math.min(1, v));
    m.current.style.setProperty('--mx', c(((e.clientX - r.left) / r.width - .5) * 2));
    m.current.style.setProperty('--my', c(((e.clientY - r.top) / r.height - .5) * 2));
  };
  return (
    <div className="hero" onPointerMove={move}><div className="wrap">
      <div>
        <h1>Satu jam untukmu, dari rambut sampai kuku.</h1>
        <p>Pilih layanan, pilih stylist, lalu ambil jam kosong yang cocok. Tanpa antre dan tanpa telepon.</p>
        <div className="cta"><a className="btn" href="#layanan">Pilih layanan</a><Link className="btn o" href="/riwayat">Riwayat reservasi</Link></div>
      </div>
      <div className="mirror" ref={m} aria-hidden="true">
        <svg className="fl" style={{ '--k': -14, left: '16%', top: '30%', width: '22%' }} viewBox="0 0 60 100"><rect x="18" y="2" width="24" height="34" rx="6" fill="#3d1328" /><rect x="8" y="36" width="44" height="58" rx="14" fill="#c21e5a" /><rect x="14" y="46" width="8" height="34" rx="4" fill="#fff" opacity=".35" /></svg>
        <svg className="fl" style={{ '--k': 18, right: '16%', top: '44%', width: '16%', animationDelay: '-2s' }} viewBox="0 0 40 100"><rect x="6" y="52" width="28" height="44" rx="5" fill="#3d1328" /><rect x="8" y="34" width="24" height="20" fill="#e9b6c1" /><path d="M10 34V14Q20 0 30 14V34Z" fill="#ff5c8a" /></svg>
        {star({ c: '#fff', s: { '--k': -8, left: '42%', top: '12%', width: '14%', animationDelay: '-1s' } })}
        {star({ c: '#ff8fb1', s: { '--k': 10, left: '30%', top: '66%', width: '12%', animationDelay: '-3s' } })}
      </div>
    </div></div>
  );
}
