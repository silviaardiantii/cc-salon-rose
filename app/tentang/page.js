import Link from 'next/link';
import db from '../../lib/db';

export const metadata = { title: 'Tentang kami | Rosé Salon', description: 'Kenali Rosé Salon, tim, dan cara kami bekerja.' };
export const dynamic = 'force-dynamic';

const nilai = [
  ['Higienis', 'Alat disterilkan setelah setiap pelanggan dan handuk selalu baru.'],
  ['Bahan pilihan', 'Produk berlabel resmi dan dipilih sesuai jenis rambut serta kulitmu.'],
  ['Jadwal ditepati', 'Satu stylist untuk satu pelanggan di satu waktu, jadi tidak ada antrean panjang.']
];
const langkah = ['Pilih layanan yang kamu mau.', 'Pilih stylist dan jam kosong.', 'Datang, nikmati, lalu bayar di salon.'];

export default async function Page() {
  const { stylists } = await db.catalog();
  return (
    <main>
      <div className="phero"><div className="wrap"><h1>Ruang kecil untuk merasa cantik tanpa terburu-buru.</h1>
        <p>Rosé Salon lahir dari satu keyakinan sederhana: perawatan diri seharusnya terasa tenang, dari saat memesan sampai pulang.</p></div></div>

      <section><div className="wrap two">
        <div><h2>Cerita kami</h2></div>
        <div><p>Kami membuka salon ini untuk orang-orang yang ingin tampil rapi dan segar tanpa harus menelepon, menunggu balasan, atau menebak jam kosong.</p><br />
          <p>Karena itu seluruh jadwal ada di layar: kamu melihat jam yang benar-benar kosong, memilih stylist yang cocok, dan mendapat nomor reservasi yang bisa dicek kapan saja.</p></div>
      </div></section>

      <section className="alt"><div className="wrap"><h2 style={{ marginBottom: 24 }}>Yang kami pegang</h2>
        <div className="grid3">{nilai.map(([t, p]) => <div className="ab" key={t}><h3>{t}</h3><p>{p}</p></div>)}</div></div></section>

      <section><div className="wrap"><h2 style={{ marginBottom: 24 }}>Tim kami</h2>
        <div className="grid3">{stylists.map(s => (
          <div className="ab" key={s.id}><div className="av big" style={{ '--c': s.color }}>{s.name[0]}</div>
            <h3>{s.name}</h3><p>{s.role}</p><p className="note">Menangani: {s.skills.split(',').join(', ')}</p></div>))}</div></div></section>

      <section className="alt"><div className="wrap two">
        <div><h2>Cara kerjanya</h2>
          <ol className="steps">{langkah.map(l => <li key={l}>{l}</li>)}</ol></div>
        <div><h2>Jam dan lokasi</h2><p style={{ marginTop: 12 }}>Buka setiap hari, 09.00 sampai 19.00.<br />Jl. Mawar Merah No. 12, Jakarta.<br />WhatsApp: 0812-0000-0000.</p><br />
          <Link className="btn" href="/#layanan">Reservasi sekarang</Link></div>
      </div></section>
    </main>
  );
}
